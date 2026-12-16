import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Gear } from './gear.entity';

@Entity('gear_images')
export class GearImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  url: string;

  @Column({ type: 'uuid' })
  gearId: string;

  @ManyToOne(() => Gear, (gear) => gear.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gearId' })
  gear: Gear;
}