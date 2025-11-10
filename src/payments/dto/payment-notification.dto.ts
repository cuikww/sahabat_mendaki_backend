import { IsNotEmpty, IsEnum } from 'class-validator';
import { PaymentStatus } from '../entities/payment.entity';

export class PaymentNotificationDto {
    @IsNotEmpty()
    transaction_status: string;

    @IsNotEmpty()
    order_id: string;

    @IsNotEmpty()
    transaction_id: string;

    payment_type: string;
    gross_amount: string;
    signature_key: string;
}