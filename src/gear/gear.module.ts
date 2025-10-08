import { Module } from '@nestjs/common';
import { GearService } from './gear.service';
import { GearController } from './gear.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gear } from './entities/gear.entity';
import { GearImage } from './entities/gear-image.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Gear, GearImage])],
  controllers: [GearController],
  providers: [GearService],
})
export class GearModule {}