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
            timestamp: new Date().toISOString(),
            endpoint: '/payments/notification'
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
    async handleNotification(@Body() notification: any, @Req() req: any) {
        // Log the incoming request for debugging
        console.log('=== PAYMENT NOTIFICATION RECEIVED ===');
        console.log('Headers:', JSON.stringify(req.headers));
        console.log('Body:', JSON.stringify(notification));
        console.log('=====================================');
        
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

    @Public()
    @Post('notification/simulate')
    async simulateNotification(@Body() body: { orderId: string; status: string }) {
        // Simulate Midtrans notification for testing
        const notification = {
            transaction_status: body.status || 'settlement',
            order_id: body.orderId,
            transaction_id: `TRX-${Date.now()}`,
            payment_type: 'credit_card',
            gross_amount: '100000',
            signature_key: 'test-signature',
        };
        
        return this.paymentsService.handleNotification(notification);
    }
}