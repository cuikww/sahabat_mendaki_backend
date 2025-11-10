import { Injectable, Logger, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { BookingsService } from '../bookings/bookings.service';
import { BookingStatus } from '../bookings/entities/booking.entity';
import axios from 'axios';
import { createHmac } from 'crypto';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentNotificationDto } from './dto/payment-notification.dto';

@Injectable()
export class PaymentsService {
    private readonly logger = new Logger(PaymentsService.name);
    private readonly apiUrl: string;
    private readonly serverKey: string;
    private readonly clientKey: string;

    constructor(
        @InjectRepository(Payment)
        private paymentRepository: Repository<Payment>,
        private configService: ConfigService,
        @Inject(forwardRef(() => BookingsService))
        private bookingsService: BookingsService,
    ) {
        // Initialize Midtrans configuration
        const isProduction = configService.get('NODE_ENV') === 'production';
        this.apiUrl = isProduction 
            ? 'https://app.midtrans.com/snap/v1'
            : 'https://app.sandbox.midtrans.com/snap/v1';
        
        this.serverKey = configService.get<string>('MIDTRANS_SERVER_KEY') || '';
        this.clientKey = configService.get<string>('MIDTRANS_CLIENT_KEY') || '';

        if (!this.serverKey || !this.clientKey) {
            throw new Error('Midtrans configuration is missing');
        }
    }

