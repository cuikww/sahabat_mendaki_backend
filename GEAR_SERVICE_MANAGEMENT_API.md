# Gear & Service Management API Documentation

## Overview

API untuk mengelola Gear (perlengkapan sewa) dan Service (paket guide/pemandu) oleh provider (Gear Owner dan Guide).

## Authentication

Semua endpoint management memerlukan authentication dengan role:
- **GEAR_OWNER** - Untuk manage gear
- **GUIDE** - Untuk manage services

```
Authorization: Bearer {jwt_token}
```

---

## 📦 GEAR MANAGEMENT

### 1. Create Gear

**Endpoint:** `POST /gear`  
**Auth:** Required (GEAR_OWNER)  
**Description:** Membuat gear baru untuk disewakan

**Request Body:**
```json
{
  "name": "Sepatu Gunung Waterproof",
  "description": "Sepatu gunung waterproof dengan sol anti-slip, cocok untuk medan berbatu",
  "category": "footwear",
  "brand": "Eiger",
  "rentalPricePerDay": 40000,
  "stock": 15,
  "variants": [
    {
      "name": "Size",
      "options": ["39", "40", "41", "42", "43", "44", "45"]
    },
    {
      "name": "Warna",
      "options": ["Hitam", "Coklat", "Abu-abu"]
    }
  ],
  "images": [
    "https://example.com/sepatu1.jpg",
    "https://example.com/sepatu2.jpg"
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid-gear-id",
  "name": "Sepatu Gunung Waterproof",
  "description": "Sepatu gunung waterproof dengan sol anti-slip",
  "category": "footwear",
  "brand": "Eiger",
  "rentalPricePerDay": 40000,
  "stock": 15,
  "ownerId": "uuid-owner-id",
  "variants": [
    {
      "name": "Size",
      "options": ["39", "40", "41", "42", "43", "44", "45"]
    },
    {
      "name": "Warna",
      "options": ["Hitam", "Coklat", "Abu-abu"]
    }
  ],
  "images": [
    {
      "id": "uuid-image-1",
      "url": "https://example.com/sepatu1.jpg",
      "gearId": "uuid-gear-id"
    }
  ],
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T10:00:00.000Z"
}
```

**Validation Rules:**
- `name`: Required, string
- `description`: Required, string
- `category`: Required, string
- `rentalPricePerDay`: Required, number >= 0
- `stock`: Optional, number >= 1, default: 1
- `variants`: Optional, array of variant objects
- `images`: Optional, array of URLs

**Categories:**
- `tent` - Tenda
- `backpack` - Tas/Carrier
- `sleeping_bag` - Sleeping bag
- `footwear` - Sepatu
- `clothing` - Pakaian
- `cooking` - Alat masak
- `pole` - Trekking pole
- `other` - Lainnya

---

### 2. Get All My Gear

**Endpoint:** `GET /gear/my-gear`  
**Auth:** Required (GEAR_OWNER)  
**Description:** Mendapatkan semua gear milik owner yang sedang login

**Response:** `200 OK`
```json
[
  {
    "id": "uuid-gear-id",
    "name": "Sepatu Gunung Waterproof",
    "description": "Sepatu gunung waterproof",
    "category": "footwear",
    "brand": "Eiger",
    "rentalPricePerDay": 40000,
    "stock": 15,
    "variants": [...],
    "images": [...],
    "createdAt": "2025-11-10T10:00:00.000Z",
    "updatedAt": "2025-11-10T10:00:00.000Z"
  }
]
```

---

### 3. Get Gear by ID

**Endpoint:** `GET /gear/:id`  
**Auth:** Not required (Public)  
**Description:** Mendapatkan detail gear berdasarkan ID

