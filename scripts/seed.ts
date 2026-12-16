/*
 * Creates the schema and fills it with demo data.
 *
 *   npm run seed            # refuses if the database already has users
 *   npm run seed -- --reset # wipes app tables first
 *
 * Every demo account uses the password in DEMO_PASSWORD below.
 */
import 'reflect-metadata';
import { DataSource, EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../src/users/entities/user.entity';
import { Profile } from '../src/users/entities/profile.entity';
import { Gear } from '../src/gear/entities/gear.entity';
import { GearImage } from '../src/gear/entities/gear-image.entity';
import { Service } from '../src/services/entities/service.entity';
import { ServiceImage } from '../src/services/entities/service-image.entity';
import { Review } from '../src/reviews/entities/review.entity';
import { Booking, BookingStatus, BookingType } from '../src/bookings/entities/booking.entity';
import { Payment, PaymentStatus } from '../src/payments/entities/payment.entity';
import { UserRole } from '../src/common/enums/user-role.enum';
import { addDays, inclusiveDays } from '../src/bookings/booking-math';

const DEMO_PASSWORD = 'mendaki2026';
const BUCKET = process.env.STORAGE_BUCKET ?? 'sahabat-mendaki';
const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing env ${k}`);
  return v;
};

const ds = new DataSource({
  type: 'postgres',
  host: env('DB_HOST'),
  port: Number(process.env.DB_PORT ?? 5432),
  username: env('DB_USERNAME'),
  password: env('DB_PASSWORD'),
  database: env('DB_DATABASE'),
  ssl: { rejectUnauthorized: false },
  entities: [User, Profile, Gear, GearImage, Service, ServiceImage, Review, Booking, Payment],
  synchronize: true,
});

// ------------------------------------------------------------------ people

type P = Partial<Profile>;
const guides: { key: string; fullName: string; email: string; phone: string; profile: P }[] = [
  {
    key: 'lalu',
    fullName: 'Lalu Ahmad Zulkarnain',
    email: 'lalu.zulkarnain@demo.sahabatmendaki.id',
    phone: '+6281200001101',
    profile: {
      baseLocation: 'Sembalun',
      experience: 9,
      bio: 'Lahir dan besar di Sembalun Lawang. Mulai jadi porter umur 17, sekarang memimpin rombongan kecil lewat jalur Sembalun. Paling hafal titik air dan waktu terbaik summit attack supaya tidak antre di punggungan.',
      certifications: ['Pemandu Gunung Berlisensi TNGR', 'Pertolongan Pertama — PMI', 'SAR Dasar Basarnas'],
      bankName: 'BRI',
      bankAccountNumber: '001201000345507',
      bankAccountHolder: 'LALU AHMAD ZULKARNAIN',
    },
  },
  {
    key: 'baiq',
    fullName: 'Baiq Nurul Hidayati',
    email: 'baiq.nurul@demo.sahabatmendaki.id',
    phone: '+6281200001102',
    profile: {
      baseLocation: 'Senaru',
      experience: 6,
      bio: 'Guide perempuan dari Senaru. Fokus ke pendaki pemula dan rombongan keluarga: ritme jalan santai, banyak jeda, dan penjelasan soal hutan hujan di lereng utara Rinjani.',
      certifications: ['Pemandu Gunung Berlisensi TNGR', 'Wilderness First Aid'],
      bankName: 'BNI',
      bankAccountNumber: '0812346677',
      bankAccountHolder: 'BAIQ NURUL HIDAYATI',
    },
  },
  {
    key: 'made',
    fullName: 'I Made Sudarsana',
    email: 'made.sudarsana@demo.sahabatmendaki.id',
    phone: '+6281200001103',
    profile: {
      baseLocation: 'Torean',
      experience: 12,
      bio: 'Dua belas tahun di jalur Torean dan Sembalun. Spesialis trip lintas jalur yang turun ke Segara Anak dan pemandian air panas. Membawa tim porter sendiri dari Desa Loloan.',
      certifications: ['Pemandu Gunung Berlisensi TNGR', 'Pertolongan Pertama — PMI', 'Navigasi Darat Lanjut'],
      bankName: 'BCA',
      bankAccountNumber: '7710298345',
      bankAccountHolder: 'I MADE SUDARSANA',
    },
  },
  {
    key: 'rizal',
    fullName: 'Rizal Hamdani',
    email: 'rizal.hamdani@demo.sahabatmendaki.id',
    phone: '+6281200001104',
    profile: {
      baseLocation: 'Sembalun',
      experience: 4,
      bio: 'Pegang trip pendek di bukit-bukit sekitar Sembalun: Pergasingan, Nanggi, Selong. Cocok untuk yang baru mau coba mendaki atau sedang menunggu jadwal Rinjani.',
      certifications: ['Pemandu Wisata Alam — HPI NTB', 'Pertolongan Pertama — PMI'],
      bankName: 'BSI',
      bankAccountNumber: '7203381146',
      bankAccountHolder: 'RIZAL HAMDANI',
    },
  },
];

const owners: typeof guides = [
  {
    key: 'sembalun',
    fullName: 'Hj. Sapturiah',
    email: 'rinjani.outdoor@demo.sahabatmendaki.id',
    phone: '+6281200002201',
    profile: {
      storeName: 'Rinjani Outdoor Sembalun',
      storeAddress: 'Jl. Raya Sembalun Lawang, Sembalun, Lombok Timur',
      baseLocation: 'Sembalun',
      bankName: 'BRI',
      bankAccountNumber: '001201000678302',
      bankAccountHolder: 'SAPTURIAH',
    },
  },
  {
    key: 'senaru',
    fullName: 'Wayan Ardana',
    email: 'senaru.basecamp@demo.sahabatmendaki.id',
    phone: '+6281200002202',
    profile: {
      storeName: 'Senaru Basecamp Rent',
      storeAddress: 'Dusun Senaru, Bayan, Lombok Utara',
      baseLocation: 'Senaru',
      bankName: 'Mandiri',
      bankAccountNumber: '1610004455821',
      bankAccountHolder: 'I WAYAN ARDANA',
    },
  },
  {
    key: 'mataram',
    fullName: 'Dewi Lestari Putri',
    email: 'mataram.adventure@demo.sahabatmendaki.id',
    phone: '+6281200002203',
    profile: {
      storeName: 'Mataram Adventure Gear',
      storeAddress: 'Jl. Pejanggik No. 47, Cakranegara, Mataram',
      baseLocation: 'Mataram',
      bankName: 'BCA',
      bankAccountNumber: '0291775310',
      bankAccountHolder: 'DEWI LESTARI PUTRI',
    },
  },
];

const customers = [
  { key: 'andika', fullName: 'Andika Pratama', email: 'andika@demo.sahabatmendaki.id', phone: '+6281200003301' },
  { key: 'nadia', fullName: 'Nadia Rahmawati', email: 'nadia@demo.sahabatmendaki.id', phone: '+6281200003302' },
  { key: 'kevin', fullName: 'Kevin Hartono', email: 'kevin@demo.sahabatmendaki.id', phone: '+6281200003303' },
  { key: 'sarah', fullName: 'Sarah Wijaya', email: 'sarah@demo.sahabatmendaki.id', phone: '+6281200003304' },
];

// ------------------------------------------------------------------- trips

const MENU = { name: 'Menu makan', options: ['Reguler', 'Vegetarian'] };
const trips = [
  {
    key: 'sembalun3',
    guide: 'lalu',
    title: 'Summit Rinjani via Sembalun — 3H2M',
    location: 'Sembalun, Lombok Timur',
    price: 3850000,
    duration: 3,
    maxGroupSize: 4,
    variants: [MENU],
    images: ['segara-anak-dawn', 'plawangan-sembalun', 'crater-rim-tents'],
    description: `Jalur paling populer ke puncak 3.726 mdpl. Hari pertama melintasi savana Sembalun sampai Plawangan Sembalun, hari kedua summit attack dini hari lalu kembali ke camp, hari ketiga turun ke basecamp.

Termasuk: guide berlisensi, 2 porter, tenda dan sleeping bag di camp, makan 7 kali, tiket masuk TNGR, transport lokal dari Sembalun.
Tidak termasuk: perlengkapan pribadi (bisa sewa di katalog alat), tip porter.

Harga untuk satu rombongan sampai 4 orang.`,
  },
  {
    key: 'senaru2',
    guide: 'baiq',
    title: 'Crater Rim Senaru — 2H1M',
    location: 'Senaru, Lombok Utara',
    price: 2400000,
    duration: 2,
    maxGroupSize: 5,
    variants: [MENU],
    images: ['plawangan-2-camp', 'summit-view'],
    description: `Naik lewat hutan hujan Senaru sampai bibir kawah, bermalam dengan pemandangan Segara Anak, turun lewat jalur yang sama. Tanpa summit, cocok untuk pemula dan keluarga.

Termasuk: guide berlisensi, porter, tenda, makan 4 kali, tiket masuk TNGR.
Ritme jalan disesuaikan dengan anggota paling lambat.`,
  },
  {
    key: 'torean3',
    guide: 'made',
    title: 'Segara Anak via Torean — 3H2M',
    location: 'Torean, Lombok Utara',
    price: 4200000,
    duration: 3,
    maxGroupSize: 4,
    variants: [MENU],
    images: ['segara-anak-sunset', 'torean-track'],
    description: `Jalur Torean menyusuri lembah sungai dengan tebing tinggi di kiri-kanan, berakhir di tepi danau Segara Anak dan sumber air panas. Tidak ke puncak; fokus ke danau dan lembah.

Termasuk: guide, 2 porter, tenda, makan 7 kali, tiket masuk TNGR, transport Torean–Senaru.`,
  },
  {
    key: 'traverse4',
    guide: 'made',
    title: 'Rinjani Lengkap Sembalun–Torean — 4H3M',
    location: 'Sembalun → Torean',
    price: 5600000,
    duration: 4,
    maxGroupSize: 4,
    variants: [MENU],
    images: ['barujari-summit', 'porter-ridge'],
    description: `Lintas jalur: naik dari Sembalun, summit, turun ke Segara Anak, lalu keluar lewat Torean. Untuk yang ingin melihat puncak, danau, dan lembah dalam satu perjalanan.

Termasuk: guide, 3 porter, tenda, makan 10 kali, tiket masuk TNGR, transport antar basecamp.
Disarankan sudah pernah mendaki gunung di atas 3.000 mdpl.`,
  },
  {
    key: 'savana1',
    guide: 'lalu',
    title: 'Savana Sembalun Day Trek',
    location: 'Sembalun, Lombok Timur',
    price: 600000,
    duration: 1,
    maxGroupSize: 6,
    variants: [],
    images: ['savana-pos-1', 'savana-sembalun'],
    description: `Pendakian sehari sampai Pos 2 jalur Sembalun. Padang savana terbuka dengan latar puncak Rinjani. Berangkat 06.00, kembali sebelum 15.00.

Termasuk: guide, bekal makan siang, tiket masuk TNGR.`,
  },
  {
    key: 'pergasingan',
    guide: 'rizal',
    title: 'Sunrise Bukit Pergasingan',
    location: 'Sembalun, Lombok Timur',
    price: 450000,
    duration: 1,
    maxGroupSize: 6,
    variants: [],
    images: ['panorama-sembalun'],
    description: `Berangkat 03.30 dari Sembalun, sampai puncak bukit sebelum matahari terbit. Dari atas terlihat petak-petak sawah Sembalun dan Rinjani di belakangnya. Total jalan sekitar 2 jam naik.

Termasuk: guide, headlamp, teh/kopi dan sarapan di puncak, retribusi.`,
  },
  {
    key: 'nanggi',
    guide: 'rizal',
    title: 'Camp Bukit Nanggi — 2H1M',
    location: 'Sembalun, Lombok Timur',
    price: 750000,
    duration: 2,
    maxGroupSize: 6,
    variants: [MENU],
    images: ['bukit-nanggi'],
    description: `Bermalam di bukit yang lebih sepi dari Pergasingan, dengan pemandangan lembah Sembalun. Pilihan bagus untuk latihan bermalam sebelum naik Rinjani.

Termasuk: guide, tenda, makan 3 kali, retribusi.`,
  },
  {
    key: 'selong',
    guide: 'baiq',
    title: 'Bukit Selong & Desa Adat Sembalun',
    location: 'Sembalun, Lombok Timur',
    price: 350000,
    duration: 1,
    maxGroupSize: 8,
    variants: [],
    images: ['bukit-selong'],
    description: `Trek pendek ke Bukit Selong lalu mampir ke Desa Adat Beleq, rumah-rumah tradisional Sasak di kaki Rinjani. Santai, cocok untuk semua umur.

Termasuk: guide, retribusi, kopi Sembalun.`,
  },
];

// -------------------------------------------------------------------- gear

const SIZE_SHOE = { name: 'Ukuran', options: ['39', '40', '41', '42', '43', '44'] };
const SIZE_CLOTH = { name: 'Ukuran', options: ['S', 'M', 'L', 'XL'] };
const gearItems = [
  { key: 'tent2', owner: 'sembalun', name: 'Tenda Dome 2 Orang Double Layer', category: 'tent', brand: 'Consina', price: 35000, stock: 6, variants: [], img: 'tent',
    description: 'Tenda dome kapasitas 2 orang, flysheet tahan hujan, frame alumunium. Berat sekitar 2,3 kg. Dicek dan dijemur setelah setiap sewa.' },
  { key: 'tent4', owner: 'sembalun', name: 'Tenda Dome 4 Orang', category: 'tent', brand: 'Eiger', price: 55000, stock: 3, variants: [], img: 'tent',
    description: 'Untuk rombongan 3–4 orang. Ada vestibule untuk menyimpan carrier. Termasuk pasak cadangan dan tali.' },
  { key: 'carrier60', owner: 'sembalun', name: 'Carrier 60L dengan Rain Cover', category: 'backpack', brand: 'Deuter', price: 35000, stock: 5, variants: [], img: 'backpack',
    description: 'Backsystem bisa disetel, hip belt tebal, rain cover terpasang. Muat perlengkapan 3 hari.' },
  { key: 'daypack', owner: 'mataram', name: 'Daypack 25L', category: 'backpack', brand: 'Osprey', price: 20000, stock: 4, variants: [], img: 'backpack',
    description: 'Tas ringan untuk summit attack atau trek sehari. Ada slot hydration bladder.' },
  { key: 'sb', owner: 'sembalun', name: 'Sleeping Bag Polar (−5°C)', category: 'sleeping_bag', brand: 'Consina', price: 20000, stock: 8, variants: [], img: 'sleeping-bag',
    description: 'Suhu malam di Plawangan bisa di bawah 5°C. Sleeping bag model mummy dengan lapisan polar, dicuci setelah setiap sewa.' },
  { key: 'mat', owner: 'senaru', name: 'Matras Foam Lipat', category: 'sleeping_bag', brand: null, price: 7000, stock: 12, variants: [], img: 'sleeping-bag',
    description: 'Matras busa lipat, ringan, menahan dingin dari tanah.' },
  { key: 'boots', owner: 'mataram', name: 'Sepatu Gunung Mid Waterproof', category: 'footwear', brand: 'Eiger', price: 40000, stock: 6, variants: [SIZE_SHOE], img: 'boots',
    description: 'Sepatu mid-cut dengan membran tahan air dan sol bergerigi untuk pasir dan kerikil di jalur summit. Disemprot antibakteri setelah dipakai.' },
  { key: 'jacket', owner: 'senaru', name: 'Jaket Gunung Windproof', category: 'clothing', brand: 'Consina', price: 25000, stock: 6, variants: [SIZE_CLOTH], img: 'jacket',
    description: 'Lapisan luar penahan angin dan gerimis. Wajib untuk summit attack dini hari.' },
  { key: 'down', owner: 'mataram', name: 'Jaket Bulu Angsa (Down)', category: 'clothing', brand: 'Arei', price: 45000, stock: 3, variants: [SIZE_CLOTH], img: 'jacket',
    description: 'Lapisan penghangat ringan untuk di camp dan saat menunggu sunrise di puncak.' },
  { key: 'stove', owner: 'senaru', name: 'Kompor Portable + Nesting Set', category: 'cooking', brand: 'Kovea', price: 25000, stock: 5, variants: [], img: 'stove',
    description: 'Kompor gas lipat dan nesting 3 panci. Gas kaleng dijual terpisah di toko.' },
  { key: 'poles', owner: 'sembalun', name: 'Trekking Pole (Sepasang)', category: 'pole', brand: 'Black Diamond', price: 15000, stock: 8, variants: [], img: 'poles',
    description: 'Sangat membantu saat turun dari puncak lewat jalur pasir. Panjang bisa disetel.' },
  { key: 'headlamp', owner: 'senaru', name: 'Headlamp 300 Lumen', category: 'lighting', brand: 'Petzl', price: 10000, stock: 10, variants: [], img: 'headlamp',
    description: 'Untuk summit attack jam 02.00. Termasuk baterai cadangan.' },
  { key: 'gaiter', owner: 'mataram', name: 'Gaiter Anti Pasir', category: 'clothing', brand: null, price: 10000, stock: 6, variants: [], img: 'gaiter',
    description: 'Menutup celah sepatu supaya pasir dan kerikil tidak masuk saat summit.' },
];

// ---------------------------------------------------------------- bookings

type Seeded = {
  customer: string;
  item: string;
  type: BookingType;
  start: string;
  end?: string;
  qty?: number;
  people?: number;
  status: BookingStatus;
  pay: PaymentStatus;
  createdAt: string;
  reject?: string;
  review?: { rating: number; comment: string };
  notes?: string;
};

const bookingsSeed: Seeded[] = [
  { customer: 'andika', item: 'sembalun3', type: BookingType.SERVICE, start: '2026-09-12', people: 2, status: BookingStatus.COMPLETED, pay: PaymentStatus.VERIFIED, createdAt: '2026-08-29T10:12:00+08:00',
    review: { rating: 5, comment: 'Bang Lalu sabar banget. Pas summit saya sempat mau menyerah di punggungan pasir, diajak istirahat dulu dan akhirnya sampai juga. Makanan di camp enak.' } },
  { customer: 'nadia', item: 'senaru2', type: BookingType.SERVICE, start: '2026-10-03', people: 3, status: BookingStatus.COMPLETED, pay: PaymentStatus.VERIFIED, createdAt: '2026-09-20T19:40:00+08:00',
    review: { rating: 5, comment: 'Kami bertiga pemula semua. Kak Baiq jalan paling belakang, banyak cerita soal hutan Senaru. Konfirmasi transfer cepat, kurang dari 2 jam.' } },
  { customer: 'kevin', item: 'pergasingan', type: BookingType.SERVICE, start: '2026-11-08', people: 2, status: BookingStatus.COMPLETED, pay: PaymentStatus.VERIFIED, createdAt: '2026-11-02T08:05:00+08:00',
    review: { rating: 4, comment: 'Sunrise-nya dapat. Jalur awal agak licin habis hujan, untung dikasih tahu harus pakai sepatu yang gripnya bagus.' } },
  { customer: 'andika', item: 'tent2', type: BookingType.GEAR, start: '2026-09-11', end: '2026-09-14', qty: 1, status: BookingStatus.COMPLETED, pay: PaymentStatus.VERIFIED, createdAt: '2026-08-29T10:30:00+08:00',
    review: { rating: 4, comment: 'Tenda bersih dan lengkap. Satu pasak bengkok tapi sudah ada cadangan di kantong.' } },
  { customer: 'kevin', item: 'sb', type: BookingType.GEAR, start: '2026-11-07', end: '2026-11-08', qty: 2, status: BookingStatus.COMPLETED, pay: PaymentStatus.VERIFIED, createdAt: '2026-11-02T08:20:00+08:00',
    review: { rating: 5, comment: 'Wangi, jelas habis dicuci. Hangat dipakai di Sembalun.' } },
  { customer: 'nadia', item: 'carrier60', type: BookingType.GEAR, start: '2026-12-27', end: '2026-12-29', qty: 2, status: BookingStatus.CONFIRMED, pay: PaymentStatus.VERIFIED, createdAt: '2026-12-10T21:15:00+08:00',
    notes: 'Ambil di toko tanggal 26 sore.' },
  // Waiting for the guide to verify (demo: log in as Lalu → Pesanan masuk).
  { customer: 'sarah', item: 'sembalun3', type: BookingType.SERVICE, start: '2027-01-10', people: 3, status: BookingStatus.PENDING, pay: PaymentStatus.WAITING_VERIFICATION, createdAt: '2026-12-15T20:02:00+08:00',
    notes: 'Satu anggota baru pertama kali naik gunung.' },
  // Proof rejected, customer must re-upload (demo: log in as Sarah).
  { customer: 'sarah', item: 'boots', type: BookingType.GEAR, start: '2027-01-09', end: '2027-01-12', qty: 1, status: BookingStatus.PENDING, pay: PaymentStatus.REJECTED, createdAt: '2026-12-15T20:10:00+08:00',
    reject: 'Nominal di bukti Rp160.000, seharusnya sesuai total transfer termasuk kode unik. Mohon transfer kekurangannya lalu unggah ulang buktinya.' },
  // Fresh order, not yet paid (demo: log in as Kevin).
  { customer: 'kevin', item: 'torean3', type: BookingType.SERVICE, start: '2027-01-20', people: 2, status: BookingStatus.PENDING, pay: PaymentStatus.AWAITING_TRANSFER, createdAt: '2026-12-16T09:00:00+08:00' },
  { customer: 'andika', item: 'traverse4', type: BookingType.SERVICE, start: '2026-10-18', people: 2, status: BookingStatus.CANCELLED, pay: PaymentStatus.CANCELLED, createdAt: '2026-10-01T13:00:00+08:00' },
];

const extraReviews = [
  { customer: 'kevin', item: 'sembalun3', rating: 5, comment: 'Porternya cekatan, tenda sudah berdiri waktu kami sampai di Plawangan.' },
  { customer: 'sarah', item: 'savana1', rating: 4, comment: 'Trek sehari yang pas buat pemanasan. Savananya luas banget.' },
  { customer: 'nadia', item: 'torean3', rating: 5, comment: 'Lembah Torean di luar ekspektasi. Pak Made tahu semua spot foto.' },
  { customer: 'andika', item: 'boots', rating: 4, comment: 'Ukuran pas, sol masih bagus. Sangat membantu di jalur pasir.' },
  { customer: 'sarah', item: 'headlamp', rating: 5, comment: 'Terang, baterai cadangan beneran dikasih.' },
];

// ------------------------------------------------------------------ runner

async function upsertBucket(m: EntityManager) {
  await m.query(
    `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
     values ($1, $1, true, 5242880, array['image/jpeg','image/png','image/webp'])
     on conflict (id) do update set public = true`,
    [BUCKET],
  );
}

async function run() {
  const reset = process.argv.includes('--reset');
  await ds.initialize(); // synchronize: creates/updates tables
  const m = ds.manager;

  const existing = await m.count(User);
  if (existing && !reset) {
    console.log(`Database already has ${existing} users. Re-run with --reset to wipe and reseed.`);
    return ds.destroy();
  }

  await m.transaction(async (t) => {
    if (reset) {
      await t.query(
        'truncate table payments, bookings, reviews, gear_images, gear, service_images, services, profiles, users restart identity cascade',
      );
    }
    try {
      await upsertBucket(t);
    } catch (e) {
      console.warn('Could not create storage bucket (create it in the Supabase dashboard):', (e as Error).message);
    }

    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const users: Record<string, User> = {};
    const mkUser = async (u: { key: string; fullName: string; email: string; phone: string }, role: UserRole, profile?: P) => {
      const user = await t.save(t.create(User, { email: u.email, fullName: u.fullName, phoneNumber: u.phone, passwordHash: hash, role }));
      if (profile) await t.save(t.create(Profile, { ...profile, user }));
      users[u.key] = user;
    };
    for (const g of guides) await mkUser(g, UserRole.GUIDE, g.profile);
    for (const o of owners) await mkUser(o, UserRole.GEAR_OWNER, o.profile);
    for (const c of customers) await mkUser(c, UserRole.CUSTOMER);

    const items: Record<string, Service | Gear> = {};
    for (const s of trips) {
      items[s.key] = await t.save(
        t.create(Service, {
          title: s.title,
          description: s.description,
          location: s.location,
          price: s.price,
          duration: s.duration,
          maxGroupSize: s.maxGroupSize,
          variants: s.variants,
          guideId: users[s.guide].id,
          images: s.images.map((f) => t.create(ServiceImage, { url: `/images/trips/${f}.jpg` })),
        }),
      );
    }
    for (const g of gearItems) {
      items[g.key] = await t.save(
        t.create(Gear, {
          name: g.name,
          description: g.description,
          category: g.category,
          brand: g.brand,
          rentalPricePerDay: g.price,
          stock: g.stock,
          variants: g.variants,
          ownerId: users[g.owner].id,
          images: [t.create(GearImage, { url: `/illustrations/gear/${g.img}.svg` })],
        }),
      );
    }

    let n = 0;
    for (const b of bookingsSeed) {
      const item = items[b.item];
      const isSvc = b.type === BookingType.SERVICE;
      const svc = item as Service;
      const gear = item as Gear;
      const end = isSvc ? addDays(b.start, (svc.duration ?? 1) - 1) : b.end!;
      const days = inclusiveDays(b.start, end);
      const qty = isSvc ? 1 : b.qty ?? 1;
      const total = isSvc ? svc.price : gear.rentalPricePerDay * days * qty;
      const providerId = isSvc ? svc.guideId : gear.ownerId;
      const profile = [...guides, ...owners].find((p) => users[p.key].id === providerId)!.profile;
      const variants = isSvc ? svc.variants : gear.variants;
      const picks = (count: number) =>
        variants?.length
          ? Array.from({ length: count }, (_, i) => ({
              index: i + 1,
              selectedVariants: variants.map((v) => ({ variantName: v.name, selectedOption: v.options[(i + 1) % v.options.length] })),
            }))
          : [];
      const created = new Date(b.createdAt);
      const code = 100 + ((n * 137) % 899) + 1;
      n++;

      const booking = await t.save(
        t.create(Booking, {
          code: `SM-${['7K2Q9D', 'H4M8RX', 'P3WN6C', 'B9TJ2V', 'Q6EZ4L', 'R2NC8K', 'V7HU3P', 'X4GD9M', 'L8PS2W', 'D3YK7T'][n - 1]}`,
          userId: users[b.customer].id,
          providerId,
          itemType: b.type,
          itemId: item.id,
          startDate: b.start,
          endDate: end,
          quantity: qty,
          numberOfPeople: isSvc ? b.people ?? 1 : null,
          totalAmount: total,
          status: b.status,
          notes: b.notes ?? null,
          bookingDetails: isSvc
            ? { itemName: svc.title, location: svc.location, durationDays: days, packagePrice: svc.price, maxGroupSize: svc.maxGroupSize, participants: picks(b.people ?? 1) }
            : { itemName: gear.name, category: gear.category, durationDays: days, pricePerDay: gear.rentalPricePerDay, units: picks(qty) },
          createdAt: created,
          completedAt: b.status === BookingStatus.COMPLETED ? new Date(`${end}T18:00:00+08:00`) : null,
          cancelledAt: b.status === BookingStatus.CANCELLED ? new Date(created.getTime() + 20 * 3600e3) : null,
        }),
      );

      const submitted = [PaymentStatus.WAITING_VERIFICATION, PaymentStatus.VERIFIED, PaymentStatus.REJECTED].includes(b.pay);
      const sentAt = new Date(created.getTime() + 2 * 3600e3);
      await t.save(
        t.create(Payment, {
          bookingId: booking.id,
          amount: total,
          uniqueCode: code,
          transferAmount: total + code,
          status: b.pay,
          destBankName: profile.bankName!,
          destAccountNumber: profile.bankAccountNumber!,
          destAccountHolder: profile.bankAccountHolder!,
          proofUrl: submitted ? '/demo/bukti-transfer-contoh.svg' : null,
          senderBankName: submitted ? 'BCA' : null,
          senderAccountName: submitted ? customers.find((c) => c.key === b.customer)!.fullName.toUpperCase() : null,
          transferredAt: submitted ? sentAt : null,
          submittedAt: submitted ? new Date(sentAt.getTime() + 10 * 60e3) : null,
          verifiedAt: b.pay === PaymentStatus.VERIFIED ? new Date(sentAt.getTime() + 95 * 60e3) : null,
          verifiedById: b.pay === PaymentStatus.VERIFIED ? providerId : null,
          rejectionReason: b.reject ?? null,
          // Demo orders that are still open stay payable for two weeks after seeding.
          expiresAt: b.status === BookingStatus.PENDING ? new Date(Date.now() + 14 * 24 * 3600e3) : new Date(created.getTime() + 24 * 3600e3),
          createdAt: created,
        }),
      );

      if (b.review) {
        await t.save(
          t.create(Review, {
            rating: b.review.rating,
            comment: b.review.comment,
            reviewerId: users[b.customer].id,
            serviceId: isSvc ? item.id : undefined,
            gearId: isSvc ? undefined : item.id,
            createdAt: new Date(`${end}T20:00:00+08:00`),
          }),
        );
      }
    }

    for (const r of extraReviews) {
      const isSvc = trips.some((s) => s.key === r.item);
      await t.save(
        t.create(Review, {
          rating: r.rating,
          comment: r.comment,
          reviewerId: users[r.customer].id,
          serviceId: isSvc ? items[r.item].id : undefined,
          gearId: isSvc ? undefined : items[r.item].id,
        }),
      );
    }
  });

  console.log('Seed done.');
  console.log(`Demo password for every account: ${DEMO_PASSWORD}`);
  console.table([...guides, ...owners, ...customers].map((u) => ({ name: u.fullName, email: u.email })));
  await ds.destroy();
}

run().catch(async (e) => {
  console.error(e);
  if (ds.isInitialized) await ds.destroy();
  process.exit(1);
});
