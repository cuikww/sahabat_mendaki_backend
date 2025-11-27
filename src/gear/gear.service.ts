
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource} from 'typeorm';
import { Gear } from './entities/gear.entity';
import { User } from '../users/entities/user.entity';
import { CreateGearDto } from './dto/create-gear.dto';
import { UpdateGearDto } from './dto/update-gear.dto';
import { GearImage } from './entities/gear-image.entity';

@Injectable()
export class GearService {
  constructor(
    @InjectRepository(Gear)
    private readonly gearRepository: Repository<Gear>,
    private dataSource: DataSource,
  ) {}

  async create(createGearDto: CreateGearDto, owner: User): Promise<Gear> {
    const { images, ...gearData } = createGearDto;
    const newGear = this.gearRepository.create({ ...gearData, owner });

    if (images && images.length > 0) {
      newGear.images = images.map((url) => {
        const gearImage = new GearImage();
        gearImage.url = url;
        return gearImage;
      });
    }

    return this.gearRepository.save(newGear);
  }

  async findAll(): Promise<Gear[]> {
    return this.gearRepository.find();
  }
  async findAllByOwner(owner: User): Promise<Gear[]> {
    return this.gearRepository.find({
      where: { ownerId: owner.id },
      order: { createdAt: 'DESC' }, // Opsional: urutkan dari yang terbaru
    });
  }

  async findOne(id: string): Promise<Gear> {
    const gear = await this.gearRepository.findOneBy({ id });
    if (!gear) {
      throw new NotFoundException(`Gear with ID "${id}" not found`);
    }
    return gear;
  }

async update(id: string, updateGearDto: UpdateGearDto, user: User): Promise<Gear> {
    const gear = await this.findOne(id);

    if (gear.owner.id !== user.id) {
      throw new ForbiddenException('You do not own this gear');
    }

    const { images, ...gearDataToUpdate } = updateGearDto;

    // 1. Update data basic
    Object.assign(gear, gearDataToUpdate);

    // 2. Handle Images secara Manual (Pengganti orphanRemoval)
    if (images) {
        // Gunakan Transaction agar aman
        await this.dataSource.transaction(async (manager) => {
            // A. Hapus SEMUA gambar lama milik gear ini dari database
            await manager.delete(GearImage, { gear: { id: gear.id } });

            // B. Siapkan object gambar baru
            const newImages = images.map((url) => {
                const img = new GearImage();
                img.url = url;
                // Jangan set ID, biarkan baru
                return img;
            });

            // C. Pasang ke gear (TypeORM akan meng-insert yang baru karena cascade: true)
            gear.images = newImages;
            
            // D. Simpan Gear (ini akan men-trigger insert gambar baru)
            await manager.save(gear);
        });
    } else {
        // Jika tidak ada perubahan gambar, simpan biasa
        await this.gearRepository.save(gear);
    }

    // Kembalikan data terbaru
    return this.findOne(id);
  }
  async remove(id: string, user: User): Promise<void> {
    const gear = await this.findOne(id);

    if (gear.ownerId !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    await this.gearRepository.remove(gear);
  }
}