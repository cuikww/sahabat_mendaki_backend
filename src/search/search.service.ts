// src/search/search.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Gear } from '../gear/entities/gear.entity';
import { Service } from '../services/entities/service.entity';
import { Review } from '../reviews/entities/review.entity';
import { SearchDto } from './dto/search.dto';
import { SearchResponse, GearResult, ServiceResult } from './interfaces/search-result.interface';

interface GearRawResult {
    gear_id: string;
    gear_name: string;
    gear_description: string;
    gear_category: string;
    gear_rentalPricePerDay: number;
    gear_stock: number;
    images_urls: string[]; // array!
    owner_id: string;
    profile_storeName: string | null;
    profile_logo: string | null;
    profile_address: string | null;
    avgRating: string;
    reviewCount: string;
}

interface ServiceRawResult {
    service_id: string;
    service_title: string;
    service_description: string;
    service_location: string;
    service_pricePerDay: number;
    service_maxGroupSize: number;
    images_url: string | null;
    guide_id: string;
    guide_fullName: string;
    guide_profilePicture: string | null;
    profile_bio: string | null;
    avgRating: string;
    reviewCount: string;
}

@Injectable()
export class SearchService {
    constructor(
        @InjectRepository(Gear)
        private gearRepo: Repository<Gear>,
        @InjectRepository(Service)
        private serviceRepo: Repository<Service>,
        @InjectRepository(Review)
        private reviewRepo: Repository<Review>,
    ) { }

