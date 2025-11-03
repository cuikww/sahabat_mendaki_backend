import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsInt,
  IsUrl,
  IsArray,
  IsOptional
} from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsNumber()
  @Min(0)
  pricePerDay: number;

  @IsNumber()
  @IsInt()
  @Min(1)
  maxGroupSize: number;

  @IsArray()
  @IsUrl({}, { each: true }) // Memastikan setiap item di array adalah URL
  @IsOptional()
  images?: string[]; // Array of image URLs
}