**Response:** `200 OK`
```json
{
  "id": "uuid-gear-id",
  "name": "Sepatu Gunung Waterproof",
  "description": "Sepatu gunung waterproof dengan sol anti-slip",
  "category": "footwear",
  "brand": "Eiger",
  "rentalPricePerDay": 40000,
  "stock": 15,
  "ownerId": "uuid-owner-id",
  "variants": [
    {
      "name": "Size",
      "options": ["39", "40", "41", "42", "43", "44", "45"]
    }
  ],
  "owner": {
    "id": "uuid-owner-id",
    "fullName": "Dedi Gear Owner",
    "email": "dedi@example.com",
    "profile": {
      "storeName": "Dedi Outdoor Gear",
      "storeAddress": "Jl. Rinjani No. 10, Lombok"
    }
  },
  "images": [...],
  "reviews": [
    {
      "id": "uuid-review-id",
      "rating": 5,
      "comment": "Sepatu bagus dan nyaman",
      "userId": "uuid-user-id",
      "user": {
        "fullName": "Budi Customer"
      },
      "createdAt": "2025-11-09T10:00:00.000Z"
    }
  ],
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T10:00:00.000Z"
}
```

---

### 4. Update Gear

**Endpoint:** `PATCH /gear/:id`  
**Auth:** Required (GEAR_OWNER, must be owner)  
**Description:** Update gear milik sendiri

**Request Body:** (Semua field optional)
```json
{
  "name": "Sepatu Gunung Waterproof Premium",
  "description": "Updated description",
  "rentalPricePerDay": 45000,
  "stock": 20,
  "variants": [
    {
      "name": "Size",
      "options": ["39", "40", "41", "42", "43", "44", "45", "46"]
    }
  ]
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid-gear-id",
  "name": "Sepatu Gunung Waterproof Premium",
  "description": "Updated description",
  "rentalPricePerDay": 45000,
  "stock": 20,
  "variants": [...],
  "updatedAt": "2025-11-10T11:00:00.000Z"
}
```

---

### 5. Delete Gear

**Endpoint:** `DELETE /gear/:id`  
**Auth:** Required (GEAR_OWNER, must be owner)  
**Description:** Hapus gear milik sendiri

**Response:** `200 OK`
```json
{
  "message": "Gear deleted successfully"
}
```

**Note:** Gear yang sedang dibooking tidak bisa dihapus.

---

### 6. Upload Gear Images

**Endpoint:** `POST /gear/:id/images`  
**Auth:** Required (GEAR_OWNER, must be owner)  
**Description:** Upload gambar untuk gear

**Request Body:**
```json
{
  "images": [
    "https://example.com/new-image1.jpg",
    "https://example.com/new-image2.jpg"
  ]
}
```

**Response:** `201 Created`
```json
{
  "message": "Images uploaded successfully",
  "images": [
    {
      "id": "uuid-image-1",
      "url": "https://example.com/new-image1.jpg",
      "gearId": "uuid-gear-id"
    }
  ]
}
```

---

### 7. Delete Gear Image

**Endpoint:** `DELETE /gear/:gearId/images/:imageId`  
**Auth:** Required (GEAR_OWNER, must be owner)  
**Description:** Hapus gambar gear

**Response:** `200 OK`
```json
{
  "message": "Image deleted successfully"
}
```

---

## 🧭 SERVICE (GUIDE) MANAGEMENT

### 1. Create Service

**Endpoint:** `POST /services`  
**Auth:** Required (GUIDE)  
**Description:** Membuat paket guide/service baru

**Request Body:**
```json
{
  "title": "Paket Rinjani Summit 3D2N",
  "description": "Paket pendakian Rinjani 3 hari 2 malam menuju puncak, termasuk danau Segara Anak. Pengalaman tak terlupakan dengan pemanduan profesional.",
  "location": "Gunung Rinjani, Lombok",
  "price": 2500000,
  "duration": 3,
  "maxGroupSize": 8,
  "variants": [
    {
      "name": "Jalur",
      "options": ["Sembalun", "Senaru"]
    },
    {
      "name": "Paket",
      "options": ["Basic", "Standard", "Premium"]
    },
    {
      "name": "Layanan Tambahan",
      "options": ["Include Makan", "Include Makan + Porter", "Full Service"]
    }
  ],
  "images": [
    "https://example.com/rinjani1.jpg",
    "https://example.com/rinjani2.jpg"
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid-service-id",
  "title": "Paket Rinjani Summit 3D2N",
  "description": "Paket pendakian Rinjani 3 hari 2 malam...",
  "location": "Gunung Rinjani, Lombok",
  "price": 2500000,
  "duration": 3,
  "maxGroupSize": 8,
  "guideId": "uuid-guide-id",
  "variants": [...],
  "images": [...],
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T10:00:00.000Z"
}
```

