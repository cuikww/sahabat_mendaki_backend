-- ============================================
-- UPDATE VARIANTS FOR EXISTING GEAR & SERVICES
-- ============================================

-- 1. Trekking Pole - Add length/height variants
UPDATE gear 
SET variants = '[
  {
    "name": "Panjang",
    "options": ["110cm", "120cm", "130cm", "Adjustable"]
  }
]'::jsonb
WHERE id = '0bbc4523-87ff-462c-aec7-8417aa706858';

-- 2. Tent - Add capacity variants
UPDATE gear 
SET variants = '[
  {
    "name": "Kapasitas",
    "options": ["2 Orang", "3 Orang", "4 Orang"]
  },
  {
    "name": "Warna",
    "options": ["Hijau", "Biru", "Orange"]
  }
]'::jsonb
WHERE id = '5d3837f7-96a8-4132-8735-51817ecfd646';

-- 3. Sleeping Bag - Add temperature rating and size
UPDATE gear 
SET variants = '[
  {
    "name": "Suhu Rating",
    "options": ["0°C", "-5°C", "-10°C"]
  },
  {
    "name": "Ukuran",
    "options": ["Regular", "Long"]
  }
]'::jsonb
WHERE id = '7867050e-dcba-455c-9380-4298315b00d5';

-- 4. Backpack - Add size variants
UPDATE gear 
SET variants = '[
  {
    "name": "Ukuran Torso",
    "options": ["S (40-45cm)", "M (45-50cm)", "L (50-55cm)"]
  },
  {
    "name": "Warna",
    "options": ["Hitam", "Abu-abu", "Hijau Army"]
  }
]'::jsonb
WHERE id = 'b56b0eec-934f-4d18-8bed-8b343f0db700';

-- ============================================
-- UPDATE VARIANTS FOR SERVICES
-- ============================================

-- 1. Lia Sari - Sunrise Hike (1 Day)
UPDATE services 
SET variants = '[
  {
    "name": "Waktu Mulai",
    "options": ["03:00 WIB", "04:00 WIB"]
  },
  {
    "name": "Layanan Tambahan",
    "options": ["Include Sarapan", "Tanpa Sarapan"]
  }
]'::jsonb
WHERE id = '0be8eaca-8b31-4b1d-8cb8-61ad7c38cf4e';

-- 2. Lia Sari - Family Trek 2D/1N
UPDATE services 
SET variants = '[
  {
    "name": "Paket",
    "options": ["Basic", "Comfort"]
  },
  {
    "name": "Akomodasi",
    "options": ["Camping", "Homestay"]
  }
]'::jsonb
WHERE id = '36777d78-3498-4f32-9a9d-471688f87c1d';

-- 3. Agus Pratama - Trekking Advanced 3D/2N
UPDATE services 
SET variants = '[
  {
    "name": "Jalur",
    "options": ["Sembalun", "Senaru", "Timbanuh"]
  },
  {
    "name": "Layanan",
    "options": ["Include Makan", "Include Makan + Porter"]
  }
]'::jsonb
WHERE id = 'a975eed8-9ffd-4682-8622-c4121d22e47a';

-- 4. Agus Pratama - Trekking Basic 2D/1N
UPDATE services 
SET variants = '[
  {
    "name": "Paket",
    "options": ["Basic", "Standard", "Premium"]
  },
  {
    "name": "Makanan",
    "options": ["Include Makan", "Tanpa Makan"]
  }
]'::jsonb
WHERE id = 'c3063cdf-6d94-485e-a774-2317e59db7fa';

-- 5. Ryan Wijaya - Photography Trek 3D/2N
UPDATE services 
SET variants = '[
  {
    "name": "Fokus Fotografi",
    "options": ["Landscape", "Sunrise/Sunset", "Milky Way"]
  },
  {
    "name": "Peralatan",
    "options": ["Bawa Sendiri", "Include Tripod"]
  }
]'::jsonb
WHERE id = 'db56c938-944c-4898-95b6-230040da96c4';

-- 6. Ryan Wijaya - Summit Express 2D/1N
UPDATE services 
SET variants = '[
  {
    "name": "Kecepatan",
    "options": ["Express", "Super Express"]
  },
  {
    "name": "Layanan",
    "options": ["Guide Only", "Guide + Porter"]
  }
]'::jsonb
WHERE id = 'dea02834-777f-4e00-bcb2-91026de15385';

-- ============================================
-- VERIFY UPDATES
-- ============================================

-- Check updated gear
SELECT 
    id, 
    name, 
    category,
    variants
FROM gear
ORDER BY name;

-- Check updated services
SELECT 
    id, 
    title, 
    duration,
    variants
FROM services
ORDER BY title;
