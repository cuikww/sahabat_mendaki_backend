import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ServiceImage } from './service-image.entity';
import { Review } from '../../reviews/entities/review.entity';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  location: string; // e.g., "Gunung Rinjani", "Lombok"

  @Column('int')
  price: number; // Harga paket fix (bukan per hari, bukan per orang)

  @Column('int', { nullable: true })
  duration: number; // Durasi paket dalam hari (e.g., 3 untuk 3D2N)

  @Column('int')
  maxGroupSize: number; // Maksimal jumlah orang dalam satu grup

  @Column('jsonb', { nullable: true })
  variants: { name: string; options: string[] }[]; // e.g., [{ name: 'Paket', options: ['Basic', 'Premium'] }]

  @Column({ type: 'uuid' })
  guideId: string; // Kolom untuk mempercepat pengecekan kepemilikan

  @ManyToOne(() => User, (user) => user.guideServices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'guideId' })
  guide: User;

  @OneToMany(() => ServiceImage, (image) => image.service, {
    cascade: true, // Otomatis simpan/update/hapus gambar saat service disimpan
    eager: true, // Otomatis muat gambar saat query service
  })
  images: ServiceImage[];

  @OneToMany(() => Review, (review) => review.service) // <-- Diubah dari review.gear
  reviews: Review[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}