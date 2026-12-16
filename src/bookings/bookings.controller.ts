import { Controller, Get, Post, Body, Param, Query, ParseUUIDPipe, HttpCode } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, RejectPaymentDto, SubmitProofDto } from './dto/create-booking.dto';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';

// All routes require a JWT (global guard). Ownership is checked in the service.
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  create(@Body() dto: CreateBookingDto, @GetUser() user: User) {
    return this.bookings.create(dto, user);
  }

  @Get()
  findMine(@GetUser() user: User) {
    return this.bookings.findMine(user);
  }

  @Get('incoming')
  findIncoming(@GetUser() user: User, @Query('status') status?: string) {
    return this.bookings.findIncoming(user, status);
  }

  @Get('cashflow')
  cashflow(@GetUser() user: User) {
    return this.bookings.cashflow(user);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.bookings.findOneFor(id, user);
  }

  @Post(':id/payment/proof')
  @HttpCode(200)
  submitProof(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User, @Body() dto: SubmitProofDto) {
    return this.bookings.submitProof(id, user, dto);
  }

  @Post(':id/payment/verify')
  @HttpCode(200)
  verify(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.bookings.verify(id, user);
  }

  @Post(':id/payment/reject')
  @HttpCode(200)
  reject(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User, @Body() dto: RejectPaymentDto) {
    return this.bookings.reject(id, user, dto);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.bookings.cancel(id, user);
  }

  @Post(':id/complete')
  @HttpCode(200)
  complete(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.bookings.complete(id, user);
  }
}
