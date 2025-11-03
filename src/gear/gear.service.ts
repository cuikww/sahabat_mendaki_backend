
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

    if (gear.ownerId !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    const { images, ...gearDataToUpdate } = updateGearDto;

    Object.assign(gear, gearDataToUpdate);

    if (images) {
      const newImages = images.map(url => {
        const newImage = new GearImage();
        newImage.url = url;
        return newImage;
      });
      gear.images = newImages;
    }
    
    return this.gearRepository.save(gear);
  }

  async remove(id: string, user: User): Promise<void> {
    const gear = await this.findOne(id);

    if (gear.ownerId !== user.id) {
      throw new ForbiddenException('You do not own this resource.');
    }

    await this.gearRepository.remove(gear);
  }
}