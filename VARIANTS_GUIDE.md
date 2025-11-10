# Variants System Guide

## Overview

Sistem variants memungkinkan Gear dan Service memiliki opsi yang bisa dipilih customer saat booking.

### Use Cases:
- **Gear**: Sepatu dengan berbagai ukuran (40, 41, 42, dll), Tenda dengan berbagai kapasitas (2, 4, 6 orang)
- **Service**: Paket guide dengan opsi (Basic, Premium), Layanan tambahan (Include Makan, Tanpa Makan)

## Data Structure

### Variant Definition (Gear/Service Entity)
```typescript
variants: [
  {
    name: "Size",           // Nama variant
    options: ["40", "41", "42", "43", "44"]  // Opsi yang tersedia
  },
  {
    name: "Color",
    options: ["Red", "Blue", "Black"]
  }
]
```

### Selected Variant (Booking)
```typescript
selectedVariants: [
  {
    variantName: "Size",
    selectedOption: "42"
  },
  {
    variantName: "Color",
    selectedOption: "Blue"
  }
]
```

## API Examples

### 1. Create Gear with Variants

```http
POST /gear
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Sepatu Gunung",
  "description": "Sepatu gunung waterproof",
  "category": "Pakaian",
  "brand": "Eiger",
  "rentalPricePerDay": 40000,
  "stock": 10,
  "variants": [
    {
      "name": "Size",
      "options": ["40", "41", "42", "43", "44"]
    }
  ]
}
```

### 2. Create Service with Variants

```http
POST /services
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Paket Rinjani 3D2N",
  "description": "Paket pendakian Rinjani 3 hari 2 malam",
  "location": "Gunung Rinjani, Lombok",
  "price": 2500000,
  "duration": 3,
  "maxGroupSize": 8,
  "variants": [
    {
      "name": "Paket",
      "options": ["Basic", "Premium"]
    },
    {
      "name": "Layanan Tambahan",
      "options": ["Include Makan", "Tanpa Makan", "Include Akomodasi"]
    }
  ]
}
```

## Booking with Variants

### Case 1: Booking Service (1 paket dengan variants)

```http
POST /bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "itemType": "service",
  "itemId": "service-uuid-here",
  "startDate": "2025-12-01",
  "endDate": "2025-12-03",
  "quantity": 1,
  "numberOfPeople": 5,
  "selectedVariants": [
    {
      "variantName": "Paket",
      "selectedOption": "Premium"
    },
    {
      "variantName": "Layanan Tambahan",
      "selectedOption": "Include Makan"
    }
  ],
  "notes": "Booking untuk grup 5 orang"
}
```

**Response:**
```json
{
  "booking": {
    "id": "booking-uuid",
    "itemType": "service",
    "totalAmount": 2500000,
    "status": "PENDING",
    "bookingDetails": {
      "itemName": "Paket Rinjani 3D2N",
      "durationDays": 3,
      "packagePrice": 2500000,
      "packageDuration": 3,
      "maxGroupSize": 8,
      "numberOfPeople": 5,
      "priceBreakdown": "Package price: Rp 2.500.000 for up to 8 people",
      "selectedVariants": [
        {
          "variantName": "Paket",
          "selectedOption": "Premium"
        },
        {
          "variantName": "Layanan Tambahan",
          "selectedOption": "Include Makan"
        }
      ]
    }
  },
  "payment": {
    "id": "payment-uuid",
    "amount": 2500000,
    "paymentUrl": "https://app.sandbox.midtrans.com/..."
  }
}
```

### Case 2: Booking Gear - Single Item dengan Variants

```http
POST /bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "itemType": "gear",
  "itemId": "gear-uuid-here",
  "startDate": "2025-12-01",
  "endDate": "2025-12-03",
  "quantity": 1,
  "items": [
    {
      "selectedVariants": [
        {
          "variantName": "Size",
          "selectedOption": "42"
        }
      ]
    }
  ],
  "notes": "Sewa sepatu size 42"
}
```

### Case 3: Booking Gear - Multiple Items dengan Variants Berbeda

**Contoh: Sewa 3 sepatu dengan ukuran berbeda**

