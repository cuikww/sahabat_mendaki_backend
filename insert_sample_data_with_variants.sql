-- ============================================
-- INSERT SAMPLE GEAR WITH VARIANTS
-- ============================================

-- Sepatu Gunung dengan berbagai ukuran
INSERT INTO gear (
    id,
    name,
    description,
    category,
    brand,
    "rentalPricePerDay",
    stock,
    "ownerId",
    variants
) VALUES (
    gen_random_uuid(),
    'Sepatu Gunung Waterproof',
    'Sepatu gunung waterproof dengan sol anti-slip, cocok untuk medan berbatu dan licin',
    'footwear',
    'Eiger',
    40000,
    15,
    '2d10070f-108f-47ce-8b31-4cc78a6b4c13', -- Dedi Gear owner
    '[
        {
            "name": "Size",
            "options": ["39", "40", "41", "42", "43", "44", "45"]
        },
        {
            "name": "Warna",
            "options": ["Hitam", "Coklat", "Abu-abu"]
        }
    ]'::jsonb
);

-- Jaket Gunung dengan ukuran
INSERT INTO gear (
    id,
    name,
    description,
    category,
    brand,
    "rentalPricePerDay",
    stock,
    "ownerId",
    variants
) VALUES (
    gen_random_uuid(),
    'Jaket Gunung Windproof',
    'Jaket gunung windproof dan water resistant, dengan inner fleece untuk kehangatan ekstra',
    'clothing',
    'Consina',
    35000,
    12,
    '0ee76e9d-2bbb-46bd-8f7e-5090c5dfd4c4', -- Siti Outdoor owner
    '[
        {
            "name": "Ukuran",
            "options": ["S", "M", "L", "XL", "XXL"]
        },
        {
            "name": "Warna",
            "options": ["Merah", "Biru Navy", "Hitam", "Hijau Army"]
        }
    ]'::jsonb
);

-- Carrier/Tas Gunung dengan kapasitas
INSERT INTO gear (
    id,
    name,
    description,
    category,
    brand,
    "rentalPricePerDay",
    stock,
    "ownerId",
    variants
) VALUES (
    gen_random_uuid(),
    'Carrier Gunung',
    'Carrier gunung dengan rain cover, sistem ventilasi punggung, dan banyak kompartemen',
    'backpack',
    'Deuter',
    50000,
    8,
    '2d10070f-108f-47ce-8b31-4cc78a6b4c13', -- Dedi Gear owner
    '[
        {
            "name": "Kapasitas",
            "options": ["50L", "60L", "70L", "80L"]
        },
        {
            "name": "Ukuran Torso",
            "options": ["S (40-45cm)", "M (45-50cm)", "L (50-55cm)"]
        }
    ]'::jsonb
);

-- Tenda dengan kapasitas
INSERT INTO gear (
    id,
    name,
    description,
    category,
    brand,
    "rentalPricePerDay",
    stock,
    "ownerId",
    variants
) VALUES (
    gen_random_uuid(),
    'Tenda Dome Double Layer',
    'Tenda dome double layer dengan flysheet waterproof 3000mm, ventilasi baik',
    'tent',
    'Naturehike',
    60000,
    6,
    '0ee76e9d-2bbb-46bd-8f7e-5090c5dfd4c4', -- Siti Outdoor owner
    '[
        {
            "name": "Kapasitas",
            "options": ["2 Orang", "3 Orang", "4 Orang", "6 Orang"]
        },
        {
            "name": "Warna",
            "options": ["Hijau", "Orange", "Biru"]
        }
    ]'::jsonb
);

-- Kompor Lapangan dengan jenis bahan bakar
INSERT INTO gear (
    id,
    name,
    description,
    category,
    brand,
    "rentalPricePerDay",
    stock,
    "ownerId",
    variants
) VALUES (
    gen_random_uuid(),
    'Kompor Lapangan + Nesting',
    'Kompor lapangan portable dengan nesting set (panci, wajan, gelas)',
    'cooking',
    'Trangia',
    25000,
    10,
    '2d10070f-108f-47ce-8b31-4cc78a6b4c13', -- Dedi Gear owner
    '[
        {
            "name": "Jenis Bahan Bakar",
            "options": ["Gas Canister", "Spiritus", "Multi-fuel"]
        },
        {
            "name": "Ukuran Nesting",
            "options": ["2-3 Orang", "4-5 Orang"]
        }
    ]'::jsonb
);