    async createPayment(createPaymentDto: CreatePaymentDto): Promise<Payment> {
        const { bookingId, amount, successRedirectUrl, failureRedirectUrl } = createPaymentDto;

        // Create payment record
        const payment = this.paymentRepository.create({
            bookingId,
            amount,
            status: PaymentStatus.PENDING,
            currency: 'IDR',
            midtransOrderId: `ORDER-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        });

        // Save initial payment record
        await this.paymentRepository.save(payment);

        try {
            // Create Midtrans SNAP transaction
            const response = await this.createMidtransTransaction(payment, successRedirectUrl, failureRedirectUrl);

            // Update payment with Midtrans details
            payment.paymentDetails = {
                redirect_url: response.data.redirect_url,
                token: response.data.token,
            };

            // Set expiry (24 hours from now)
            payment.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

            // Save updated payment
            await this.paymentRepository.save(payment);

            return payment;
        } catch (error) {
            this.logger.error('Failed to create Midtrans transaction', error);
            // Update payment status to failed
            payment.status = PaymentStatus.FAILED;
            payment.failureReason = error.response?.data?.message || error.message;
            await this.paymentRepository.save(payment);
            throw new BadRequestException('Failed to create payment');
        }
    }

    private async createMidtransTransaction(
        payment: Payment,
        successRedirectUrl?: string,
        failureRedirectUrl?: string,
    ): Promise<{ data: { redirect_url: string; token: string } }> {
        const auth = Buffer.from(this.serverKey + ':').toString('base64');
        
        // Get backend URL for notification
        const backendUrl = this.configService.get('BACKEND_URL') || 'https://sahabat-mendaki-backend.vercel.app';

        const transaction = {
            transaction_details: {
                order_id: payment.midtransOrderId,
                gross_amount: payment.amount,
            },
            credit_card: {
                secure: true,
            },
            callbacks: {
                finish: successRedirectUrl || 'https://your-frontend-url/payment/success',
                error: failureRedirectUrl || 'https://your-frontend-url/payment/error',
            },
            // Add notification URL for Midtrans to send payment status
            notification_url: `${backendUrl}/payments/notification`,
        };

        return axios.post(
            `${this.apiUrl}/transactions`,
            transaction,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Basic ${auth}`,
                },
            },
        );
    }

    async handleNotification(notification: PaymentNotificationDto): Promise<any> {
        try {
            this.logger.log(`Received payment notification: ${JSON.stringify(notification)}`);

            // Validate required fields
            if (!notification.order_id) {
                this.logger.error('Missing order_id in notification');
                throw new BadRequestException('Missing order_id');
            }

            // // Verify the notification signature
            // this.verifyNotificationSignature(notification);

            // Find the payment
            const payment = await this.paymentRepository.findOne({ 
                where: { midtransOrderId: notification.order_id }
            });

            if (!payment) {
                this.logger.warn(`Payment not found for order ${notification.order_id}`);
                // Return success to prevent Midtrans from retrying
                return { status: 'ok', message: 'Payment not found but acknowledged' };
            }

            // Map Midtrans status to our PaymentStatus
            const newStatus = this.mapMidtransStatus(notification.transaction_status || 'pending');

            // Update payment details
            payment.status = newStatus;
            payment.midtransTransactionId = notification.transaction_id || '';
            payment.paymentMethod = notification.payment_type || '';
            payment.paymentDetails = {
                ...payment.paymentDetails,
                transaction_status: notification.transaction_status,
                payment_type: notification.payment_type,
                transaction_id: notification.transaction_id,
                notification_received_at: new Date().toISOString(),
            };

            // Save the updated payment
            await this.paymentRepository.save(payment);

            this.logger.log(`Payment ${payment.id} updated to status ${newStatus}`);

            // Update booking status based on payment status
            if (newStatus === PaymentStatus.SETTLED) {
                try {
                    await this.bookingsService.updateStatus(payment.bookingId, BookingStatus.CONFIRMED);
                    this.logger.log(`Booking ${payment.bookingId} confirmed after successful payment`);
                } catch (error) {
                    this.logger.error(`Failed to update booking status: ${error.message}`);
                }
            } else if (newStatus === PaymentStatus.EXPIRED || newStatus === PaymentStatus.FAILED || newStatus === PaymentStatus.DENIED) {
                try {
                    await this.bookingsService.updateStatus(payment.bookingId, BookingStatus.CANCELLED);
                    this.logger.log(`Booking ${payment.bookingId} cancelled due to payment ${newStatus}`);
                } catch (error) {
                    this.logger.error(`Failed to update booking status: ${error.message}`);
                }
            }

            return { status: 'ok', message: 'Notification processed successfully' };
        } catch (error) {
            this.logger.error(`Error processing notification: ${error.message}`, error.stack);
            // Return success to prevent Midtrans from retrying on our errors
            return { status: 'error', message: error.message };
        }
    }

    private verifyNotificationSignature(notification: PaymentNotificationDto): void {
        const expectedSignature = createHmac('sha512', this.serverKey)
            .update(`${notification.order_id}${notification.transaction_status}${notification.gross_amount}`)
            .digest('hex');

        if (expectedSignature !== notification.signature_key) {
            this.logger.error('Invalid signature in payment notification');
            throw new BadRequestException('Invalid signature');
        }
    }

    private mapMidtransStatus(midtransStatus: string): PaymentStatus {
        switch (midtransStatus) {
            case 'capture':
            case 'settlement':
                return PaymentStatus.SETTLED;
            case 'pending':
                return PaymentStatus.PENDING;
            case 'deny':
                return PaymentStatus.DENIED;
            case 'cancel':
            case 'expire':
                return PaymentStatus.EXPIRED;
            case 'refund':
                return PaymentStatus.REFUNDED;
            case 'partial_refund':
                return PaymentStatus.PARTIAL_REFUNDED;
            default:
                return PaymentStatus.FAILED;
        }
    }

    async getPayment(id: string): Promise<Payment> {
        const payment = await this.paymentRepository.findOne({ 
            where: { id },
            relations: ['booking']
        });

        if (!payment) {
            throw new NotFoundException(`Payment ${id} not found`);
        }

        return payment;
    }

    async getPaymentsByBookingId(bookingId: string): Promise<Payment[]> {
        return this.paymentRepository.find({ 
            where: { bookingId },
            order: { createdAt: 'DESC' }
        });
    }
}