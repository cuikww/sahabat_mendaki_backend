import { Controller, Post, Body, Get, Param, UseGuards, Req, BadRequestException, UsePipes, ValidationPipe } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentNotificationDto } from './dto/payment-notification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) {}

    @Post()
    async createPayment(@Body() createPaymentDto: CreatePaymentDto) {
        return this.paymentsService.createPayment(createPaymentDto);
    }

    @Public()
    @Get('notification/test')
    async testNotification() {
        return { 
            status: 'ok', 
            message: 'Payment notification endpoint is working',
            timestamp: new Date().toISOString()
        };
    }

    @Public()
    @Post('notification')
    @UsePipes(new ValidationPipe({ 
        whitelist: false, // Don't strip extra properties from Midtrans
        forbidNonWhitelisted: false,
        transform: false,
        validateCustomDecorators: false,
    }))
    async handleNotification(@Body() notification: any) {
        // Accept any body to avoid validation errors from Midtrans
        return this.paymentsService.handleNotification(notification);
    }

    @Get(':id')
    async getPayment(@Param('id') id: string) {
        return this.paymentsService.getPayment(id);
    }

    @Get('booking/:bookingId')
    async getPaymentsByBooking(@Param('bookingId') bookingId: string) {
        return this.paymentsService.getPaymentsByBookingId(bookingId);
    }
}