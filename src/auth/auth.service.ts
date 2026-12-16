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
    return this.registerUser(registerDto, UserRole.CUSTOMER);
  }

  // Method registrasi untuk Penyedia Jasa/Gear
  async registerProvider(registerDto: RegisterProviderDto) {
    return this.registerUser(registerDto, registerDto.role);
  }
  // Method private untuk logika registrasi yang sama
  private async registerUser(
    registerDto: RegisterCustomerDto | RegisterProviderDto,
    role: UserRole,
  ): Promise<Omit<User, 'passwordHash'>> {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email sudah terdaftar.');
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
      throw new UnauthorizedException('Email atau password salah.');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    const token = await this.jwtService.signAsync(payload);
    return {
      access_token: token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    };
  }
}