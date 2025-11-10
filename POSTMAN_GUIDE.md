# Postman Collection Guide - Sahabat Mendaki API

## Import Collection & Environment

### Import Collection
1. Buka Postman
2. Click **Import** button
3. Pilih file `postman_collection_auth_search.json`
4. Collection akan muncul di sidebar

### Import Environment (Recommended)
1. Click **Import** button lagi
2. Pilih file `postman_environment.json`
3. Environment "Sahabat Mendaki - Environment" akan muncul
4. Pilih environment ini dari dropdown di kanan atas

### Manual Setup Environment (Alternative)
Jika tidak import environment file, buat manual:
1. Buat environment baru di Postman
2. Tambahkan variable:
   - `baseUrl`: `https://sahabat-mendaki-backend.vercel.app`
   - `testEmail`: `budi@example.com`
   - `testPassword`: `secretpass123`
   - `sampleGearId`: `0bbc4523-87ff-462c-aec7-8417aa706858`
   - `authToken`: (auto-filled)
   - `userId`: (auto-filled)
   - `createdBookingId`: (auto-filled)
   - `paymentId`: (auto-filled)
   - `paymentUrl`: (auto-filled)
   - `midtransOrderId`: (auto-filled)

## Automation Features

Collection ini sudah dilengkapi dengan **test scripts otomatis** yang akan:

1. **Auto-save JWT Token** setelah login
2. **Auto-save User ID** setelah register
3. **Auto-save Booking ID** setelah create booking
4. **Auto-save Payment ID & URL** setelah create booking
5. **Auto-save Midtrans Order ID** setelah get payment details
6. **Auto-set Authorization Header** untuk semua request yang memerlukan auth

Anda tidak perlu copy-paste ID atau token secara manual!

## Testing Flow (Automated)

### 1. Authentication

#### Register Customer
```
POST {{baseUrl}}/auth/register/customer
```
Body sudah menggunakan `{{testEmail}}` dan `{{testPassword}}` dari environment.

**✅ Auto-saved:** User ID akan otomatis tersimpan ke `userId`

#### Login
```
POST {{baseUrl}}/auth/login
```
Body sudah menggunakan `{{testEmail}}` dan `{{testPassword}}` dari environment.

**✅ Auto-saved:** JWT token akan otomatis tersimpan ke `authToken`

**Console Output:**
```
✓ Auth token saved to environment
```

**Tidak perlu copy-paste token!** Semua request selanjutnya akan otomatis menggunakan token ini.

### 2. Search (Public - No Auth Required)

#### Search Gear
```
GET {{baseUrl}}/search?type=gear&query=hiking&page=1&limit=10
```

#### Search Services
```
GET {{baseUrl}}/search?type=service&query=rinjani&page=1&limit=10
```

### 3. Create Booking (Requires Auth)

```
POST {{baseUrl}}/bookings
```
Body sudah menggunakan `{{sampleGearId}}` dari environment.
Authorization header otomatis ditambahkan dari `{{authToken}}`.

**✅ Auto-saved:**
- Booking ID → `createdBookingId`
- Payment ID → `paymentId`
- Payment URL → `paymentUrl`

**Console Output:**
```
✓ Booking ID saved: b77c85fd-4005-4b91-a10d-7e07f00e7535
✓ Payment ID saved: 4a6477c9-37e5-40b1-8ee0-84e3949445ce
✓ Payment URL saved
  Open this URL to pay: https://app.sandbox.midtrans.com/snap/v4/...
💡 To simulate payment, use GET /payments/{id} to get midtransOrderId
```

**Copy `paymentUrl` dari console dan buka di browser untuk melakukan pembayaran**

### 4. Payment Testing

#### Option A: Real Payment (Midtrans Simulator)
1. Buka `paymentUrl` dari response booking
2. Pilih metode pembayaran
3. Gunakan test card dari Midtrans:
   - Card Number: `4811 1111 1111 1114`
   - CVV: `123`
   - Exp: `01/25`
4. Complete payment
5. Midtrans akan kirim notification ke backend
6. Booking status otomatis berubah ke `CONFIRMED`

#### Option B: Simulate Payment (Manual Testing)

**Step 1:** Get Midtrans Order ID
```
GET {{baseUrl}}/payments/{{paymentId}}
```
**✅ Auto-saved:** Midtrans Order ID → `midtransOrderId`

**Console Output:**
```
✓ Midtrans Order ID saved: ORDER-1731217909611-abc
💡 Use this Order ID to simulate payment notification
```

