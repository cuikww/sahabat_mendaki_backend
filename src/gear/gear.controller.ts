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
import { GearService } from './gear.service';
import { CreateGearDto } from './dto/create-gear.dto';
import { UpdateGearDto } from './dto/update-gear.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@Controller('gear')
export class GearController {
  constructor(private readonly gearService: GearService) {}

  @Post()
  @Roles(UserRole.GEAR_OWNER)
  @UseGuards(JwtAuthGuard, RolesGuard)
  create(@Body() createGearDto: CreateGearDto, @GetUser() user: User) {
    return this.gearService.create(createGearDto, user);
  }

  @Public()
  @Get()
  findAll() {
    return this.gearService.findAll();
  }
  
  @Get('my-gear')
  @Roles(UserRole.GEAR_OWNER)
  @UseGuards(JwtAuthGuard, RolesGuard)
  findMyGear(@GetUser() user: User) {
    return this.gearService.findAllByOwner(user);
  }
  @Public()
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.gearService.findPublic(id);
  }

  @Patch(':id')
  @Roles(UserRole.GEAR_OWNER)
  @UseGuards(JwtAuthGuard, RolesGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateGearDto: UpdateGearDto,
    @GetUser() user: User,
  ) {
    return this.gearService.update(id, updateGearDto, user);
  }

  @Delete(':id')
  @Roles(UserRole.GEAR_OWNER)
  @UseGuards(JwtAuthGuard, RolesGuard)
  remove(@Param('id', ParseUUIDPipe) id: string, @GetUser() user: User) {
    return this.gearService.remove(id, user);
  }
}