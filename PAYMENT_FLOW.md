# Payment Flow Documentation

## Flow Pembayaran Booking

### 1. Create Booking (POST /bookings)
Ketika user membuat booking, sistem akan:
- Validasi item (service/gear) yang akan dibooking
- Hitung total amount berdasarkan durasi dan harga
- Buat record booking dengan status `PENDING`
- **Otomatis membuat payment dan mendapatkan URL Midtrans**
- Return response dengan booking details dan payment URL

**Response Example:**
```json
{
  "booking": {
    "id": "uuid",
    "userId": "uuid",
    "itemType": "service",
    "itemId": "uuid",
    "totalAmount": 500000,
    "status": "PENDING",
    ...
  },
  "payment": {
    "id": "uuid",
    "amount": 500000,
    "status": "PENDING",
    "paymentUrl": "https://app.sandbox.midtrans.com/snap/v2/vtweb/...",
    "token": "...",
    "expiresAt": "2025-11-11T11:48:18.000Z"
  }
}
```

### 2. User Melakukan Pembayaran
- Frontend redirect user ke `paymentUrl` dari response
- User memilih metode pembayaran di Midtrans
- User menyelesaikan pembayaran

### 3. Midtrans Notification (POST /payments/notification)
Setelah pembayaran selesai, Midtrans akan mengirim notification ke backend:
- Backend menerima notification dari Midtrans
- Update payment status berdasarkan transaction_status
- **Otomatis update booking status:**
  - Jika payment `SETTLED` → booking menjadi `CONFIRMED`
  - Jika payment `EXPIRED/FAILED/DENIED` → booking menjadi `CANCELLED`

### 4. User Redirect
Midtrans akan redirect user ke:
- Success: `{FRONTEND_URL}/bookings/{bookingId}/success`
- Failed: `{FRONTEND_URL}/bookings/{bookingId}/failed`

## Status Mapping

### Payment Status
- `PENDING` - Menunggu pembayaran
- `SETTLED` - Pembayaran berhasil
- `EXPIRED` - Pembayaran kadaluarsa
- `FAILED` - Pembayaran gagal
- `DENIED` - Pembayaran ditolak

### Booking Status
- `PENDING` - Menunggu pembayaran
- `CONFIRMED` - Pembayaran berhasil, booking dikonfirmasi
- `CANCELLED` - Pembayaran gagal/expired
- `COMPLETED` - Booking selesai (manual/scheduled)

## Testing

### 1. Test Notification Endpoint
```bash
GET https://sahabat-mendaki-backend.vercel.app/payments/notification/test
```

### 2. Simulate Payment Notification (Manual Testing)
Jika Midtrans notification belum sampai, bisa simulate manual:
```bash
POST https://sahabat-mendaki-backend.vercel.app/payments/notification/simulate
Body:
{
  "orderId": "ORDER-1234567890-abc",
  "status": "settlement"
}
```

Status options:
- `settlement` - Payment berhasil
- `pending` - Payment pending
- `deny` - Payment ditolak
- `expire` - Payment expired
- `cancel` - Payment dibatalkan

### 3. Check Booking with Payment Details
```bash
GET https://sahabat-mendaki-backend.vercel.app/bookings/{bookingId}/with-payment
```

### 4. Midtrans Sandbox
Gunakan Midtrans simulator untuk testing pembayaran:
- URL akan otomatis mengarah ke sandbox jika NODE_ENV !== 'production'
- Test cards tersedia di dokumentasi Midtrans
- **PENTING**: Pastikan notification URL sudah terset di Midtrans Dashboard:
  - Login ke Midtrans Dashboard
  - Settings → Configuration → Notification URL
  - Set: `https://sahabat-mendaki-backend.vercel.app/payments/notification`

## Environment Variables
```
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
FRONTEND_URL=http://localhost:3000
BACKEND_URL=https://sahabat-mendaki-backend.vercel.app
NODE_ENV=development
```

## Troubleshooting

### Booking Status Tidak Berubah Setelah Pembayaran

1. **Cek apakah notification diterima**
   - Lihat log Vercel untuk message: `=== PAYMENT NOTIFICATION RECEIVED ===`
   - Jika tidak ada, berarti Midtrans tidak mengirim notification

2. **Pastikan Notification URL sudah diset di Midtrans**
   - Login ke Midtrans Dashboard (sandbox atau production)
   - Settings → Configuration → Notification URL
   - Set: `https://sahabat-mendaki-backend.vercel.app/payments/notification`
   - Save dan test ulang

3. **Test Manual dengan Simulate**
   - Gunakan endpoint `/payments/notification/simulate`
   - Kirim order_id dari payment yang sudah dibuat
   - Cek apakah booking status berubah

4. **Cek Payment Details**
   - GET `/bookings/{bookingId}/with-payment`
   - Lihat payment status dan midtransOrderId
   - Gunakan midtransOrderId untuk simulate notification

### Cara Mendapatkan Order ID untuk Testing

1. Buat booking baru
2. Dari response, ambil `payment.id`
3. GET `/payments/{paymentId}` untuk mendapatkan `midtransOrderId`
4. Gunakan `midtransOrderId` untuk simulate notification
