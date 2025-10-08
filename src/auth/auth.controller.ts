import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { RegisterProviderDto } from './dto/register-provider.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Endpoint baru untuk pelanggan
  @Post('register/customer')
  registerCustomer(@Body() registerCustomerDto: RegisterCustomerDto) {
    return this.authService.registerCustomer(registerCustomerDto);
  }

  // Endpoint baru untuk penyedia (Guide atau Gear Owner)
  @Post('register/provider')
  registerProvider(@Body() registerProviderDto: RegisterProviderDto) {
    // Anda bisa membuat DTO & service method yang berbeda untuk Guide jika perlu
    return this.authService.registerProvider(registerProviderDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}