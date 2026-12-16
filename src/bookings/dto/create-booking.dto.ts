import {
  IsNotEmpty,
  IsUUID,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
  Max,
  IsString,
  IsArray,
  ValidateNested,
  Matches,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BookingType } from '../entities/booking.entity';

export class SelectedVariantDto {
  @IsString()
  variantName: string; // e.g. "Ukuran"

  @IsString()
  selectedOption: string; // e.g. "42"
}

// One entry per rented unit (gear) or per participant (service).
export class BookingItemDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedVariantDto)
  selectedVariants?: SelectedVariantDto[];
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class CreateBookingDto {
  @IsEnum(BookingType)
  itemType: BookingType;

  @IsUUID()
  itemId: string;

  // Plain calendar dates (YYYY-MM-DD) to avoid timezone shifts.
  @Matches(DATE_ONLY, { message: 'startDate must be YYYY-MM-DD' })
  startDate: string;

  @IsOptional()
  @Matches(DATE_ONLY, { message: 'endDate must be YYYY-MM-DD' })
  endDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  numberOfPeople?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingItemDto)
  items?: BookingItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class SubmitProofDto {
  @IsString()
  @IsNotEmpty()
  proofUrl: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  senderBankName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  senderAccountName: string;

  @Matches(DATE_ONLY, { message: 'transferDate must be YYYY-MM-DD' })
  transferDate: string;
}

export class RejectPaymentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  reason: string;
}
