import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import express, { Request, Response } from 'express';
import { AppModule } from './app.module';

const server = express();
let app: INestApplication | undefined;

// Cached across warm invocations on Vercel.
async function bootstrap() {
  if (app) return app;
  app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    logger: ['error', 'warn', 'log'],
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // CORS_ORIGIN: comma-separated list, e.g. https://sahabat-mendaki.vercel.app
  const origins = (process.env.CORS_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  app.enableCors({ origin: origins.length ? origins : true });

  await app.init();
  return app;
}

export default async function handler(req: Request, res: Response) {
  await bootstrap();
  return server(req, res);
}

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT ?? 5000);
  bootstrap().then(() => server.listen(port, () => console.log(`API on http://localhost:${port}`)));
}
