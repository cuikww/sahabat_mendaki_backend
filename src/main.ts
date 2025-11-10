import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import express, { Request, Response, NextFunction } from 'express'; // <-- Impor NextFunction

// --- 1. Buat instance server Express ---
const server = express();

// --- 2. Definisikan Error Handler global Anda ---
// (Bisa juga diimpor dari file lain)
const globalErrorHandler = (
  err: Error, 
  req: Request, 
  res: Response, 
  next: NextFunction // <-- 'next' wajib ada agar Express tahu ini error handler
) => {
  const logger = new Logger('ErrorHandler');
  
  // Log error lengkap di server (penting untuk debug)
  logger.error(err.message, err.stack); 

  // Kirim respons error yang aman ke klien
  // Jangan kirim 'err.message' atau 'err.stack' di produksi
  if (!res.headersSent) {
    res.status(500).json({
      statusCode: 500,
      message: 'Internal Server Error',
    });
  }
};

// --- 3. Buat variabel cache untuk Nest App ---
let nestApp;

// --- 4. Ubah 'bootstrap' agar menggunakan cache ---
export async function bootstrap() {
  // Hanya buat app jika belum ada di cache
  if (!nestApp) { 
    const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.enableCors(); // <-- Nanti sesuaikan origin-nya untuk produksi
    app.useLogger(new Logger());

    // Inisialisasi Nest (memasang semua rute ke 'server')
    await app.init();

    // --- 5. PASANG ERROR HANDLER DI SINI ---
    // Pasang middleware error di 'server' Express
    // TEPAT SETELAH 'app.init()'
    server.use(globalErrorHandler);

    nestApp = app; // Simpan app ke cache
  }

  return nestApp;
}

// --- 6. Handler untuk Vercel ---
// (Panggil bootstrap untuk memastikan app siap)
export default async function handler(req: Request, res: Response) {
  await bootstrap(); 
  return server(req, res); 
}

// --- 7. Lokal development ---
// (Panggil bootstrap lalu jalankan server)
if (!process.env.VERCEL) {
  bootstrap().then(() => {
    server.listen(5000, () => {
      console.log('Server is listening on http://localhost:5000');
    });
  });
}