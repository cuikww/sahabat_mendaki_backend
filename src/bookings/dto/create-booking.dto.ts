import { IsNotEmpty, IsUUID, IsEnum, IsDate, IsNumber, IsOptional, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { BookingType } from '../entities/booking.entity';

export class CreateBookingDto {
    @IsNotEmpty()
    @IsEnum(BookingType)
    itemType: BookingType;

    @IsNotEmpty()
    @IsUUID()
    itemId: string;

    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    startDate: Date;

    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    endDate: Date;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    quantity: number;

    @IsOptional()
    @IsNumber()
    @Min(1)
    numberOfPeople?: number;

    @IsOptional()
    @IsString()
    notes?: string;
}
