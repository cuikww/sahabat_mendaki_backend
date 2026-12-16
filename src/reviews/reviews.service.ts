import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  findAllByGear(gearId: string) {
    return this.list({ gearId });
  }

  findAllByService(serviceId: string) {
    return this.list({ serviceId });
  }

  // Public endpoint: expose only the reviewer's name.
  private async list(where: FindOptionsWhere<Review>) {
    const rows = await this.reviewRepository.find({
      where,
      relations: ['reviewer'],
      order: { createdAt: 'DESC' },
    });
    return rows.map(({ reviewer, reviewerId, ...r }) => ({
      ...r,
      reviewer: { fullName: reviewer?.fullName ?? 'Pendaki' },
    }));
  }
}