```http
POST /bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "itemType": "gear",
  "itemId": "sepatu-uuid-here",
  "startDate": "2025-12-01",
  "endDate": "2025-12-03",
  "quantity": 3,
  "items": [
    {
      "selectedVariants": [
        {
          "variantName": "Size",
          "selectedOption": "40"
        }
      ]
    },
    {
      "selectedVariants": [
        {
          "variantName": "Size",
          "selectedOption": "42"
        }
      ]
    },
    {
      "selectedVariants": [
        {
          "variantName": "Size",
          "selectedOption": "43"
        }
      ]
    }
  ],
  "notes": "Sewa 3 sepatu: size 40, 42, dan 43"
}
```

**Response:**
```json
{
  "booking": {
    "id": "booking-uuid",
    "itemType": "gear",
    "quantity": 3,
    "totalAmount": 240000,
    "status": "PENDING",
    "bookingDetails": {
      "itemName": "Sepatu Gunung",
      "durationDays": 2,
      "pricePerDay": 40000,
      "quantity": 3,
      "priceBreakdown": "Rp 40.000/day × 2 days × 3 items = Rp 240.000",
      "items": [
        {
          "itemNumber": 1,
          "selectedVariants": [
            {
              "variantName": "Size",
              "selectedOption": "40"
            }
          ]
        },
        {
          "itemNumber": 2,
          "selectedVariants": [
            {
              "variantName": "Size",
              "selectedOption": "42"
            }
          ]
        },
        {
          "itemNumber": 3,
          "selectedVariants": [
            {
              "variantName": "Size",
              "selectedOption": "43"
            }
          ]
        }
      ]
    }
  },
  "payment": {
    "id": "payment-uuid",
    "amount": 240000,
    "paymentUrl": "https://app.sandbox.midtrans.com/..."
  }
}
```

## Validation Rules

### 1. Variant Name Must Exist
```
❌ Error: Variant "Color" not found. Available variants: Size
```

### 2. Option Must Be Available
```
❌ Error: Option "45" not available for variant "Size". Available options: 40, 41, 42, 43, 44
```

### 3. Items Array Length Must Match Quantity
```
❌ Error: Items array length (2) must match quantity (3)
```

### 4. Service Cannot Have Items Array
```
❌ Error: Service bookings use selectedVariants, not items array
```

## Price Calculation

### Service (Paket Fix)
```
Total = Package Price (fixed)
Example: Rp 2.500.000 (tidak peduli berapa hari atau berapa orang, selama <= maxGroupSize)
```

### Gear (Per Day × Duration × Quantity)
```
Total = Price Per Day × Duration Days × Quantity
Example: Rp 40.000/day × 2 days × 3 items = Rp 240.000
```

## Frontend Implementation Tips

### 1. Display Variants
```typescript
// Tampilkan dropdown untuk setiap variant
gear.variants.forEach(variant => {
  renderDropdown(variant.name, variant.options);
});
```

### 2. Multiple Items Selection
```typescript
// Untuk quantity > 1, tampilkan form untuk setiap item
for (let i = 0; i < quantity; i++) {
  renderItemForm(i + 1, gear.variants);
}
```

### 3. Validation Before Submit
```typescript
// Pastikan semua item memiliki variants yang dipilih
if (items.length !== quantity) {
  alert('Please select variants for all items');
  return;
}
```

## Database Migration

Untuk menambahkan kolom variants ke database yang sudah ada:

```sql
-- Add variants column to gear table
ALTER TABLE gear 
ADD COLUMN variants jsonb;

-- Add variants column to services table
ALTER TABLE services 
ADD COLUMN variants jsonb;

-- Update existing data (optional)
UPDATE gear SET variants = '[]'::jsonb WHERE variants IS NULL;
UPDATE services SET variants = '[]'::jsonb WHERE variants IS NULL;
```

## Notes

1. **Variants bersifat optional** - Gear/Service bisa tidak memiliki variants
2. **Service hanya 1 set variants** - Karena quantity selalu 1 (paket)
3. **Gear bisa multiple items** - Setiap item bisa punya variants berbeda
4. **Validation otomatis** - Backend akan validasi variant name dan options
5. **Stored in bookingDetails** - Selected variants disimpan untuk referensi

---

**Happy Coding! 🚀**
