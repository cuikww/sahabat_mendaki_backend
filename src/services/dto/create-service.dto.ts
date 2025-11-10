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
  @IsUrl({}, { each: true }) // Memastikan setiap item di array adalah URL
  @IsOptional()
  images?: string[]; // Array of image URLs
}