import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';

// Manual bank transfer lifecycle:
// AWAITING_TRANSFER -> (customer uploads proof) -> WAITING_VERIFICATION
//   -> VERIFIED (provider confirms)  | REJECTED (customer may re-upload)
// AWAITING_TRANSFER / REJECTED past expiresAt -> EXPIRED
export enum PaymentStatus {
  AWAITING_TRANSFER = 'AWAITING_TRANSFER',
  WAITING_VERIFICATION = 'WAITING_VERIFICATION',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

const money = {
  type: 'decimal' as const,
  precision: 12,
  scale: 2,
  transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
};

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @ManyToOne(() => Booking, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bookingId' })
  booking: Booking;

  @Column(money)
  amount: number;

  // 3-digit code added to the amount so the provider can match the mutation.
  @Column('int')
  uniqueCode: number;

  @Column(money)
  transferAmount: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.AWAITING_TRANSFER })
  status: PaymentStatus;

  // Snapshot of the provider's account at booking time.
  @Column()
  destBankName: string;

  @Column()
  destAccountNumber: string;

  @Column()
  destAccountHolder: string;

  @Column({ type: 'varchar', nullable: true })
  proofUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  senderBankName: string | null;

  @Column({ type: 'varchar', nullable: true })
  senderAccountName: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  transferredAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date | null;

  @Column({ type: 'uuid', nullable: true })
  verifiedById: string | null;

  @Column({ type: 'varchar', nullable: true })
  rejectionReason: string | null;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
