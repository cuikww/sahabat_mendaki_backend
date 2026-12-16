import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { BookingsModule } from './bookings/bookings.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { GearModule } from './gear/gear.module';
import { ServicesModule } from './services/service.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SearchModule } from './search/search.module';
import { UploadsController } from './uploads/uploads.controller';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT') ?? 5432),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        // Schema is created by `npm run seed`; keep this off in production.
        synchronize: config.get('DB_SYNC') === 'true',
        logging: ['error'],
        ssl: { rejectUnauthorized: false },
        // Serverless: each instance keeps a tiny pool against the Supabase pooler.
        extra: { max: Number(config.get('DB_POOL_MAX') ?? 3) },
      }),
    }),
    UsersModule,
    BookingsModule,
    AuthModule,
    GearModule,
    ServicesModule,
    ReviewsModule,
    SearchModule,
  ],
  controllers: [AppController, UploadsController],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
