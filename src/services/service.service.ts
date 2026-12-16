import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm'; // Tambahkan DataSource
import { Service } from './entities/service.entity';
import { User } from '../users/entities/user.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceImage } from './entities/service-image.entity';
import { publicUser } from '../common/public-user';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private dataSource: DataSource, // Inject DataSource
  ) {}

  async create(createServiceDto: CreateServiceDto, guide: User): Promise<Service> {
    const { images, ...serviceData } = createServiceDto;
    const newService = this.serviceRepository.create({ ...serviceData, guide });

    if (images && images.length > 0) {
      newService.images = images.map((url) => {
        const newImage = new ServiceImage();
        newImage.url = url;
        return newImage;
      });
    }

    return this.serviceRepository.save(newService);
  }

  async findAll() {
    const rows = await this.serviceRepository.find({ relations: ['guide', 'guide.profile', 'images'] });
    return rows.map((s) => ({ ...s, guide: publicUser(s.guide) }));
  }

  // Public detail: guide without contact/bank details.
  async findPublic(id: string) {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['guide', 'guide.profile', 'images'],
    });
    if (!service) throw new NotFoundException(`Service with ID "${id}" not found`);
    return { ...service, guide: publicUser(service.guide) };
  }

  async findAllByGuide(guide: User): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { guide: { id: guide.id } },
      relations: ['images'], // Load images
      order: { createdAt: 'DESC' },
    });
  }

  // --- PERBAIKAN 1: Load Relasi Guide & Images ---
  async findOne(id: string): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['guide', 'images'], // Wajib load guide & images
    });
    if (!service) {
      throw new NotFoundException(`Service with ID "${id}" not found`);
    }
    return service;
  }

  // --- PERBAIKAN 2: Update dengan Transaksi Manual ---
  async update(
    id: string,
    updateServiceDto: UpdateServiceDto,
    user: User,
  ): Promise<Service> {
    // 1. Cari service (guide & images sudah termuat)
    const service = await this.findOne(id);

    // 2. Cek kepemilikan (Gunakan ?. untuk keamanan)
    if (service.guide?.id !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    const { images, ...serviceDataToUpdate } = updateServiceDto;
    
    // 3. Update data basic
    Object.assign(service, serviceDataToUpdate);

    // 4. Handle Images secara Manual (Transaction)
    if (images) {
      await this.dataSource.transaction(async (manager) => {
        // A. Hapus SEMUA gambar lama
        await manager.delete(ServiceImage, { service: { id: service.id } });

        // B. Siapkan object gambar baru
        const newImages = images.map((url) => {
          const img = new ServiceImage();
          img.url = url;
          return img;
        });

        // C. Pasang ke service
        service.images = newImages;

        // D. Simpan Service
        await manager.save(service);
      });
    } else {
        // Jika tidak ada perubahan gambar, simpan biasa
        await this.serviceRepository.save(service);
    }
    
    return this.findOne(id);
  }

  async remove(id: string, user: User): Promise<void> {
    const service = await this.findOne(id);
    
    // Cek kepemilikan
    if (service.guide?.id !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    await this.serviceRepository.remove(service);
  }
}