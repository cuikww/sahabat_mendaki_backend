import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PaymentNotificationDto {
    @IsOptional()
    @IsString()
    transaction_status?: string;

    @IsOptional()
    @IsString()
    order_id?: string;

    @IsOptional()
    @IsString()
    transaction_id?: string;

    @IsOptional()
    @IsString()
    payment_type?: string;

    @IsOptional()
    @IsString()
    gross_amount?: string;

    @IsOptional()
    @IsString()
    signature_key?: string;

    // Allow any additional fields from Midtrans
    [key: string]: any;
}