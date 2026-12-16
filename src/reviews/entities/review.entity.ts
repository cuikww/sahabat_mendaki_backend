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

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('int')
  rating: number; // 1-5

  @Column('text', { nullable: true })
  comment: string;

  // Siapa yang me-review
  @Column({ type: 'uuid', nullable: true })
  reviewerId: string;
  @ManyToOne(() => User, (user) => user.reviewsGiven, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewerId' })
  reviewer: User;

  @Column({ type: 'uuid', nullable: true })
  gearId: string;
  @ManyToOne(() => Gear, (gear) => gear.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gearId' })
  gear: Gear;

  @Column({ type: 'uuid', nullable: true })
  serviceId: string;
  @ManyToOne(() => Service, (service) => service.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'serviceId' })
  service: Service;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}