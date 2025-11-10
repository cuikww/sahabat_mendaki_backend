import { Injectable, ConflictException, UnauthorizedException, Logger } from '@nestjs/common';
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

  private readonly logger = new Logger(AuthService.name);

  // Method registrasi untuk Pelanggan
  async registerCustomer(registerDto: RegisterCustomerDto) {
    this.logger.log(`registerCustomer: ${registerDto.email}`);
    return this.registerUser(registerDto, UserRole.CUSTOMER);
  }

  // Method registrasi untuk Penyedia Jasa/Gear
  async registerProvider(registerDto: RegisterProviderDto) {
    // Untuk sekarang, kita asumsikan semua provider adalah GEAR_OWNER
    // Anda bisa menambah logika di sini jika ada peran provider lain (misal: GUIDE)
    this.logger.log(`registerProvider: ${registerDto.email} role=${registerDto.role}`);
    return this.registerUser(registerDto, UserRole.GEAR_OWNER);
  }

  // Method private untuk logika registrasi yang sama
  private async registerUser(
    registerDto: RegisterCustomerDto | RegisterProviderDto,
    role: UserRole,
  ): Promise<Omit<User, 'passwordHash'>> {
    this.logger.log(`registerUser: email=${registerDto.email} role=${role}`);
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
    this.logger.log(`validateUser: ${email}`);
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      this.logger.log(`validateUser: success for ${email}`);
      return result;
    }
    this.logger.warn(`validateUser: failed for ${email}`);
    return null;
  }

  async login(loginDto: LoginDto) {
    this.logger.log(`login attempt: ${loginDto.email}`);
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      this.logger.warn(`login failed: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    const token = await this.jwtService.signAsync(payload);
    this.logger.log(`login success: ${loginDto.email}`);
    return {
      access_token: token,
    };
  }
}