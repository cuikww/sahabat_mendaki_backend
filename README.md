# Sahabat Mendaki — API

NestJS + TypeORM + PostgreSQL (Supabase). Melayani pemesanan trip berpemandu dan sewa alat pendakian Rinjani, dengan **pembayaran transfer manual yang diverifikasi oleh mitra penerima dana**.

Frontend: [sahabat_mendaki_frontend](https://github.com/kykyramadhani/sahabat_mendaki_frontend)

## Alur pembayaran

```
AWAITING_TRANSFER ──unggah bukti──▶ WAITING_VERIFICATION ──mitra konfirmasi──▶ VERIFIED  (booking CONFIRMED)
        ▲                                   │
        └──────── unggah ulang ◀── REJECTED ◀┘ (mitra tolak + alasan)

AWAITING_TRANSFER / REJECTED melewati batas waktu ─▶ EXPIRED   ·   dibatalkan ─▶ CANCELLED
```

- Pemesan transfer **langsung ke rekening mitra** (pemandu / rental). Rekening disalin ke pembayaran saat pesanan dibuat, jadi perubahan rekening tidak mengubah tagihan lama.
- Setiap tagihan diberi **kode unik 101–999** yang ditambahkan ke nominal agar mudah dicocokkan dengan mutasi.
- Hanya mitra pemilik pesanan yang bisa verifikasi/tolak. Pesanan milik orang lain mengembalikan 404.
- Nomor WhatsApp mitra baru dibuka ke pemesan setelah pembayaran terverifikasi.
- Batas waktu transfer `PAYMENT_WINDOW_HOURS` (default 24 jam); kedaluwarsa diterapkan saat data dibaca.
- Bukti transfer diunggah lewat signed upload URL Supabase Storage (`POST /uploads/sign`), dan API hanya menerima URL bukti di folder milik pemesan sendiri.

## Endpoint utama

| Method | Path | Akses |
|---|---|---|
| POST | `/auth/register/customer`, `/auth/register/provider`, `/auth/login` | publik |
| GET | `/search?type=service\|gear&query=&sort=&page=` | publik |
| GET | `/services/:id`, `/gear/:id`, `/reviews/...` | publik |
| GET/PUT | `/profile`, PATCH `/profile/password` | login |
| POST | `/bookings` | pendaki |
| GET | `/bookings`, `/bookings/:id` | pemilik pesanan / mitra |
| POST | `/bookings/:id/payment/proof` | pendaki |
| POST | `/bookings/:id/payment/verify`, `/payment/reject` | mitra |
| POST | `/bookings/:id/cancel` (PENDING), `/bookings/:id/complete` (mitra) | |
| GET | `/bookings/incoming?status=`, `/bookings/cashflow` | mitra |
| CRUD | `/services`, `/gear` (+ `/my-services`, `/my-gear`) | pemandu / rental |
| POST | `/uploads/sign` | login |

## Menjalankan lokal

```bash
npm install
cp .env.example .env      # isi DB_*, JWT_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
npm run seed              # buat skema + bucket storage + data demo (sekali, DB kosong)
npm run start:dev         # http://localhost:5000
```

- `npm run seed -- --reset` mengosongkan semua tabel lalu mengisi ulang data demo.
- `npm run smoke` menjalankan 24 cek end-to-end ke API yang sedang jalan (`API_URL`, default `http://localhost:5000`). **Smoke test mengubah data**, jadi jalankan `seed -- --reset` sesudahnya.
- `npx jest src/bookings` — unit test perhitungan tanggal & kode.

### Akun demo

Semua kata sandi: `mendaki2026`

| Peran | Email |
|---|---|
| Pendaki (ada bukti menunggu verifikasi & bukti ditolak) | `sarah@demo.sahabatmendaki.id` |
| Pendaki lain | `andika@…`, `nadia@…`, `kevin@…` (domain sama) |
| Pemandu | `lalu.zulkarnain@demo.sahabatmendaki.id`, `baiq.nurul@…`, `made.sudarsana@…`, `rizal.hamdani@…` |
| Rental alat | `rinjani.outdoor@demo.sahabatmendaki.id`, `senaru.basecamp@…`, `mataram.adventure@…` |

## Deploy ke Vercel

`vercel.json` sudah membungkus Nest sebagai satu serverless function (`src/main.ts` mengekspor handler).

1. Import repo ini di Vercel (Framework preset: **Other**).
2. Isi Environment Variables:

| Nama | Nilai |
|---|---|
| `DB_HOST` `DB_PORT` `DB_USERNAME` `DB_PASSWORD` `DB_DATABASE` | koneksi Supabase session pooler |
| `DB_SYNC` | `false` |
| `DB_POOL_MAX` | `3` (atau lebih kecil; tiap instance serverless membuka pool sendiri) |
| `JWT_SECRET` | string acak panjang |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | secret key dari Supabase → Project Settings → API Keys |
| `STORAGE_BUCKET` | `sahabat-mendaki` |
| `CORS_ORIGIN` | URL frontend di Vercel, mis. `https://sahabat-mendaki.vercel.app` |
| `PAYMENT_WINDOW_HOURS` | `24` |

3. Jalankan `npm run seed` sekali dari lokal ke database yang sama sebelum dipakai.
