# SQL Migration Guide - Variants System

## 📋 Overview

Panduan untuk menjalankan SQL queries untuk menambahkan sistem variants ke database yang sudah ada.

## 🔄 Migration Steps

### Step 1: Update Existing Data dengan Variants

File: `update_variants.sql`

Query ini akan menambahkan variants ke gear dan service yang sudah ada di database.

**Jalankan di Supabase SQL Editor:**

1. Buka Supabase Dashboard
2. Pilih project Anda
3. Klik **SQL Editor** di sidebar
4. Klik **New Query**
5. Copy-paste isi file `update_variants.sql`
6. Klik **Run** atau tekan `Ctrl+Enter`

**Yang akan di-update:**

#### Gear:
- ✅ Trekking Pole → Variants: Panjang
- ✅ Tent → Variants: Kapasitas, Warna
- ✅ Sleeping Bag → Variants: Suhu Rating, Ukuran
- ✅ Backpack → Variants: Ukuran Torso, Warna

#### Services:
- ✅ Sunrise Hike → Variants: Waktu Mulai, Layanan Tambahan
- ✅ Family Trek → Variants: Paket, Akomodasi
- ✅ Trekking Advanced → Variants: Jalur, Layanan
- ✅ Trekking Basic → Variants: Paket, Makanan
- ✅ Photography Trek → Variants: Fokus Fotografi, Peralatan
- ✅ Summit Express → Variants: Kecepatan, Layanan

### Step 2: Insert Sample Data (Optional)

File: `insert_sample_data_with_variants.sql`

Query ini akan menambahkan contoh gear dan service baru dengan variants yang lebih lengkap.

**Data yang akan ditambahkan:**

#### New Gear:
1. Sepatu Gunung Waterproof (Size: 39-45, Warna)
2. Jaket Gunung Windproof (Ukuran: S-XXL, Warna)
3. Carrier Gunung (Kapasitas: 50-80L, Ukuran Torso)
4. Tenda Dome Double Layer (Kapasitas: 2-6 Orang, Warna)
5. Kompor Lapangan + Nesting (Jenis Bahan Bakar, Ukuran)

#### New Services:
1. Paket Rinjani Summit 3D2N (Jalur, Paket, Layanan Tambahan)
2. Paket Pergasingan Sunrise (Waktu Mulai, Layanan)
3. Paket Trekking Keluarga 2D1N (Akomodasi, Makanan, Aktivitas)
4. Photography Tour Rinjani 4D3N (Fokus, Peralatan, Workshop)

## 📊 Verify Data

Setelah menjalankan queries, verify dengan:

```sql
-- Check gear dengan variants
SELECT 
    name,
    category,
    "rentalPricePerDay",
    jsonb_pretty(variants) as variants
FROM gear
WHERE variants IS NOT NULL
ORDER BY name;

-- Check services dengan variants
SELECT 
    title,
    duration,
    price,
    jsonb_pretty(variants) as variants
FROM services
WHERE variants IS NOT NULL
ORDER BY title;

-- Count gear dengan variants
SELECT 
    COUNT(*) as total_gear_with_variants
FROM gear
WHERE variants IS NOT NULL;

-- Count services dengan variants
SELECT 
    COUNT(*) as total_services_with_variants
FROM services
WHERE variants IS NOT NULL;
```

## 🧪 Test Booking dengan Variants

### Test 1: Booking Gear dengan Single Variant

```sql
-- Cari gear dengan variants
SELECT id, name, variants 
FROM gear 
WHERE name LIKE '%Sepatu%' 
LIMIT 1;
```

Gunakan ID dari hasil query di atas untuk test booking di Postman.

### Test 2: Booking Service dengan Variants

```sql
-- Cari service dengan variants
SELECT id, title, variants 
FROM services 
WHERE title LIKE '%Rinjani%' 
LIMIT 1;
```

## 🔍 Query Examples

### Get Gear by Category dengan Variants

```sql
SELECT 
    id,
    name,
    category,
    "rentalPricePerDay",
    stock,
    variants
FROM gear
WHERE category = 'footwear'
  AND variants IS NOT NULL;
```

### Get Services by Duration dengan Variants

```sql
SELECT 
    id,
    title,
    location,
    price,
    duration,
    "maxGroupSize",
    variants
FROM services
WHERE duration = 3
  AND variants IS NOT NULL;
```

### Search Gear dengan Specific Variant Option

```sql
SELECT 
    id,
    name,
    variants
FROM gear
WHERE variants @> '[{"name": "Size"}]'::jsonb;
```

### Get All Available Variant Options for a Gear

```sql
SELECT 
    name,
    jsonb_array_elements(variants) as variant
FROM gear
WHERE id = 'your-gear-id-here';
```

## 🚨 Troubleshooting

### Error: column "variants" does not exist

Jalankan migration terlebih dahulu:

```sql
-- Add variants column to gear
ALTER TABLE gear 
ADD COLUMN variants jsonb;

-- Add variants column to services
ALTER TABLE services 
ADD COLUMN variants jsonb;
```

### Error: invalid input syntax for type json

Pastikan format JSON benar. Gunakan `::jsonb` untuk casting:

```sql
UPDATE gear 
SET variants = '[{"name": "Size", "options": ["40", "41"]}]'::jsonb
WHERE id = 'your-id';
```

### Rollback Changes

Jika ingin rollback:

```sql
-- Remove variants from all gear
UPDATE gear SET variants = NULL;

-- Remove variants from all services
UPDATE services SET variants = NULL;

-- Or drop column entirely
ALTER TABLE gear DROP COLUMN IF EXISTS variants;
ALTER TABLE services DROP COLUMN IF EXISTS variants;
```

## 📝 Notes

1. **Backup Database** sebelum menjalankan queries
2. **Test di Development** environment terlebih dahulu
3. **Verify Data** setelah setiap step
4. **Update Frontend** untuk support variants selection
5. **Test Booking Flow** dengan variants yang baru

## 🎯 Next Steps

Setelah migration selesai:

1. ✅ Test API endpoints dengan Postman
2. ✅ Update frontend untuk display variants
3. ✅ Test booking flow end-to-end
4. ✅ Monitor error logs
5. ✅ Update documentation jika perlu

---

**Happy Migrating! 🚀**
