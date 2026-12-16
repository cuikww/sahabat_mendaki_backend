import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsInt,
  Matches,
  IsArray,
  IsOptional,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';

export class VariantDto {
  @IsString()
  @IsNotEmpty()
  name: string; // e.g., "Paket", "Layanan Tambahan"

  @IsArray()
  @IsString({ each: true })
  options: string[]; // e.g., ["Basic", "Premium"]
}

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
  price: number; // Harga paket fix (bukan per hari)

  @IsNumber()
  @IsInt()
  @Min(1)
  @IsOptional()
  duration?: number; // Durasi paket dalam hari (e.g., 3 untuk paket 3D2N)

  @IsNumber()
  @IsInt()
  @Min(1)
  maxGroupSize: number; // Maksimal jumlah orang dalam grup

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  @IsOptional()
  variants?: VariantDto[]; // e.g., [{ name: "Paket", options: ["Basic", "Premium"] }]

  @IsArray()
  @Matches(/^(https:\/\/|\/)\S+$/, { each: true, message: 'Setiap gambar harus URL https atau path lokal' })
  @IsOptional()
  images?: string[]; // Array of image URLs
}