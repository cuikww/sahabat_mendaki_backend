import {
  Controller,
  Get,
  // Hapus Post, Body, UseGuards, ParseUUIDPipe jika hanya GET
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
// Hapus import DTO, Guard, Decorator, UserRole, User

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // =================== ENDPOINT POST DIHAPUS ===================
  // @Post() ... create(...) { ... }
  // =========================================================

  // Endpoint publik untuk melihat review per Gear - Tetap Ada
  @Get('gear/:id')
  findAllByGear(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewsService.findAllByGear(id);
  }

  // Endpoint publik untuk melihat review per Service - Tetap Ada
  @Get('service/:id')
  findAllByService(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewsService.findAllByService(id);
  }
}