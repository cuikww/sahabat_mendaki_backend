import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsOptional,
  IsArray,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class VariantDto {
  @IsString()
  @IsNotEmpty()
  name: string; // e.g., "Size", "Kapasitas", "Ukuran"

  @IsArray()
  @IsString({ each: true })
  options: string[]; // e.g., ["40", "41", "42", "43", "44"]
}

export class CreateGearDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsNumber()
  @Min(0)
  rentalPricePerDay: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  stock?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  @IsOptional()
  variants?: VariantDto[]; // e.g., [{ name: "Size", options: ["40", "41", "42"] }]

  @IsArray()
  @Matches(/^(https:\/\/|\/)\S+$/, { each: true, message: 'Setiap gambar harus URL https atau path lokal' })
  @IsOptional()
  images?: string[]; // Array of image URLs
}