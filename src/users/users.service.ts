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
    
    // 1. PISAHKAN DATA
    // Kita ambil 'profilePicture' di sini agar TIDAK masuk ke variable 'profileData'
    const { fullName, phoneNumber, profilePicture, ...profileData } = updateUserDto;

    const user = await this.findOneById(id);

    // 2. UPDATE DATA TABEL USERS
    if (fullName) user.fullName = fullName;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    
    // --> INI KUNCI PERBAIKANNYA <--
    // Jika ada kiriman profilePicture (URL string), simpan ke user
    if (profilePicture) {
      user.profilePicture = profilePicture;
    }

    // 3. UPDATE DATA TABEL PROFILES (Jika ada data profil lain seperti bio/storeName)
    // Kita cek dulu apakah object profileData kosong atau tidak
    if (Object.keys(profileData).length > 0) {
        if (!user.profile) {
          // Jika belum punya profil, buat baru
          const newProfile = this.profileRepository.create({ ...profileData, user });
          await this.profileRepository.save(newProfile);
        } else {
          // Jika sudah punya, update yang ada
          await this.profileRepository.update(user.profile.id, profileData);
        }
    }

    // 4. SIMPAN PERUBAHAN USER (Termasuk profilePicture tadi)
    await this.usersRepository.save(user);
    
    // 5. Kembalikan data user terbaru
    return this.findOneById(id);
  }
  async remove(id: string): Promise<void> {
    this.logger.log(`remove user: ${id}`);
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
  }

  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<{ message: string }> {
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

    return { message: 'Password berhasil diubah' };

  }

  async changeEmail(id: string, newEmail: string) {
    this.logger.log(`changeEmail user: ${id} -> ${newEmail}`);

    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'email'],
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

    // No password validation required here (caller already authenticated via JWT)
    user.email = newEmail;
    await this.usersRepository.save(user);

    return this.findOneById(id);
  }
}