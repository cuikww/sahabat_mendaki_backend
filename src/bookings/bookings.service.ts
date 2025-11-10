import { Injectable, Logger, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus, BookingType } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../users/entities/user.entity';
import { Service } from '../services/entities/service.entity';
import { Gear } from '../gear/entities/gear.entity';
import { PaymentsService } from '../payments/payments.service';

@Injectable()
export class BookingsService {
    private readonly logger = new Logger(BookingsService.name);

    constructor(
        @InjectRepository(Booking)
        private bookingRepository: Repository<Booking>,
        @InjectRepository(Service)
        private serviceRepository: Repository<Service>,
        @InjectRepository(Gear)
        private gearRepository: Repository<Gear>,
        @Inject(forwardRef(() => PaymentsService))
        private paymentsService: PaymentsService,
    ) {}

    async create(createBookingDto: CreateBookingDto, user: User): Promise<any> {
        const { itemType, itemId, startDate, endDate, quantity, numberOfPeople, notes } = createBookingDto;

        // Calculate total amount based on item type and duration
        let totalAmount = 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

        if (days < 1) {
            throw new BadRequestException('End date must be after start date');
        }

        let item: Service | Gear | null;
        
        if (itemType === BookingType.SERVICE) {
            item = await this.serviceRepository.findOne({ where: { id: itemId }});
            if (!item) {
                throw new NotFoundException('Service not found');
            }
            totalAmount = item.pricePerDay * days;

            if (item.maxGroupSize && numberOfPeople && numberOfPeople > item.maxGroupSize) {
                throw new BadRequestException(`Maximum group size is ${item.maxGroupSize}`);
            }
        } else {
            item = await this.gearRepository.findOne({ where: { id: itemId }});
            if (!item) {
                throw new NotFoundException('Gear not found');
            }
            
            if (quantity > item.stock) {
                throw new BadRequestException(`Only ${item.stock} items available`);
            }
            totalAmount = item.rentalPricePerDay * days * quantity;
        }

        // Create booking with correct references
        const itemName = itemType === BookingType.SERVICE 
            ? (item as Service).title 
            : (item as Gear).name;

        const booking = this.bookingRepository.create({
            userId: user.id,
            user,
            itemType,
            itemId,
            startDate,
            endDate,
            quantity,
            numberOfPeople,
            totalAmount,
            notes,
            status: BookingStatus.PENDING,
            bookingDetails: {
                durationDays: days,
                pricePerDay: totalAmount / days,
                itemName,
            }
        });

        const savedBooking = await this.bookingRepository.save(booking);

        // Create payment and get Midtrans payment URL
        try {
            const payment = await this.paymentsService.createPayment({
                bookingId: savedBooking.id,
                amount: totalAmount,
                successRedirectUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/bookings/${savedBooking.id}/success`,
                failureRedirectUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/bookings/${savedBooking.id}/failed`,
            });

            this.logger.log(`Booking ${savedBooking.id} created with payment ${payment.id}`);

            // Return booking with payment details including Midtrans URL
            return {
                booking: savedBooking,
                payment: {
                    id: payment.id,
                    amount: payment.amount,
                    status: payment.status,
                    paymentUrl: payment.paymentDetails?.redirect_url,
                    token: payment.paymentDetails?.token,
                    expiresAt: payment.expiresAt,
                }
            };
        } catch (error) {
            this.logger.error(`Failed to create payment for booking ${savedBooking.id}`, error);
            // If payment creation fails, still return the booking but without payment URL
            return {
                booking: savedBooking,
                payment: null,
                error: 'Failed to create payment. Please contact support.',
            };
        }
    }

    async findAll(userId?: string): Promise<Booking[]> {
        const query = this.bookingRepository.createQueryBuilder('booking')
            .leftJoinAndSelect('booking.user', 'user')
            .orderBy('booking.createdAt', 'DESC');

        if (userId) {
            query.where('booking.userId = :userId', { userId });
        }

        return query.getMany();
    }

    async findOne(id: string): Promise<Booking> {
        const booking = await this.bookingRepository.findOne({ 
            where: { id },
            relations: ['user']
        });

        if (!booking) {
            throw new NotFoundException(`Booking ${id} not found`);
        }

        return booking;
    }

    async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
        const booking = await this.findOne(id);

        if (status === BookingStatus.CANCELLED) {
            booking.cancelledAt = new Date();
        } else if (status === BookingStatus.COMPLETED) {
            booking.completedAt = new Date();
        }

        booking.status = status;
        return this.bookingRepository.save(booking);
    }

    async cancel(id: string): Promise<Booking> {
        return this.updateStatus(id, BookingStatus.CANCELLED);
    }

    async complete(id: string): Promise<Booking> {
        return this.updateStatus(id, BookingStatus.COMPLETED);
    }

    async findOneWithPayment(id: string): Promise<any> {
        const booking = await this.findOne(id);
        
        // Get payment details for this booking
        try {
            const payments = await this.paymentsService.getPaymentsByBookingId(id);
            return {
                booking,
                payments,
            };
        } catch (error) {
            this.logger.error(`Failed to get payments for booking ${id}`, error);
            return {
                booking,
                payments: [],
            };
        }
    }
}