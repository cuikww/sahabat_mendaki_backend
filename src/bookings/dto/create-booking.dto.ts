import { IsNotEmpty, IsUUID, IsEnum, IsDate, IsNumber, IsOptional, Min, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { BookingType } from '../entities/booking.entity';

// DTO untuk selected variant per item
export class SelectedVariantDto {
    @IsString()
    variantName: string; // e.g., "Size"

    @IsString()
    selectedOption: string; // e.g., "42"
}

// DTO untuk item dengan variants (untuk gear yang quantity > 1)
export class BookingItemDto {
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SelectedVariantDto)
    selectedVariants?: SelectedVariantDto[]; // Variants untuk item ini
}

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
    quantity: number; // Untuk gear: jumlah item, untuk service: selalu 1

    @IsOptional()
    @IsNumber()
    @Min(1)
    numberOfPeople?: number; // Untuk service: jumlah orang dalam grup

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BookingItemDto)
    items?: BookingItemDto[]; // Array of items dengan variants masing-masing (length harus = quantity)

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SelectedVariantDto)
    selectedVariants?: SelectedVariantDto[]; // Untuk service (hanya 1 set variants)

    @IsOptional()
    @IsString()
    notes?: string;
}
