import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../common/enums/user-role.enum';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { RegisterProviderDto } from './dto/register-provider.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Method registrasi untuk Pelanggan
  async registerCustomer(registerDto: RegisterCustomerDto) {
    return this.registerUser(registerDto, UserRole.CUSTOMER);
  }

  // Method registrasi untuk Penyedia Jasa/Gear
  async registerProvider(registerDto: RegisterProviderDto) {
    // Untuk sekarang, kita asumsikan semua provider adalah GEAR_OWNER
    // Anda bisa menambah logika di sini jika ada peran provider lain (misal: GUIDE)
    return this.registerUser(registerDto, UserRole.GEAR_OWNER);
  }

  // Method private untuk logika registrasi yang sama
  private async registerUser(
    registerDto: RegisterCustomerDto | RegisterProviderDto,
    role: UserRole,
  ): Promise<Omit<User, 'passwordHash'>> {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);
    
    // Gabungkan DTO dengan role yang sudah ditentukan
    const userToCreate = { ...registerDto, role };

    return this.usersService.create(userToCreate, passwordHash);
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}