    async search(searchDto: SearchDto): Promise<SearchResponse> {
        const {
            query,
            type,
            category,
            location,
            minPrice,
            maxPrice,
            sort,
            page = 1,
            limit = 10,
        } = searchDto;

        const skip = (page - 1) * limit;

        // Di dalam search()
        // DI GEAR QUERY
        let gearQuery = this.gearRepo
            .createQueryBuilder('gear')
            .leftJoin('gear.images', 'images')
            .leftJoin('gear.owner', 'owner')
            .leftJoin('owner.profile', 'profile')
            .leftJoin('gear.reviews', 'reviews')
            .select([
                'gear.id AS gear_id',
                'gear.name AS gear_name',
                'gear.description AS gear_description',
                'gear.category AS gear_category',
                'gear.rentalPricePerDay AS gear_rentalPricePerDay',
                'gear.stock AS gear_stock',
                'owner.id AS owner_id',
                'profile.storeName AS profile_storeName',
                'owner.profilePicture AS profile_logo',
                'profile.storeAddress AS profile_address',
            ])
            .addSelect('ARRAY_AGG(images.url) FILTER (WHERE images.url IS NOT NULL)', 'images_urls')
            .addSelect('COALESCE(AVG(reviews.rating), 0)', 'avgRating')
            .addSelect('COUNT(reviews.id)', 'reviewCount')
            .groupBy('gear.id, owner.id, profile.id'); // HANYA INI

        // DI SERVICE QUERY
        let serviceQuery = this.serviceRepo
            .createQueryBuilder('service')
            .leftJoin('service.images', 'images')
            .leftJoin('service.guide', 'guide')
            .leftJoin('guide.profile', 'profile')
            .leftJoin('service.reviews', 'reviews')
            .select([
                'service.id AS service_id',
                'service.title AS service_title',
                'service.description AS service_description',
                'service.location AS service_location',
                'service.pricePerDay AS service_pricePerDay',
                'service.maxGroupSize AS service_maxGroupSize',
                'guide.id AS guide_id',
                'guide.fullName AS guide_fullName',
                'guide.profilePicture AS guide_profilePicture',
                'profile.bio AS profile_bio',
            ])
            .addSelect('ARRAY_AGG(images.url) FILTER (WHERE images.url IS NOT NULL)', 'images_urls')
            .addSelect('COALESCE(AVG(reviews.rating), 0)', 'avgRating')
            .addSelect('COUNT(reviews.id)', 'reviewCount')
            .groupBy('service.id, guide.id, profile.id');

        if (query) {
            const likeQuery = `%${query}%`;
            gearQuery = gearQuery.andWhere('gear.name ILIKE :query OR gear.description ILIKE :query', { query: likeQuery });
            serviceQuery = serviceQuery.andWhere('service.title ILIKE :query OR service.description ILIKE :query', { query: likeQuery });
        }

        if (category) {
            gearQuery = gearQuery.andWhere('gear.category = :category', { category });
        }

        // Di filter location
        if (location) {
            const likeLoc = `%${location}%`;
            serviceQuery = serviceQuery.andWhere('service.location ILIKE :location', { location: likeLoc });
            gearQuery = gearQuery.andWhere('profile.storeAddress ILIKE :location', { location: likeLoc });
        }

        if (minPrice !== undefined) {
            gearQuery = gearQuery.andWhere('gear.rentalPricePerDay >= :minPrice', { minPrice });
            serviceQuery = serviceQuery.andWhere('service.pricePerDay >= :minPrice', { minPrice });
        }

        if (maxPrice !== undefined) {
            gearQuery = gearQuery.andWhere('gear.rentalPricePerDay <= :maxPrice', { maxPrice });
            serviceQuery = serviceQuery.andWhere('service.pricePerDay <= :maxPrice', { maxPrice });
        }

        switch (sort) {
            case 'price_asc':
                gearQuery = gearQuery.orderBy('gear.rentalPricePerDay', 'ASC');
                serviceQuery = serviceQuery.orderBy('service.pricePerDay', 'ASC');
                break;
            case 'price_desc':
                gearQuery = gearQuery.orderBy('gear.rentalPricePerDay', 'DESC');
                serviceQuery = serviceQuery.orderBy('service.pricePerDay', 'DESC');
                break;
            case 'rating_desc':
                gearQuery = gearQuery.addOrderBy('avgRating', 'DESC');
                serviceQuery = serviceQuery.addOrderBy('avgRating', 'DESC');
                break;
            case 'newest':
                gearQuery = gearQuery.orderBy('gear.createdAt', 'DESC');
                serviceQuery = serviceQuery.orderBy('service.createdAt', 'DESC');
                break;
            default:
                gearQuery = gearQuery.orderBy('gear.createdAt', 'DESC');
                serviceQuery = serviceQuery.orderBy('service.createdAt', 'DESC');
        }

        let gearResults: GearResult[] = [];
        let serviceResults: ServiceResult[] = [];
        let total = 0;

        if (!type || type === 'gear') {
            const [raw, count] = await Promise.all([
                gearQuery.offset(skip).limit(limit).getRawMany<GearRawResult>(),
                gearQuery.getCount(),
            ]);
            gearResults = raw.map(row => this.mapGearResult(row));
            if (!type) total += count;
        }

        if (!type || type === 'service') {
            const [raw, count] = await Promise.all([
                serviceQuery.offset(skip).limit(limit).getRawMany<ServiceRawResult>(),
                serviceQuery.getCount(),
            ]);
            serviceResults = raw.map(row => this.mapServiceResult(row));
            if (!type) total += count;
        }

        let combined: (GearResult | ServiceResult)[] = [];
        if (!type) {
            combined = [...gearResults, ...serviceResults]
                .sort((a, b) => {
                    if (sort === 'price_asc') {
                        const aPrice = 'rentalPricePerDay' in a ? a.rentalPricePerDay : a.pricePerDay;;
                        const bPrice = 'rentalPricePerDay' in b ? b.rentalPricePerDay : b.pricePerDay;
                        return aPrice - bPrice;
                    }
                    if (sort === 'price_desc') {
                        const aPrice = 'rentalPricePerDay' in a ? a.rentalPricePerDay : a.pricePerDay;;
                        const bPrice = 'rentalPricePerDay' in b ? b.rentalPricePerDay : b.pricePerDay;
                        return bPrice - aPrice;
                    }
                    if (sort === 'rating_desc') {
                        return (b.rating ?? 0) - (a.rating ?? 0);
                    }
                    return 0;
                })
                .slice(0, limit);
            total = gearResults.length + serviceResults.length;
        } else {
            combined = type === 'gear' ? gearResults : serviceResults;
        }

        return {
            data: combined,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    private mapGearResult(row: GearRawResult): GearResult {
        return {
            id: row.gear_id,
            name: row.gear_name,
            description: row.gear_description,
            category: row.gear_category,
            rentalPricePerDay: row.gear_rentalPricePerDay,
            stock: row.gear_stock,
            images: (row.images_urls || []).map(url => ({ url })),
            owner: {
                id: row.owner_id,
                storeName: row.profile_storeName,
                logo: row.profile_logo,
                address: row.profile_address,
            },
            rating: parseFloat(row.avgRating) || 0,
            reviewCount: parseInt(row.reviewCount) || 0,
        };
    }

    private mapServiceResult(row: ServiceRawResult): ServiceResult {
        return {
            id: row.service_id,
            title: row.service_title,
            description: row.service_description,
            location: row.service_location,
            pricePerDay: row.service_pricePerDay,
            maxGroupSize: row.service_maxGroupSize,
            images: row.images_url ? [{ url: row.images_url }] : [],
            guide: {
                id: row.guide_id,
                fullName: row.guide_fullName,
                profilePicture: row.guide_profilePicture,
                bio: row.profile_bio,
            },
            rating: parseFloat(row.avgRating) || 0,
            reviewCount: parseInt(row.reviewCount) || 0,
        };
    }
}