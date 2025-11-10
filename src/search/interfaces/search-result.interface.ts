// src/search/interfaces/search-result.interface.ts

export interface GearResult {
    id: string;
    name: string;
    description: string;
    category: string;
    rentalPricePerDay: number;
    stock: number;
    images: { url: string }[];
    owner: {
        id: string;
        storeName?: string | null;     // TAMBAH | null
        logo?: string | null;          // TAMBAH | null
        address?: string | null;       // TAMBAH | null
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
    images: { url: string }[];
    guide: {
        id: string;
        fullName: string;
        profilePicture?: string | null; // TAMBAH | null
        bio?: string | null;            // TAMBAH | null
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