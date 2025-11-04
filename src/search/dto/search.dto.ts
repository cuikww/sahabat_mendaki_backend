// src/search/dto/search.dto.ts
import {
    IsString,
    IsOptional,
    IsNumber,
    Min,
    IsIn,
    IsEnum,
    Max, // TAMBAHKAN INI
} from 'class-validator';
import { Type } from 'class-transformer'; // HANYA INI YANG DIPAKAI

export class SearchDto {
    @IsOptional()
    @IsString()
    query?: string;

    @IsOptional()
    @IsEnum(['gear', 'service'])
    type?: 'gear' | 'service';

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    minPrice?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    maxPrice?: number;

    @IsOptional()
    @IsIn(['price_asc', 'price_desc', 'rating_desc', 'newest'])
    sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(100) // SEKARANG SUDAH AMAN
    limit?: number = 10;
}