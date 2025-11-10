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

### Test Notification Endpoint
```bash
GET https://sahabat-mendaki-backend.vercel.app/payments/notification/test
```

### Midtrans Sandbox
Gunakan Midtrans simulator untuk testing pembayaran:
- URL akan otomatis mengarah ke sandbox jika NODE_ENV !== 'production'
- Test cards tersedia di dokumentasi Midtrans

## Environment Variables
```
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```