**Validation Rules:**
- `title`: Required, string
- `description`: Required, string
- `location`: Required, string
- `price`: Required, number >= 0 (harga paket fix, bukan per hari)
- `duration`: Optional, number >= 1 (durasi paket dalam hari)
- `maxGroupSize`: Required, number >= 1
- `variants`: Optional, array of variant objects
- `images`: Optional, array of URLs

**Price Note:**
- `price` adalah harga paket TOTAL (bukan per hari, bukan per orang)
- Contoh: Paket 3D2N = Rp 2.500.000 untuk 1 grup (max 8 orang)

---

### 2. Get All My Services

**Endpoint:** `GET /services/my-services`  
**Auth:** Required (GUIDE)  
**Description:** Mendapatkan semua service milik guide yang sedang login

**Response:** `200 OK`
```json
[
  {
    "id": "uuid-service-id",
    "title": "Paket Rinjani Summit 3D2N",
    "description": "Paket pendakian Rinjani...",
    "location": "Gunung Rinjani, Lombok",
    "price": 2500000,
    "duration": 3,
    "maxGroupSize": 8,
    "variants": [...],
    "images": [...],
    "createdAt": "2025-11-10T10:00:00.000Z",
    "updatedAt": "2025-11-10T10:00:00.000Z"
  }
]
```

---

### 3. Get Service by ID

**Endpoint:** `GET /services/:id`  
**Auth:** Not required (Public)  
**Description:** Mendapatkan detail service berdasarkan ID

**Response:** `200 OK`
```json
{
  "id": "uuid-service-id",
  "title": "Paket Rinjani Summit 3D2N",
  "description": "Paket pendakian Rinjani 3 hari 2 malam menuju puncak",
  "location": "Gunung Rinjani, Lombok",
  "price": 2500000,
  "duration": 3,
  "maxGroupSize": 8,
  "guideId": "uuid-guide-id",
  "variants": [
    {
      "name": "Jalur",
      "options": ["Sembalun", "Senaru"]
    },
    {
      "name": "Paket",
      "options": ["Basic", "Standard", "Premium"]
    }
  ],
  "guide": {
    "id": "uuid-guide-id",
    "fullName": "Agus Pratama",
    "email": "agus@example.com",
    "profilePicture": "https://example.com/agus.jpg",
    "profile": {
      "bio": "Guide berpengalaman 10 tahun di Rinjani",
      "experience": "10 years",
      "certifications": ["Mountain Guide License", "First Aid"]
    }
  },
  "images": [...],
  "reviews": [
    {
      "id": "uuid-review-id",
      "rating": 5,
      "comment": "Guide sangat profesional dan ramah",
      "userId": "uuid-user-id",
      "user": {
        "fullName": "Budi Customer"
      },
      "createdAt": "2025-11-09T10:00:00.000Z"
    }
  ],
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T10:00:00.000Z"
}
```

---

### 4. Update Service

**Endpoint:** `PATCH /services/:id`  
**Auth:** Required (GUIDE, must be owner)  
**Description:** Update service milik sendiri

**Request Body:** (Semua field optional)
```json
{
  "title": "Paket Rinjani Summit 3D2N - Updated",
  "description": "Updated description",
  "price": 2800000,
  "maxGroupSize": 10,
  "variants": [
    {
      "name": "Jalur",
      "options": ["Sembalun", "Senaru", "Timbanuh"]
    }
  ]
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid-service-id",
  "title": "Paket Rinjani Summit 3D2N - Updated",
  "price": 2800000,
  "maxGroupSize": 10,
  "variants": [...],
  "updatedAt": "2025-11-10T11:00:00.000Z"
}
```

---

### 5. Delete Service

**Endpoint:** `DELETE /services/:id`  
**Auth:** Required (GUIDE, must be owner)  
**Description:** Hapus service milik sendiri

**Response:** `200 OK`
```json
{
  "message": "Service deleted successfully"
}
```

**Note:** Service yang sedang dibooking tidak bisa dihapus.

---

### 6. Upload Service Images

**Endpoint:** `POST /services/:id/images`  
**Auth:** Required (GUIDE, must be owner)  
**Description:** Upload gambar untuk service

**Request Body:**
```json
{
  "images": [
    "https://example.com/new-image1.jpg",
    "https://example.com/new-image2.jpg"
  ]
}
```

