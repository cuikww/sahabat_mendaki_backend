import { IsString, IsOptional, IsInt, IsArray, Min, Max, MaxLength, Matches, IsUrl } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @Matches(/^\+?[0-9 ]{8,16}$/, { message: 'Nomor WhatsApp tidak valid' })
  phoneNumber?: string;

  @IsOptional()
  @IsUrl()
  profilePicture?: string;

  // Profile (guide)
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  experience?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  // Profile (gear owner)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  storeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  storeAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  baseLocation?: string;

  // Payout account (providers)
  @IsOptional()
  @IsString()
  @MaxLength(40)
  bankName?: string;

  @IsOptional()
  @Matches(/^[0-9]{6,20}$/, { message: 'Nomor rekening hanya angka (6–20 digit)' })
  bankAccountNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  bankAccountHolder?: string;
}
