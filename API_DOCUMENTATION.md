# API Documentation - Sahabat Mendaki

## 📁 File Dokumentasi

### 1. Postman Collection & Environment
- **`postman_collection_auth_search.json`** - Postman collection lengkap dengan semua endpoint
- **`postman_environment.json`** - Environment variables untuk Postman
- **`POSTMAN_GUIDE.md`** - Panduan lengkap menggunakan Postman collection

### 2. Payment Documentation
- **`PAYMENT_FLOW.md`** - Dokumentasi lengkap payment flow dengan Midtrans
- **`test-payment-notification.http`** - HTTP file untuk testing payment endpoints

### 3. Variants System
- **`VARIANTS_GUIDE.md`** - Panduan lengkap sistem variants untuk Gear dan Service
- **`update_variants.sql`** - SQL query untuk update existing data
- **`insert_sample_data_with_variants.sql`** - SQL query untuk insert sample data
- **`SQL_MIGRATION_GUIDE.md`** - Panduan lengkap SQL migration

### 4. Gear & Service Management
- **`GEAR_SERVICE_MANAGEMENT_API.md`** - Dokumentasi lengkap API management Gear dan Service

### 5. API Testing
- **`API_DOCUMENTATION.md`** - File ini, overview dokumentasi API

## 🚀 Quick Start

### Menggunakan Postman (Recommended)

1. **Import Collection & Environment**
   ```
   - Import: postman_collection_auth_search.json
   - Import: postman_environment.json
   - Pilih environment "Sahabat Mendaki - Environment"
   ```

2. **Test Flow Otomatis**
   ```
   1. Auth → Register Customer
   2. Auth → Login (✅ token auto-saved)
   3. Bookings → Create Booking (✅ IDs auto-saved)
   4. Payments → Get Payment by ID (✅ Order ID auto-saved)
   5. Payments → Simulate Payment Success
   6. Bookings → Get Booking with Payment Details
   ```

3. **Lihat Console**
   - Buka Postman Console (View → Show Postman Console)
   - Lihat log auto-save untuk setiap request
   - Copy payment URL dari console untuk pembayaran

### Menggunakan HTTP File

Jika menggunakan VS Code dengan REST Client extension:
```
1. Buka: test-payment-notification.http
2. Update JWT token dan IDs
3. Click "Send Request" di atas setiap request
```

## 📚 Dokumentasi Lengkap

### Endpoint Categories

#### 1. Authentication (Public)
- `POST /auth/register/customer` - Register customer
- `POST /auth/register/provider` - Register guide/gear owner
- `POST /auth/login` - Login dan dapatkan JWT token

#### 2. Search (Public)
- `GET /search?type=gear` - Search gear
- `GET /search?type=service` - Search services
- `GET /search` - Search both (mixed)

#### 3. Gear Management (Authenticated - GEAR_OWNER)
- `POST /gear` - Create gear
- `GET /gear/my-gear` - List my gear
- `GET /gear/:id` - Get gear details (Public)
- `PATCH /gear/:id` - Update gear
- `DELETE /gear/:id` - Delete gear
- `POST /gear/:id/images` - Upload images
- `DELETE /gear/:gearId/images/:imageId` - Delete image
- `GET /gear/:id/statistics` - Get gear statistics

#### 4. Service Management (Authenticated - GUIDE)
- `POST /services` - Create service
- `GET /services/my-services` - List my services
- `GET /services/:id` - Get service details (Public)
- `PATCH /services/:id` - Update service
- `DELETE /services/:id` - Delete service
- `POST /services/:id/images` - Upload images
- `DELETE /services/:serviceId/images/:imageId` - Delete image
- `GET /services/:id/statistics` - Get service statistics

#### 5. Bookings (Authenticated)
- `POST /bookings` - Create booking + auto-create payment
- `GET /bookings` - List my bookings
- `GET /bookings/:id` - Get booking details
- `GET /bookings/:id/with-payment` - Get booking with payment details
- `POST /bookings/:id/cancel` - Cancel booking
- `POST /bookings/:id/complete` - Complete booking

#### 6. Payments (Mixed)
- `GET /payments/:id` - Get payment details (Auth)
- `GET /payments/booking/:bookingId` - Get payments by booking (Auth)
- `GET /payments/notification/test` - Test notification endpoint (Public)
- `POST /payments/notification/simulate` - Simulate payment notification (Public)
- `POST /payments/notification` - Midtrans webhook (Public)

## 🔄 Payment Flow

### Flow Lengkap:
```
1. User creates booking
   ↓
2. Backend creates payment & returns Midtrans URL
   ↓
3. User pays at Midtrans (or simulate)
   ↓
4. Midtrans sends notification to backend
   ↓
5. Backend updates payment & booking status
   ↓
6. Booking status: PENDING → CONFIRMED
```

### Status Mapping:
- **Payment SETTLED** → Booking **CONFIRMED**
- **Payment EXPIRED/FAILED/DENIED** → Booking **CANCELLED**

## 🧪 Testing

### Option A: Real Payment (Midtrans Simulator)
1. Create booking → Get payment URL
2. Open URL in browser
3. Use test card: `4811 1111 1111 1114`
4. Complete payment
5. Check booking status

### Option B: Simulate Payment (Manual)
1. Create booking → Get payment ID
2. Get payment details → Get midtrans order ID
3. Simulate payment notification
4. Check booking status

## 🔐 Authentication

### JWT Token
- Didapat dari endpoint `/auth/login`
- Valid selama 24 jam
- Gunakan di header: `Authorization: Bearer {token}`

### Postman Automation
- Token otomatis tersimpan setelah login
- Header otomatis ditambahkan untuk semua request yang perlu auth
- Tidak perlu copy-paste manual!

## 🌐 Base URLs

### Production
```
https://sahabat-mendaki-backend.vercel.app
```

### Local Development
```
http://localhost:5000
```

Update `baseUrl` di Postman environment sesuai kebutuhan.

## 📝 Environment Variables

### Required for Backend
```env
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
FRONTEND_URL=http://localhost:3000
BACKEND_URL=https://sahabat-mendaki-backend.vercel.app
NODE_ENV=development
```

### Postman Environment
Sudah include di `postman_environment.json`:
- `baseUrl` - API base URL
- `testEmail` - Test user email
- `testPassword` - Test user password
- `sampleGearId` - Sample gear for testing
- Auto-saved variables (token, IDs, etc.)

## 🐛 Troubleshooting

### 401 Unauthorized
- Token expired atau invalid
- Login ulang untuk mendapat token baru
- Check environment variable `authToken`

### 404 Not Found
- Check `baseUrl` di environment
- Pastikan endpoint path benar
- Untuk local, gunakan `http://localhost:5000`

### Booking Status Tidak Berubah
1. Check Vercel logs untuk notification
2. Pastikan Notification URL di Midtrans Dashboard
3. Gunakan simulate endpoint untuk testing
4. Check payment details dengan `/bookings/:id/with-payment`

## 📞 Support

Untuk pertanyaan atau issue:
1. Check dokumentasi lengkap di `POSTMAN_GUIDE.md`
2. Check payment flow di `PAYMENT_FLOW.md`
3. Lihat example responses di Postman collection

## 🎯 Best Practices

1. **Gunakan Environment Variables** - Jangan hardcode IDs atau tokens
2. **Check Console Logs** - Lihat auto-save messages di Postman Console
3. **Test Secara Berurutan** - Follow testing flow untuk hasil terbaik
4. **Simulate Payment** - Gunakan simulate endpoint untuk testing cepat
5. **Check Response** - Selalu check response dan status code

---

**Happy Testing! 🚀**
