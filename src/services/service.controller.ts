import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ServiceService } from './service.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  @Roles(UserRole.GUIDE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  create(@Body() createServiceDto: CreateServiceDto, @GetUser() user: User) {
    return this.serviceService.create(createServiceDto, user);
  }

  @Get('my-services')
  @Roles(UserRole.GUIDE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  findMyServices(@GetUser() user: User) {
    return this.serviceService.findAllByGuide(user);
  }

  @Public()
  @Get()
  findAll() {
    return this.serviceService.findAll();
  }
  
  @Public()
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.findPublic(id);
  }

  @Patch(':id')
  @Roles(UserRole.GUIDE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateServiceDto: UpdateServiceDto,
    @GetUser() user: User,
  ) {
    return this.serviceService.update(id, updateServiceDto, user);
  }

  @Delete(':id')
  @Roles(UserRole.GUIDE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  remove(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.serviceService.remove(id, user);
  }
}