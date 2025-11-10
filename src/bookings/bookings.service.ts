import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus, BookingType } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../users/entities/user.entity';
import { Service } from '../services/entities/service.entity';
import { Gear } from '../gear/entities/gear.entity';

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
    ) {}

    async create(createBookingDto: CreateBookingDto, user: User): Promise<Booking> {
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
            ...(itemType === BookingType.SERVICE ? { service: item } : { gear: item }),
            bookingDetails: {
                durationDays: days,
                pricePerDay: totalAmount / days,
            }
        });

        return this.bookingRepository.save(booking);
    }

    async findAll(userId?: string): Promise<Booking[]> {
        const query = this.bookingRepository.createQueryBuilder('booking')
            .leftJoinAndSelect('booking.user', 'user')
            .leftJoinAndSelect('booking.service', 'service')
            .leftJoinAndSelect('booking.gear', 'gear')
            .orderBy('booking.createdAt', 'DESC');

        if (userId) {
            query.where('booking.userId = :userId', { userId });
        }

        return query.getMany();
    }

    async findOne(id: string): Promise<Booking> {
        const booking = await this.bookingRepository.findOne({ 
            where: { id },
            relations: ['user', 'service', 'gear']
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
}