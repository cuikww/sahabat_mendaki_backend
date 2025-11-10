import { IsNotEmpty, IsUUID, IsNumber, Min, IsOptional, IsString } from 'class-validator';

export class CreatePaymentDto {
    @IsNotEmpty()
    @IsUUID()
    bookingId: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    amount: number;

    @IsOptional()
    @IsString()
    successRedirectUrl?: string;

    @IsOptional()
    @IsString()
    failureRedirectUrl?: string;
}