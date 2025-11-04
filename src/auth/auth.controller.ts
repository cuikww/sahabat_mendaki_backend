// src/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { RegisterProviderDto } from './dto/register-provider.dto';
import { Public } from './decorators/public.decorator'; // Import decorator

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register/customer')
  @Public() // BISA DIAKSES TANPA LOGIN
  registerCustomer(@Body() registerCustomerDto: RegisterCustomerDto) {
    return this.authService.registerCustomer(registerCustomerDto);
  }

  @Post('register/provider')
  @Public() // BISA DIAKSES TANPA LOGIN
  registerProvider(@Body() registerProviderDto: RegisterProviderDto) {
    return this.authService.registerProvider(registerProviderDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @Public() // BISA DIAKSES TANPA LOGIN
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}