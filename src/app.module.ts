// src/app.module.ts

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentsModule } from './payments/payments.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { GearModule } from './gear/gear.module';
import { ServicesModule } from './services/service.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SearchModule } from './search/search.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard'; // Pastikan ini di-import

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [
        UsersModule,
        AuthModule,
        GearModule,
        ServicesModule,
        ReviewsModule,
        SearchModule,
        ConfigModule,
      ],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true, // ENABLED FOR DEVELOPMENT ONLY - Turn off in production
        logging: ['error', 'query'], // Keep useful logs for debugging
        ssl: {
          rejectUnauthorized: false,
        },
      }),
    }),

    // Modules
    UsersModule,
    BookingsModule,
    PaymentsModule,
    AuthModule,
    GearModule,
    ServicesModule,
    ReviewsModule,
    SearchModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // SEMUA ROUTE DILINDUNGI JWT
    },
  ],
})
export class AppModule { }