import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Data untuk GUIDE
  @Column({ nullable: true })
  bio: string;

  @Column({ type: 'int', nullable: true, comment: 'Experience in years' })
  experience: number;

  @Column({ type: 'jsonb', nullable: true, comment: 'Array of certification names' })
  certifications: string[];

  // Data untuk GEAR_OWNER
  @Column({ nullable: true })
  storeName: string;

  @Column({ nullable: true })
  storeAddress: string;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}