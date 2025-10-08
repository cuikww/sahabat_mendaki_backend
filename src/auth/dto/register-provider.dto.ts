import { IsEmail, IsString, MinLength, IsEnum, IsIn } from 'class-validator';
import { UserRole } from '../../common/enums/user-role.enum';

export class RegisterProviderDto {
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;

  // Tambahkan validasi untuk role
  @IsEnum(UserRole)
  @IsIn([UserRole.GUIDE, UserRole.GEAR_OWNER], {
    message: 'Role must be either GUIDE or GEAR_OWNER',
  })
  role: UserRole;
}