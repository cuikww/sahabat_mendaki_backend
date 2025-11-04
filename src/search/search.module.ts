// src/search/search.module.ts
import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gear } from '../gear/entities/gear.entity';
import { Service } from '../services/entities/service.entity';
import { Review } from '../reviews/entities/review.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Gear, Service, Review])],
    controllers: [SearchController],
    providers: [SearchService],
})
export class SearchModule { }