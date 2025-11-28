import { Injectable, NotFoundException, Logger, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '../common/enums/user-role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
  ) { }

  private readonly logger = new Logger(UsersService.name);

  async create(
    registerDto: any,
    passwordHash: string,
  ): Promise<Omit<User, 'passwordHash'>> { // Tipe return diubah agar lebih akurat
    const { email, fullName, role } = registerDto;
    this.logger.log(`create user: ${email} role=${role}`);

    const newUser = this.usersRepository.create({
      email,
      fullName,
      role,
      passwordHash,
    });

    const savedUser = await this.usersRepository.save(newUser);

    if (role !== UserRole.CUSTOMER) {
      const newProfile = this.profileRepository.create({ user: savedUser });
      await this.profileRepository.save(newProfile);
    }

    // <-- 2. PERBAIKAN DI SINI
    const { passwordHash: _, ...result } = savedUser;
    return result;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['profile'] });
  }

  async findOneById(id: string): Promise<User> {
    this.logger.log(`findOneById: ${id}`);
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const user = await this.usersRepository.findOne({
      where: { email },
      select: ['id', 'email', 'passwordHash', 'role'],
    });
    return user || undefined;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    this.logger.log(`update user: ${id} payload=${JSON.stringify(updateUserDto)}`);
    const { fullName, phoneNumber, ...profileData } = updateUserDto;

    const user = await this.findOneById(id);

    if (fullName) user.fullName = fullName;
    if (phoneNumber) user.phoneNumber = phoneNumber;

    if (!user.profile) {
      const newProfile = this.profileRepository.create({ ...profileData, user });
      await this.profileRepository.save(newProfile);
    } else {
      await this.profileRepository.update(user.profile.id, profileData);
    }

    await this.usersRepository.save(user);
    return this.findOneById(id);
  }

  async remove(id: string): Promise<void> {
    this.logger.log(`remove user: ${id}`);
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
  }

  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    this.logger.log(`changePassword user: ${id}`);

    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'passwordHash'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
  }

  async changeEmail(id: string, currentPassword: string, newEmail: string) {
    this.logger.log(`changeEmail user: ${id} -> ${newEmail}`);

    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'passwordHash', 'email'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    // Check if new email is same as current
    if (user.email === newEmail) {
      throw new ConflictException('New email is same as current email');
    }

    // Check if new email already used by another account
    const existing = await this.findByEmail(newEmail);
    if (existing && existing.id !== id) {
      throw new ConflictException('Email already in use');
    }

    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.email = newEmail;
    await this.usersRepository.save(user);

    return this.findOneById(id);
  }
}