import { IsString, IsOptional, IsInt, IsArray } from 'class-validator';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  fullName?: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  profilePicture?: string;

  // Profile fields
  @IsString()
  @IsOptional()
  bio?: string;

  @IsInt()
  @IsOptional()
  experience?: number;
  
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  certifications?: string[];

  @IsString()
  @IsOptional()
  storeName?: string;

  @IsString()
  @IsOptional()
  storeAddress?: string;
}