import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { GearImage } from './gear-image.entity';
import { Review } from '../../reviews/entities/review.entity';

@Entity('gear')
export class Gear {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column()
  category: string;

  @Column({ type: 'varchar', nullable: true })
  brand: string | null;

  @Column('int')
  rentalPricePerDay: number;

  @Column('int', { default: 1 })
  stock: number;

  @Column('jsonb', { nullable: true })
  variants: { name: string; options: string[] }[]; // e.g., [{ name: 'Size', options: ['40', '41', '42'] }]

  @Column({ type: 'uuid' })
  ownerId: string; // Kolom ini mempercepat pengecekan kepemilikan

  @ManyToOne(() => User, (user) => user.ownedGear, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @OneToMany(() => GearImage, (image) => image.gear, {
    cascade: true,
    eager: true, // Otomatis memuat gambar saat query gear
  })
  images: GearImage[];

  @OneToMany(() => Review, (review) => review.gear)
  reviews: Review[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}