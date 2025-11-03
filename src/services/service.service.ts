// src/services/service.service.ts

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './entities/service.entity';
import { User } from '../users/entities/user.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceImage } from './entities/service-image.entity';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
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

  async findAll(): Promise<Service[]> {
    return this.serviceRepository.find({ relations: ['guide'] });
  }

  async findAllByGuide(guide: User): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { guide: { id: guide.id } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['guide'],
    });
    if (!service) {
      throw new NotFoundException(`Service with ID "${id}" not found`);
    }
    return service;
  }

  async update(
    id: string,
    updateServiceDto: UpdateServiceDto,
    user: User,
  ): Promise<Service> {
    const service = await this.findOne(id);

    if (service.guide.id !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    const { images, ...serviceDataToUpdate } = updateServiceDto;
    Object.assign(service, serviceDataToUpdate);

    if (images) {
      const newImages = images.map(url => {
        const newImage = new ServiceImage();
        newImage.url = url;
        return newImage;
      });
      service.images = newImages;
    }
    
    return this.serviceRepository.save(service);
  }

  async remove(id: string, user: User): Promise<void> {
    const service = await this.findOne(id);
    if (service.guide.id !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    await this.serviceRepository.remove(service);
  }
}