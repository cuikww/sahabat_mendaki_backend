import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Gear } from '../../gear/entities/gear.entity';
import { Service } from '../../services/entities/service.entity';
// Hapus import BookingItem

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('int')
  rating: number; // 1-5

  @Column('text', { nullable: true })
  comment: string;

  // Siapa yang me-review
  @Column()
  reviewerId: string;
  @ManyToOne(() => User, (user) => user.reviewsGiven, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewerId' })
  reviewer: User;

  // =================== BAGIAN INI DIHAPUS ===================
  // Item apa yang di-review (sebagai bukti pembelian)
  // @Column({ unique: true })
  // bookingItemId: string;

  // @OneToOne(() => BookingItem, "review", { onDelete: 'CASCADE' })
  // @JoinColumn({ name: 'bookingItemId' })
  // bookingItem: BookingItem;
  // =========================================================

  // Relasi langsung ke Gear/Service tetap ada
  @Column({ nullable: true })
  gearId: string;
  @ManyToOne(() => Gear, (gear) => gear.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gearId' })
  gear: Gear;

  @Column({ nullable: true })
  serviceId: string;
  @ManyToOne(() => Service, (service) => service.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'serviceId' })
  service: Service;

  @CreateDateColumn()
  createdAt: Date;
}