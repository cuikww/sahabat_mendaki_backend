import {
    Controller,
    Get,
    Put,
    Body,
    Patch,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangeEmailDto } from './dto/change-email.dto';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    getProfile(@GetUser() user: User) {
        return this.usersService.findOneById(user.id);
    }

    @Put()
    updateProfile(@GetUser() user: User, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(user.id, updateUserDto);
    }

    @Patch('password')
    changePassword(@GetUser() user: User, @Body() body: ChangePasswordDto) {
        return this.usersService.changePassword(user.id, body.currentPassword, body.newPassword);
    }

    @Patch('email')
    changeEmail(@GetUser() user: User, @Body() body: ChangeEmailDto) {
        return this.usersService.changeEmail(user.id, body.currentPassword, body.newEmail);
    }
}
