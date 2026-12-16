import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Gear } from './entities/gear.entity';
import { User } from '../users/entities/user.entity';
import { CreateGearDto } from './dto/create-gear.dto';
import { UpdateGearDto } from './dto/update-gear.dto';
import { GearImage } from './entities/gear-image.entity';
import { publicUser } from '../common/public-user';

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

  async findAll() {
    const rows = await this.gearRepository.find({ relations: ['images', 'owner', 'owner.profile'] });
    return rows.map((g) => ({ ...g, owner: publicUser(g.owner) }));
  }

  // Public detail: owner without contact/bank details.
  async findPublic(id: string) {
    const gear = await this.gearRepository.findOne({
      where: { id },
      relations: ['owner', 'owner.profile', 'images'],
    });
    if (!gear) throw new NotFoundException(`Gear with ID "${id}" not found`);
    return { ...gear, owner: publicUser(gear.owner) };
  }

  async findAllByOwner(owner: User): Promise<Gear[]> {
    return this.gearRepository.find({
      where: { ownerId: owner.id },
      relations: ['images'], // Load images agar tampil di dashboard owner
      order: { createdAt: 'DESC' },
    });
  }

  // --- PERBAIKAN UTAMA DI SINI ---
  async findOne(id: string): Promise<Gear> {
    const gear = await this.gearRepository.findOne({
        where: { id },
        relations: ['owner', 'images'] // <--- WAJIB ADA agar gear.owner tidak undefined
    });

    if (!gear) {
      throw new NotFoundException(`Gear with ID "${id}" not found`);
    }
    return gear;
  }

  async update(id: string, updateGearDto: UpdateGearDto, user: User): Promise<Gear> {
    // 1. Cari gear (sekarang 'owner' sudah termuat)
    const gear = await this.findOne(id);

    // 2. Cek kepemilikan (Gunakan ?. untuk keamanan ekstra)
    if (gear.owner?.id !== user.id) {
      throw new ForbiddenException('You do not own this gear');
    }

    const { images, ...gearDataToUpdate } = updateGearDto;

    // 3. Update data basic
    Object.assign(gear, gearDataToUpdate);

    // 4. Handle Images secara Manual (Transaction)
    if (images) {
        await this.dataSource.transaction(async (manager) => {
            // A. Hapus SEMUA gambar lama
            await manager.delete(GearImage, { gear: { id: gear.id } });

            // B. Siapkan object gambar baru
            const newImages = images.map((url) => {
                const img = new GearImage();
                img.url = url;
                return img;
            });

            // C. Pasang ke gear
            gear.images = newImages;
            
            // D. Simpan Gear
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

    // Cek kepemilikan
    // Bisa pakai ownerId (kolom) atau owner.id (relasi) karena findOne sudah memuatnya
    if (gear.owner?.id !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    await this.gearRepository.remove(gear);
  }
}