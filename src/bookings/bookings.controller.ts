import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { BookingStatus } from './entities/booking.entity';
import { CashflowStatsDto } from './dto/cashflow-stats.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) {}

    @Post()
    create(@Body() createBookingDto: CreateBookingDto, @GetUser() user: User) {
        return this.bookingsService.create(createBookingDto, user);
    }
    

    @Get()
    findAll(@GetUser() user: User) {
        return this.bookingsService.findAll(user.id);
    }
    @Get('cashflow')
    async getCashflow(@GetUser() user: User): Promise<CashflowStatsDto> {
        return this.bookingsService.getProviderCashflow(user);
    }

    @Get(':id/with-payment')
    async findOneWithPayment(@Param('id') id: string) {
        return this.bookingsService.findOneWithPayment(id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.bookingsService.findOne(id);
    }

    @Post(':id/cancel')
    cancel(@Param('id') id: string) {
        return this.bookingsService.cancel(id);
    }

    @Post(':id/complete')
    complete(@Param('id') id: string) {
        return this.bookingsService.complete(id);
    }

}