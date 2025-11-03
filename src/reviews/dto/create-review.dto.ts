import { IsInt, IsUUID, Max, Min, IsString, IsOptional } from 'class-validator';

export class CreateReviewDto {
  @IsUUID()
  bookingItemId: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  comment?: string;
}