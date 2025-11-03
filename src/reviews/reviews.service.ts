import { Injectable } from '@nestjs/common'; // Hapus exception yang tidak perlu
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'; // Hapus DataSource jika tidak dipakai
import { Review } from './entities/review.entity';
// Hapus import CreateReviewDto, User, BookingItem, BookingStatus

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    // Hapus dataSource dan BookingItemRepository
  ) {}

  // =================== METHOD CREATE DIHAPUS ===================
  // async create(...) { ... }
  // =========================================================

  // Menampilkan semua review untuk sebuah Gear (Publik) - Tetap Ada
  async findAllByGear(gearId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { gearId },
      relations: ['reviewer'],
      order: { createdAt: 'DESC' },
    });
  }

  // Menampilkan semua review untuk sebuah Service (Publik) - Tetap Ada
  async findAllByService(serviceId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { serviceId },
      relations: ['reviewer'],
      order: { createdAt: 'DESC' },
    });
  }
}