**Step 2:** Simulate Payment Success
```
POST {{baseUrl}}/payments/notification/simulate
```
Body sudah menggunakan `{{midtransOrderId}}` dari environment.

**Status options** (edit di body):
- `settlement` - Payment berhasil → Booking jadi `CONFIRMED`
- `pending` - Payment pending → Booking tetap `PENDING`
- `expire` - Payment expired → Booking jadi `CANCELLED`
- `deny` - Payment ditolak → Booking jadi `CANCELLED`
- `cancel` - Payment dibatalkan → Booking jadi `CANCELLED`

**Tidak perlu copy-paste Order ID!** Sudah otomatis dari environment.

### 5. Check Booking Status

#### Get Booking with Payment Details
```
GET {{baseUrl}}/bookings/{{createdBookingId}}/with-payment
```
Menggunakan `{{createdBookingId}}` yang sudah auto-saved.
Authorization header otomatis ditambahkan.

**Response akan menunjukkan:**
- Booking status (PENDING → CONFIRMED setelah payment)
- Payment details lengkap
- Payment method yang digunakan

#### List All My Bookings
```
GET {{baseUrl}}/bookings
```
Authorization header otomatis ditambahkan dari `{{authToken}}`.

### 6. Test Notification Endpoint

```
GET {{baseUrl}}/payments/notification/test
```

**Response:**
```json
{
  "status": "ok",
  "message": "Payment notification endpoint is working",
  "timestamp": "2025-11-10T04:30:00.000Z",
  "endpoint": "/payments/notification"
}
```

## Complete Testing Scenario (Fully Automated)

### Quick Test Flow:
1. **Register Customer** → ✅ User ID auto-saved
2. **Login** → ✅ JWT token auto-saved
3. **Search Gear/Service** → Find items to book
4. **Create Booking** → ✅ Booking ID, Payment ID, Payment URL auto-saved
5. **Get Payment Details** → ✅ Midtrans Order ID auto-saved
6. **Simulate Payment Success** → Uses auto-saved Order ID
7. **Check Booking Status** → Verify status = CONFIRMED
8. **List All Bookings** → See all your bookings

### Alternative Flow (Real Payment):
1-4. Same as above
5. **Open Payment URL** → Copy from console, pay in Midtrans simulator
6. **Wait for Notification** → Midtrans sends notification to backend
7. **Check Booking Status** → Verify status = CONFIRMED

**Semua ID dan token tersimpan otomatis!** Anda hanya perlu klik "Send" pada setiap request.

## Troubleshooting

### Booking Status Tidak Berubah Setelah Payment

1. Check Vercel logs untuk notification
2. Pastikan Notification URL sudah diset di Midtrans Dashboard
3. Gunakan simulate endpoint untuk testing manual
4. Check payment details dengan endpoint `/bookings/{id}/with-payment`

### 401 Unauthorized

- Token expired atau invalid
- Login ulang untuk mendapat token baru
- Pastikan header `Authorization: Bearer {token}` sudah benar

### 404 Not Found

- Check `baseUrl` di environment
- Pastikan endpoint path sudah benar
- Untuk local development, gunakan `http://localhost:5000`

## Environment Variables Summary

| Variable | Type | Value | Auto-Saved? | Description |
|----------|------|-------|-------------|-------------|
| `baseUrl` | Config | `https://sahabat-mendaki-backend.vercel.app` | ❌ | Backend API URL |
| `testEmail` | Config | `budi@example.com` | ❌ | Test user email |
| `testPassword` | Config | `secretpass123` | ❌ | Test user password |
| `sampleGearId` | Config | `0bbc4523-87ff-462c-aec7-8417aa706858` | ❌ | Sample gear ID for testing |
| `authToken` | Auto | - | ✅ Login | JWT token for authentication |
| `userId` | Auto | - | ✅ Register | User ID after registration |
| `createdBookingId` | Auto | - | ✅ Create Booking | Last created booking ID |
| `paymentId` | Auto | - | ✅ Create Booking | Last created payment ID |
| `paymentUrl` | Auto | - | ✅ Create Booking | Midtrans payment URL |
| `midtransOrderId` | Auto | - | ✅ Get Payment | Midtrans order ID for simulation |

## Notes

- Semua endpoint **Auth** dan **Search** adalah public (tidak perlu token)
- Endpoint **Bookings** dan **Payments** (kecuali notification) memerlukan authentication
- Payment notification endpoints adalah public untuk Midtrans webhook
- Test scripts di collection akan otomatis set environment variables
