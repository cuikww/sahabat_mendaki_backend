import { Injectable, Logger, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus, BookingType } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../users/entities/user.entity';
import { Service } from '../services/entities/service.entity';
import { Gear } from '../gear/entities/gear.entity';
import { PaymentsService } from '../payments/payments.service';
import { In } from 'typeorm'; // Tambahkan In
import { CashflowStatsDto } from './dto/cashflow-stats.dto'; // Import DTO baru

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
        const { itemType, itemId, startDate, endDate, quantity, numberOfPeople, notes, items, selectedVariants } = createBookingDto;

        // Calculate total amount based on item type and duration
        let totalAmount = 0;
        const start = new Date(startDate);
        const end = new Date(endDate);

// 1. Pastikan End Date tidak SEBELUM Start Date (tapi boleh sama)
        if (end.getTime() < start.getTime()) { 
             throw new BadRequestException('End date cannot be before start date');
        }

        // 2. Hitung selisih hari
        const diffTime = Math.abs(end.getTime() - start.getTime());
        let days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // 3. Logika Inklusif (Penting!)
        // Jika tanggal sama (selisih 0), hitung 1 hari.
        if (days === 0) {
            days = 1;
        } else {
            // Jika beda tanggal (misal tgl 1 sampai tgl 3),
            // selisihnya 2 hari (24 jam x 2), tapi secara sewa itu 3 hari (tgl 1, 2, 3).
            // Jadi kita tambah 1.
            days += 1; 
        }

        let item: Service | Gear | null;
        
        if (itemType === BookingType.SERVICE) {
            item = await this.serviceRepository.findOne({ where: { id: itemId }});
            if (!item) {
                throw new NotFoundException('Service not found');
            }
            
            // Service: harga paket fix (tidak dikalikan hari atau jumlah orang)
            totalAmount = item.price;

            // Validasi jumlah orang tidak melebihi maksimal grup
            if (item.maxGroupSize && numberOfPeople && numberOfPeople > item.maxGroupSize) {
                throw new BadRequestException(`Maximum group size is ${item.maxGroupSize} people`);
            }

            // Validasi durasi booking sesuai dengan durasi paket (jika ada)
            if (item.duration && days !== item.duration) {
                this.logger.warn(`Booking duration (${days} days) differs from package duration (${item.duration} days)`);
            }

            // Validasi selected variants untuk service
            if (selectedVariants && selectedVariants.length > 0) {
                this.validateVariants(item.variants, selectedVariants);
            }
        } else {
            item = await this.gearRepository.findOne({ where: { id: itemId }});
            if (!item) {
                throw new NotFoundException('Gear not found');
            }
            
            // Gear: harga per hari dikali durasi dikali quantity
            if (quantity > item.stock) {
                throw new BadRequestException(`Only ${item.stock} items available`);
            }
            totalAmount = item.rentalPricePerDay * days * quantity;

            // Validasi items array untuk gear dengan quantity > 1
            if (items && items.length > 0) {
                if (items.length !== quantity) {
                    throw new BadRequestException(`Items array length (${items.length}) must match quantity (${quantity})`);
                }

                // Validasi setiap item memiliki variants yang valid
                const gear = item as Gear;
                items.forEach((bookingItem, index) => {
                    if (bookingItem.selectedVariants && bookingItem.selectedVariants.length > 0) {
                        this.validateVariants(gear.variants, bookingItem.selectedVariants, `Item ${index + 1}`);
                    }
                });
            }
        }

        // Create booking with correct references
        const itemName = itemType === BookingType.SERVICE 
            ? (item as Service).title 
            : (item as Gear).name;

        // Build booking details based on item type
        const bookingDetails: any = {
            itemName,
            durationDays: days,
        };

        if (itemType === BookingType.SERVICE) {
            // Service: paket fix dengan harga total
            const service = item as Service;
            bookingDetails.packagePrice = service.price;
            bookingDetails.packageDuration = service.duration;
            bookingDetails.maxGroupSize = service.maxGroupSize;
            bookingDetails.numberOfPeople = numberOfPeople || 1;
            bookingDetails.priceBreakdown = `Package price: Rp ${service.price.toLocaleString('id-ID')} for up to ${service.maxGroupSize} people`;
            
            // Simpan selected variants untuk service
            if (selectedVariants && selectedVariants.length > 0) {
                bookingDetails.selectedVariants = selectedVariants;
            }
        } else {
            // Gear: harga per hari dikali durasi dikali quantity
            const gear = item as Gear;
            bookingDetails.pricePerDay = gear.rentalPricePerDay;
            bookingDetails.quantity = quantity;
            bookingDetails.priceBreakdown = `Rp ${gear.rentalPricePerDay.toLocaleString('id-ID')}/day × ${days} days × ${quantity} items = Rp ${totalAmount.toLocaleString('id-ID')}`;
            
            // Simpan selected variants untuk setiap item gear
            if (items && items.length > 0) {
                bookingDetails.items = items.map((bookingItem, index) => ({
                    itemNumber: index + 1,
                    selectedVariants: bookingItem.selectedVariants || [],
                }));
            }
        }

        const booking = this.bookingRepository.create({
            userId: user.id,
            user,
            itemType,
            itemId,
            startDate,
            endDate,
            quantity: itemType === BookingType.GEAR ? quantity : 1, // Service always quantity 1 (paket)
            numberOfPeople,
            totalAmount,
            notes,
            status: BookingStatus.PENDING,
            bookingDetails,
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

    private validateVariants(
        availableVariants: { name: string; options: string[] }[] | null | undefined,
        selectedVariants: { variantName: string; selectedOption: string }[],
        itemLabel: string = 'Item'
    ): void {
        if (!availableVariants || availableVariants.length === 0) {
            if (selectedVariants.length > 0) {
                throw new BadRequestException(`${itemLabel} does not have variants`);
            }
            return;
        }

        // Validasi setiap selected variant
        selectedVariants.forEach(selected => {
            const variant = availableVariants.find(v => v.name === selected.variantName);
            
            if (!variant) {
                throw new BadRequestException(
                    `${itemLabel}: Variant "${selected.variantName}" not found. Available variants: ${availableVariants.map(v => v.name).join(', ')}`
                );
            }

            if (!variant.options.includes(selected.selectedOption)) {
                throw new BadRequestException(
                    `${itemLabel}: Option "${selected.selectedOption}" not available for variant "${selected.variantName}". Available options: ${variant.options.join(', ')}`
                );
            }
        });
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

    async getProviderCashflow(user: User): Promise<CashflowStatsDto> {
        let itemIds: string[] = [];
        let itemType: BookingType;

        // 1. Tentukan Role & Ambil ID Item milik User
        if (user.role === 'GEAR_OWNER') {
            itemType = BookingType.GEAR;
            // Ambil semua ID gear milik owner ini
            const gears = await this.gearRepository.find({
                where: { owner: { id: user.id } },
                select: ['id']
            });
            itemIds = gears.map(g => g.id);

        } else if (user.role === 'GUIDE') {
            itemType = BookingType.SERVICE;
            // Ambil semua ID service milik guide ini
            const services = await this.serviceRepository.find({
                where: { guide: { id: user.id } },
                select: ['id']
            });
            itemIds = services.map(s => s.id);
        } else {
            throw new BadRequestException('Only providers (Guide/Gear Owner) can access cashflow.');
        }

        // Jika tidak punya item sama sekali, return 0
        if (itemIds.length === 0) {
            return {
                totalRevenue: 0,
                pendingRevenue: 0,
                totalBookings: 0,
                completedBookings: 0,
                recentTransactions: []
            };
        }

        // 2. Query Booking berdasarkan itemIds tersebut
        const bookings = await this.bookingRepository.find({
            where: {
                itemType: itemType,
                itemId: In(itemIds) // Filter booking yg itemId-nya ada di daftar itemIds milik user
            },
            order: { createdAt: 'DESC' },
            relations: ['user'] // Load info penyewa (customer)
        });

        // 3. Hitung Statistik
        let totalRevenue = 0;
        let pendingRevenue = 0;
        let completedCount = 0;

        const transactions = bookings.map(b => {
            // Hitung Revenue (Hanya yang CONFIRMED/COMPLETED/SETTLED dianggap Revenue cair)
            // Asumsi: Status dari BookingStatus enum Anda
            if ([BookingStatus.CONFIRMED, BookingStatus.COMPLETED].includes(b.status)) {
                totalRevenue += Number(b.totalAmount);
                completedCount++;
            } else if (b.status === BookingStatus.PENDING) {
                pendingRevenue += Number(b.totalAmount);
            }

            // Format data transaksi untuk frontend
            return {
                id: b.id,
                date: b.createdAt,
                customerName: b.user?.fullName || 'Unknown',
                itemName: b.bookingDetails?.itemName || 'Item',
                amount: Number(b.totalAmount),
                status: b.status
            };
        });

        return {
            totalRevenue,
            pendingRevenue,
            totalBookings: bookings.length,
            completedBookings: completedCount,
            recentTransactions: transactions // Kirim semua atau slice(0, 10)
        };
    }
}