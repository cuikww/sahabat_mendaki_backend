import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum BookingStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
    COMPLETED = 'COMPLETED',
    EXPIRED = 'EXPIRED'
}

export enum BookingType {
    SERVICE = 'service',
    GEAR = 'gear'
}

@Entity('bookings')
export class Booking {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn([{ name: 'userId', referencedColumnName: 'id' }])
    user: User;

    @Column({ 
        type: 'enum',
        enum: BookingType
    })
    itemType: BookingType;

    @Column({ type: 'uuid' })
    itemId: string;

    // NOTE: We intentionally keep a polymorphic pair (itemType + itemId) without
    // DB-level foreign key constraints. PostgreSQL/TypeORM don't support conditional
    // foreign keys (same column referencing multiple tables). Creating JoinColumns
    // here to the `services` and `gear` tables caused duplicate FK constraints.
    // Resolve the referenced entity at application level depending on `itemType`.

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    totalAmount: number;

    @Column({ type: 'date' })
    startDate: Date;

    @Column({ type: 'date' })
    endDate: Date;

    @Column({ type: 'int', default: 1 })
    quantity: number;

    @Column({ type: 'int', nullable: true })
    numberOfPeople: number;

    @Column({ 
        type: 'enum',
        enum: BookingStatus,
        default: BookingStatus.PENDING
    })
    status: BookingStatus;

    @Column({ type: 'jsonb', nullable: true })
    bookingDetails: any;

    @Column({ nullable: true })
    notes: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ nullable: true })
    cancelledAt: Date;

    @Column({ nullable: true })
    completedAt: Date;
}
