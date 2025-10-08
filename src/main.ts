// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Mengaktifkan CORS (opsional, tapi sering dibutuhkan untuk frontend)
  app.enableCors();

  // Menggunakan ValidationPipe secara global
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Hanya properti yang ada di DTO yang akan diterima
    forbidNonWhitelisted: true, // Melempar error jika ada properti yang tidak ada di DTO
    transform: true, // Mengubah tipe data payload sesuai tipe di DTO (misal: string -> number)
  }));

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);
  console.log(`🚀 Aplikasi berjalan di port: ${port}`);
}
bootstrap();