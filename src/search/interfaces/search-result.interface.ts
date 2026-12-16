// src/search/interfaces/search-result.interface.ts

export interface GearResult {
    id: string;
    name: string;
    description: string;
    category: string;
    rentalPricePerDay: number;
    stock: number;
    variants: { name: string; options: string[] }[];
    images: { url: string }[];
    owner: {
        id: string;
        storeName?: string | null;
        logo?: string | null;
        address?: string | null;
    };
    rating: number;
    reviewCount: number;
}

export interface ServiceResult {
    id: string;
    title: string;
    description: string;
    location: string;
    price: number; // Harga paket fix
    duration?: number; // Durasi paket dalam hari
    maxGroupSize: number;
    variants: { name: string; options: string[] }[];
    images: { url: string }[];
    guide: {
        id: string;
        fullName: string;
        profilePicture?: string | null;
        bio?: string | null;
        experience?: number | null;
        baseLocation?: string | null;
    };
    rating: number;
    reviewCount: number;
}

export interface SearchResponse {
    data: (GearResult | ServiceResult)[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}