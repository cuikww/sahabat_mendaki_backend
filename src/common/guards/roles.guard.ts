import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../enums/user-role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Dapatkan role yang dibutuhkan dari metadata decorator @Roles
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Jika tidak ada decorator @Roles, maka endpoint dianggap publik (dalam konteks guard ini)
    if (!requiredRoles) {
      return true;
    }

    // 2. Dapatkan objek user dari request (yang sudah divalidasi oleh JwtAuthGuard)
    const { user } = context.switchToHttp().getRequest();

    // 3. Bandingkan role user dengan role yang dibutuhkan
    return requiredRoles.some((role) => user.role?.includes(role));
  }
}