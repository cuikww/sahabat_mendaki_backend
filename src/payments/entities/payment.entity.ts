import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';

export enum PaymentStatus {
    PENDING = 'PENDING',
    AUTHORIZED = 'AUTHORIZED',
    CAPTURED = 'CAPTURED',
    SETTLED = 'SETTLED',
    DENIED = 'DENIED',
    EXPIRED = 'EXPIRED',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
    PARTIAL_REFUNDED = 'PARTIAL_REFUNDED',
    CANCELLED = 'CANCELLED'
}

@Entity('payments')
export class Payment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    bookingId: string;

    @ManyToOne(() => Booking)
    @JoinColumn({ name: 'bookingId' })
    booking: Booking;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({ length: 3, default: 'IDR' })
    currency: string;

    @Column({ 
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    })
    status: PaymentStatus;

    @Column({ nullable: true })
    midtransOrderId: string;

    @Column({ nullable: true })
    midtransTransactionId: string;

    @Column({ type: 'jsonb', nullable: true })
    paymentDetails: any;

    @Column({ nullable: true })
    paymentMethod: string;

    @Column({ nullable: true })
    failureReason: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ nullable: true })
    expiresAt: Date;
}