**Response:** `201 Created`
```json
{
  "message": "Images uploaded successfully",
  "images": [
    {
      "id": "uuid-image-1",
      "url": "https://example.com/new-image1.jpg",
      "serviceId": "uuid-service-id"
    }
  ]
}
```

---

### 7. Delete Service Image

**Endpoint:** `DELETE /services/:serviceId/images/:imageId`  
**Auth:** Required (GUIDE, must be owner)  
**Description:** Hapus gambar service

**Response:** `200 OK`
```json
{
  "message": "Image deleted successfully"
}
```

---

## 📊 STATISTICS & ANALYTICS

### Get Gear Statistics

**Endpoint:** `GET /gear/:id/statistics`  
**Auth:** Required (GEAR_OWNER, must be owner)  
**Description:** Mendapatkan statistik gear (bookings, revenue, etc.)

**Response:** `200 OK`
```json
{
  "gearId": "uuid-gear-id",
  "totalBookings": 25,
  "activeBookings": 3,
  "completedBookings": 20,
  "cancelledBookings": 2,
  "totalRevenue": 5000000,
  "averageRating": 4.6,
  "totalReviews": 15,
  "utilizationRate": 0.75
}
```

---

### Get Service Statistics

**Endpoint:** `GET /services/:id/statistics`  
**Auth:** Required (GUIDE, must be owner)  
**Description:** Mendapatkan statistik service

**Response:** `200 OK`
```json
{
  "serviceId": "uuid-service-id",
  "totalBookings": 15,
  "activeBookings": 2,
  "completedBookings": 12,
  "cancelledBookings": 1,
  "totalRevenue": 37500000,
  "averageRating": 4.9,
  "totalReviews": 10,
  "averageGroupSize": 6
}
```

---

## 🔍 FILTERING & SORTING

### Get Gear with Filters

**Endpoint:** `GET /gear`  
**Auth:** Not required (Public)  
**Query Parameters:**
- `category`: Filter by category
- `minPrice`: Minimum price per day
- `maxPrice`: Maximum price per day
- `available`: Only show available gear (stock > 0)
- `sort`: Sort by (price_asc, price_desc, newest, rating)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example:**
```
GET /gear?category=footwear&minPrice=30000&maxPrice=50000&sort=rating&page=1&limit=10
```

---

### Get Services with Filters

**Endpoint:** `GET /services`  
**Auth:** Not required (Public)  
**Query Parameters:**
- `location`: Filter by location
- `minPrice`: Minimum price
- `maxPrice`: Maximum price
- `duration`: Filter by duration (days)
- `minGroupSize`: Minimum group size
- `sort`: Sort by (price_asc, price_desc, newest, rating)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example:**
```
GET /services?location=Rinjani&duration=3&sort=rating&page=1&limit=10
```

---

## ❌ ERROR RESPONSES

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    "name should not be empty",
    "rentalPricePerDay must be a positive number"
  ]
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "You don't have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Gear not found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Cannot delete gear with active bookings"
}
```

---

## 💡 BEST PRACTICES

### 1. Variants
- Gunakan variants untuk opsi yang mempengaruhi pilihan customer
- Jangan terlalu banyak variants (max 3-4 per item)
- Options harus jelas dan mudah dipahami

### 2. Images
- Upload minimal 3 gambar per item
- Gunakan gambar berkualitas tinggi
- Tunjukkan produk dari berbagai angle

### 3. Descriptions
- Tulis deskripsi yang detail dan informatif
- Sebutkan fitur-fitur penting
- Jelaskan kondisi barang/paket

### 4. Pricing
- **Gear**: Set harga per hari yang kompetitif
- **Service**: Set harga paket total (bukan per hari/orang)
- Update harga secara berkala sesuai musim

### 5. Stock Management
- Update stock secara real-time
- Set stock buffer untuk maintenance
- Monitor booking patterns

---

## 🔗 Related Documentation

- [Variants System Guide](VARIANTS_GUIDE.md)
- [Booking API](PAYMENT_FLOW.md)
- [Search API](API_DOCUMENTATION.md)
- [SQL Migration Guide](SQL_MIGRATION_GUIDE.md)

---

**Last Updated:** November 10, 2025  
**Version:** 1.0.0