-- ============================================
-- INSERT SAMPLE SERVICES WITH VARIANTS
-- ============================================

-- Paket Rinjani 3D2N dengan berbagai opsi
INSERT INTO services (
    id,
    title,
    description,
    location,
    price,
    duration,
    "maxGroupSize",
    "guideId",
    variants
) VALUES (
    gen_random_uuid(),
    'Paket Rinjani Summit 3D2N',
    'Paket pendakian Rinjani 3 hari 2 malam menuju puncak, termasuk danau Segara Anak',
    'Gunung Rinjani, Lombok',
    2500000,
    3,
    8,
    'bfce2d16-011c-4e5c-a9aa-b039d4ac2c96', -- Agus Pratama
    '[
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
            "options": ["Include Makan", "Include Makan + Porter", "Full Service + Porter"]
        }
    ]'::jsonb
);

-- Paket Pergasingan Sunrise
INSERT INTO services (
    id,
    title,
    description,
    location,
    price,
    duration,
    "maxGroupSize",
    "guideId",
    variants
) VALUES (
    gen_random_uuid(),
    'Paket Pergasingan Sunrise',
    'Pendakian bukit Pergasingan untuk melihat sunrise dengan view Rinjani',
    'Bukit Pergasingan, Sembalun',
    500000,
    1,
    10,
    '5fe66191-30cd-4683-b247-b57cc32447ef', -- Lia Sari
    '[
        {
            "name": "Waktu Mulai",
            "options": ["02:00 WIB", "03:00 WIB"]
        },
        {
            "name": "Layanan",
            "options": ["Guide Only", "Guide + Sarapan", "Guide + Sarapan + Foto"]
        }
    ]'::jsonb
);

-- Paket Trekking Keluarga
INSERT INTO services (
    id,
    title,
    description,
    location,
    price,
    duration,
    "maxGroupSize",
    "guideId",
    variants
) VALUES (
    gen_random_uuid(),
    'Paket Trekking Keluarga 2D1N',
    'Paket trekking ramah keluarga dengan jalur mudah dan pemandangan indah',
    'Sembalun, Lombok',
    1800000,
    2,
    12,
    '5fe66191-30cd-4683-b247-b57cc32447ef', -- Lia Sari
    '[
        {
            "name": "Akomodasi",
            "options": ["Camping", "Homestay", "Villa"]
        },
        {
            "name": "Makanan",
            "options": ["Include 3x Makan", "Include All Meals + Snack"]
        },
        {
            "name": "Aktivitas Tambahan",
            "options": ["Trekking Only", "Trekking + Wisata Desa", "Trekking + Wisata Desa + Strawberry Picking"]
        }
    ]'::jsonb
);

-- Paket Photography Tour
INSERT INTO services (
    id,
    title,
    description,
    location,
    price,
    duration,
    "maxGroupSize",
    "guideId",
    variants
) VALUES (
    gen_random_uuid(),
    'Photography Tour Rinjani 4D3N',
    'Tour fotografi khusus dengan spot-spot terbaik untuk landscape dan astrofotografi',
    'Gunung Rinjani, Lombok',
    3500000,
    4,
    6,
    '4140884e-0fd1-4c22-aeff-394d9984c82a', -- Ryan Wijaya
    '[
        {
            "name": "Fokus Fotografi",
            "options": ["Landscape", "Sunrise/Sunset", "Milky Way", "All-in-One"]
        },
        {
            "name": "Peralatan",
            "options": ["Bawa Sendiri", "Include Tripod", "Include Tripod + Filter"]
        },
        {
            "name": "Editing Workshop",
            "options": ["Tanpa Workshop", "Basic Editing", "Advanced Editing"]
        }
    ]'::jsonb
);

-- ============================================
-- VERIFY INSERTS
-- ============================================

-- Check all gear with variants
SELECT 
    name,
    category,
    "rentalPricePerDay",
    stock,
    jsonb_pretty(variants) as variants
FROM gear
WHERE variants IS NOT NULL
ORDER BY category, name;

-- Check all services with variants
SELECT 
    title,
    location,
    price,
    duration,
    "maxGroupSize",
    jsonb_pretty(variants) as variants
FROM services
WHERE variants IS NOT NULL
ORDER BY duration, title;
