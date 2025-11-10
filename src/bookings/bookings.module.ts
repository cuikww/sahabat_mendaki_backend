import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { Booking } from './entities/booking.entity';
import { Service } from '../services/entities/service.entity';
import { Gear } from '../gear/entities/gear.entity';
import { PaymentsModule } from '../payments/payments.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Booking, Service, Gear]),
        forwardRef(() => PaymentsModule),
    ],
    controllers: [BookingsController],
    providers: [BookingsService],
    exports: [BookingsService]
})
export class BookingsModule {}