import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DataSource, In, Repository } from 'typeorm';
import { Booking, BookingStatus, BookingType } from './entities/booking.entity';
import { Payment, PaymentStatus } from '../payments/entities/payment.entity';
import { CreateBookingDto, BookingItemDto, RejectPaymentDto, SubmitProofDto } from './dto/create-booking.dto';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';
import { Service } from '../services/entities/service.entity';
import { Gear } from '../gear/entities/gear.entity';
import { UserRole } from '../common/enums/user-role.enum';
import {
  addDays,
  bookingCode,
  inclusiveDays,
  rangesOverlap,
  todayInLombok,
  uniqueTransferCode,
} from './booking-math';

const ACTIVE = [BookingStatus.PENDING, BookingStatus.CONFIRMED];
const PAID = [BookingStatus.CONFIRMED, BookingStatus.COMPLETED];
const HOUR = 60 * 60 * 1000;

type Variant = { name: string; options: string[] };

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private bookings: Repository<Booking>,
    @InjectRepository(Payment) private payments: Repository<Payment>,
    @InjectRepository(Service) private services: Repository<Service>,
    @InjectRepository(Gear) private gear: Repository<Gear>,
    @InjectRepository(Profile) private profiles: Repository<Profile>,
    private dataSource: DataSource,
    private config: ConfigService,
  ) {}

  // ---------------------------------------------------------------- create

  async create(dto: CreateBookingDto, user: User) {
    if (user.role !== UserRole.CUSTOMER) {
      throw new ForbiddenException('Hanya akun pendaki yang bisa membuat pesanan.');
    }
    const start = dto.startDate;
    if (start < todayInLombok()) throw new BadRequestException('Tanggal mulai sudah lewat.');

    const draft =
      dto.itemType === BookingType.SERVICE
        ? await this.draftService(dto, start)
        : await this.draftGear(dto, start);

    const profile = await this.profiles.findOne({ where: { user: { id: draft.providerId } } });
    if (!profile?.bankAccountNumber || !profile.bankName || !profile.bankAccountHolder) {
      throw new BadRequestException('Mitra ini belum mengatur rekening pembayaran. Coba lagi nanti.');
    }

    const hours = Number(this.config.get('PAYMENT_WINDOW_HOURS') ?? 24);
    const code = uniqueTransferCode();

    const saved = await this.dataSource.transaction(async (m) => {
      const booking = await m.save(
        m.create(Booking, {
          ...draft,
          code: bookingCode(),
          userId: user.id,
          itemType: dto.itemType,
          itemId: dto.itemId,
          startDate: start,
          notes: dto.notes?.trim() || null,
          status: BookingStatus.PENDING,
        }),
      );
      await m.save(
        m.create(Payment, {
          bookingId: booking.id,
          amount: draft.totalAmount,
          uniqueCode: code,
          transferAmount: draft.totalAmount + code,
          status: PaymentStatus.AWAITING_TRANSFER,
          destBankName: profile.bankName!,
          destAccountNumber: profile.bankAccountNumber!,
          destAccountHolder: profile.bankAccountHolder!,
          expiresAt: new Date(Date.now() + hours * HOUR),
        }),
      );
      return booking;
    });

    return this.findOneFor(saved.id, user);
  }

  private async draftService(dto: CreateBookingDto, start: string) {
    const svc = await this.services.findOne({ where: { id: dto.itemId } });
    if (!svc) throw new NotFoundException('Paket trip tidak ditemukan.');

    const people = dto.numberOfPeople ?? 1;
    if (people > svc.maxGroupSize) {
      throw new BadRequestException(`Maksimal ${svc.maxGroupSize} orang untuk paket ini.`);
    }
    const days = Math.max(1, svc.duration ?? 1);
    const end = addDays(start, days - 1);

    // A guide can only lead one trip at a time.
    const clash = await this.bookings.find({
      where: { providerId: svc.guideId, itemType: BookingType.SERVICE, status: In(ACTIVE) },
      select: ['startDate', 'endDate'],
    });
    if (clash.some((b) => rangesOverlap(start, end, b.startDate, b.endDate))) {
      throw new BadRequestException('Guide sudah memiliki jadwal di tanggal tersebut. Pilih tanggal lain.');
    }

    const participants = this.checkVariants(svc.variants, dto.items, people, 'Peserta');
    return {
      providerId: svc.guideId,
      endDate: end,
      quantity: 1,
      numberOfPeople: people,
      totalAmount: Number(svc.price),
      bookingDetails: {
        itemName: svc.title,
        location: svc.location,
        durationDays: days,
        packagePrice: Number(svc.price),
        maxGroupSize: svc.maxGroupSize,
        participants,
      },
    };
  }

  private async draftGear(dto: CreateBookingDto, start: string) {
    const g = await this.gear.findOne({ where: { id: dto.itemId } });
    if (!g) throw new NotFoundException('Alat tidak ditemukan.');
    if (!dto.endDate) throw new BadRequestException('Tanggal selesai wajib diisi.');

    let days: number;
    try {
      days = inclusiveDays(start, dto.endDate);
    } catch {
      throw new BadRequestException('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    if (days > 30) throw new BadRequestException('Maksimal sewa 30 hari.');

    const qty = dto.quantity ?? 1;
    // ponytail: check-then-insert, not locked; two simultaneous bookings can oversell the last unit.
    const available = g.stock - (await this.bookedUnits(g.id, start, dto.endDate));
    if (qty > available) {
      throw new BadRequestException(
        available > 0
          ? `Stok tersisa ${available} unit untuk tanggal tersebut.`
          : 'Stok habis untuk tanggal tersebut.',
      );
    }

    const units = this.checkVariants(g.variants, dto.items, qty, 'Unit');
    const price = Number(g.rentalPricePerDay);
    return {
      providerId: g.ownerId,
      endDate: dto.endDate,
      quantity: qty,
      numberOfPeople: null,
      totalAmount: price * days * qty,
      bookingDetails: {
        itemName: g.name,
        category: g.category,
        durationDays: days,
        pricePerDay: price,
        units,
      },
    };
  }

  async bookedUnits(gearId: string, start: string, end: string): Promise<number> {
    const rows = await this.bookings.find({
      where: { itemId: gearId, itemType: BookingType.GEAR, status: In(ACTIVE) },
      select: ['startDate', 'endDate', 'quantity'],
    });
    return rows
      .filter((b) => rangesOverlap(start, end, b.startDate, b.endDate))
      .reduce((sum, b) => sum + b.quantity, 0);
  }

  // Each unit/participant must pick one valid option for every variant.
  private checkVariants(variants: Variant[] | null, items: BookingItemDto[] | undefined, count: number, label: string) {
    if (!variants?.length) return [];
    if (!items || items.length !== count) {
      throw new BadRequestException(`Pilih varian untuk setiap ${label.toLowerCase()} (${count}).`);
    }
    return items.map((item, i) => {
      const picked = item.selectedVariants ?? [];
      for (const v of variants) {
        const sel = picked.find((p) => p.variantName === v.name);
        if (!sel || !v.options.includes(sel.selectedOption)) {
          throw new BadRequestException(`${label} ${i + 1}: pilih ${v.name}.`);
        }
      }
      return { index: i + 1, selectedVariants: picked.filter((p) => variants.some((v) => v.name === p.variantName)) };
    });
  }

  // ------------------------------------------------------------------ read

  // Lazily expire unpaid bookings; cheaper than a cron on serverless.
  async expireOverdue() {
    const res = await this.payments
      .createQueryBuilder()
      .update(Payment)
      .set({ status: PaymentStatus.EXPIRED })
      .where('status IN (:...s)', { s: [PaymentStatus.AWAITING_TRANSFER, PaymentStatus.REJECTED] })
      .andWhere('"expiresAt" < now()')
      .returning(['bookingId'])
      .execute();
    const ids = (res.raw as { bookingId: string }[]).map((r) => r.bookingId);
    if (ids.length) {
      await this.bookings.update({ id: In(ids), status: BookingStatus.PENDING }, { status: BookingStatus.EXPIRED });
    }
  }

  async findMine(user: User) {
    await this.expireOverdue();
    const rows = await this.bookings.find({
      where: { userId: user.id },
      relations: ['provider', 'provider.profile'],
      order: { createdAt: 'DESC' },
    });
    return this.hydrate(rows);
  }

  async findIncoming(user: User, status?: string) {
    this.assertProvider(user);
    await this.expireOverdue();
    const rows = await this.bookings.find({
      where: { providerId: user.id },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    const data = await this.hydrate(rows, true);
    if (!status || status === 'ALL') return data;
    if (status === 'WAITING_VERIFICATION') return data.filter((d) => d.payment?.status === status);
    return data.filter((d) => d.status === status);
  }

  async findOneFor(id: string, user: User) {
    await this.expireOverdue();
    const booking = await this.bookings.findOne({
      where: { id },
      relations: ['user', 'provider', 'provider.profile'],
    });
    if (!booking || (booking.userId !== user.id && booking.providerId !== user.id)) {
      throw new NotFoundException('Pesanan tidak ditemukan.');
    }
    const [row] = await this.hydrate([booking], booking.providerId === user.id);
    return { ...row, viewerRole: booking.providerId === user.id ? 'provider' : 'customer' };
  }

  // Attaches payment + item summary, and only the contact details the viewer may see.
  private async hydrate(rows: Booking[], asProvider = false) {
    if (!rows.length) return [];
    const ids = rows.map((b) => b.id);
    const svcIds = rows.filter((b) => b.itemType === BookingType.SERVICE).map((b) => b.itemId);
    const gearIds = rows.filter((b) => b.itemType === BookingType.GEAR).map((b) => b.itemId);
    const [payments, svcs, gears] = await Promise.all([
      this.payments.find({ where: { bookingId: In(ids) } }),
      svcIds.length ? this.services.find({ where: { id: In(svcIds) } }) : ([] as Service[]),
      gearIds.length ? this.gear.find({ where: { id: In(gearIds) } }) : ([] as Gear[]),
    ]);

    return rows.map((b) => {
      const payment = payments.find((p) => p.bookingId === b.id) ?? null;
      const svc = svcs.find((s) => s.id === b.itemId);
      const g = gears.find((x) => x.id === b.itemId);
      const item = svc
        ? { id: svc.id, title: svc.title, subtitle: svc.location, image: svc.images?.[0]?.url ?? null }
        : g
          ? { id: g.id, title: g.name, subtitle: g.category, image: g.images?.[0]?.url ?? null }
          : { id: b.itemId, title: b.bookingDetails?.itemName ?? 'Item dihapus', subtitle: null, image: null };

      const paid = PAID.includes(b.status);
      const { user, provider, ...rest } = b;
      return {
        ...rest,
        item,
        payment,
        customer: asProvider && user
          ? { id: user.id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber }
          : undefined,
        provider: !asProvider && provider
          ? {
              id: provider.id,
              fullName: provider.fullName,
              storeName: provider.profile?.storeName ?? null,
              baseLocation: provider.profile?.baseLocation ?? null,
              // Contact details are revealed once the transfer is verified.
              phoneNumber: paid ? provider.phoneNumber : null,
            }
          : undefined,
      };
    });
  }

  // ------------------------------------------------------------- lifecycle

  private async loadOwned(id: string, user: User, as: 'customer' | 'provider') {
    await this.expireOverdue();
    const booking = await this.bookings.findOne({ where: { id } });
    const owner = as === 'customer' ? booking?.userId : booking?.providerId;
    if (!booking || owner !== user.id) throw new NotFoundException('Pesanan tidak ditemukan.');
    const payment = await this.payments.findOne({ where: { bookingId: id } });
    if (!payment) throw new NotFoundException('Data pembayaran tidak ditemukan.');
    return { booking, payment };
  }

  async submitProof(id: string, user: User, dto: SubmitProofDto) {
    const { booking, payment } = await this.loadOwned(id, user, 'customer');
    if (![PaymentStatus.AWAITING_TRANSFER, PaymentStatus.REJECTED].includes(payment.status)) {
      throw new BadRequestException('Bukti transfer tidak bisa dikirim untuk status ini.');
    }
    // Only accept files uploaded through our signed-upload endpoint for this user.
    const base = this.config.get<string>('SUPABASE_URL');
    const bucket = this.config.get<string>('STORAGE_BUCKET') ?? 'sahabat-mendaki';
    const prefix = `${base}/storage/v1/object/public/${bucket}/proofs/${user.id}/`;
    if (base && !dto.proofUrl.startsWith(prefix)) {
      throw new BadRequestException('File bukti transfer tidak valid. Unggah ulang lewat formulir.');
    }
    if (dto.transferDate > todayInLombok()) {
      throw new BadRequestException('Tanggal transfer tidak boleh di masa depan.');
    }

    Object.assign(payment, {
      proofUrl: dto.proofUrl,
      senderBankName: dto.senderBankName.trim(),
      senderAccountName: dto.senderAccountName.trim(),
      transferredAt: new Date(`${dto.transferDate}T12:00:00+08:00`),
      submittedAt: new Date(),
      rejectionReason: null,
      status: PaymentStatus.WAITING_VERIFICATION,
    });
    await this.payments.save(payment);
    return this.findOneFor(booking.id, user);
  }

  async verify(id: string, user: User) {
    const { booking, payment } = await this.loadOwned(id, user, 'provider');
    if (payment.status !== PaymentStatus.WAITING_VERIFICATION) {
      throw new BadRequestException('Tidak ada bukti transfer yang menunggu verifikasi.');
    }
    await this.dataSource.transaction(async (m) => {
      await m.update(Payment, payment.id, {
        status: PaymentStatus.VERIFIED,
        verifiedAt: new Date(),
        verifiedById: user.id,
      });
      await m.update(Booking, booking.id, { status: BookingStatus.CONFIRMED });
    });
    return this.findOneFor(booking.id, user);
  }

  async reject(id: string, user: User, dto: RejectPaymentDto) {
    const { booking, payment } = await this.loadOwned(id, user, 'provider');
    if (payment.status !== PaymentStatus.WAITING_VERIFICATION) {
      throw new BadRequestException('Tidak ada bukti transfer yang menunggu verifikasi.');
    }
    // Give the customer at least 12 hours to re-upload.
    const minDeadline = new Date(Date.now() + 12 * HOUR);
    await this.payments.update(payment.id, {
      status: PaymentStatus.REJECTED,
      rejectionReason: dto.reason.trim(),
      expiresAt: payment.expiresAt > minDeadline ? payment.expiresAt : minDeadline,
    });
    return this.findOneFor(booking.id, user);
  }

  async cancel(id: string, user: User) {
    await this.expireOverdue();
    const booking = await this.bookings.findOne({ where: { id } });
    if (!booking || (booking.userId !== user.id && booking.providerId !== user.id)) {
      throw new NotFoundException('Pesanan tidak ditemukan.');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Hanya pesanan yang belum terkonfirmasi yang bisa dibatalkan.');
    }
    await this.dataSource.transaction(async (m) => {
      await m.update(Booking, id, { status: BookingStatus.CANCELLED, cancelledAt: new Date() });
      await m.update(Payment, { bookingId: id }, { status: PaymentStatus.CANCELLED });
    });
    return this.findOneFor(id, user);
  }

  async complete(id: string, user: User) {
    const { booking } = await this.loadOwned(id, user, 'provider');
    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException('Hanya pesanan terkonfirmasi yang bisa diselesaikan.');
    }
    await this.bookings.update(id, { status: BookingStatus.COMPLETED, completedAt: new Date() });
    return this.findOneFor(id, user);
  }

  // -------------------------------------------------------------- cashflow

  async cashflow(user: User) {
    this.assertProvider(user);
    await this.expireOverdue();
    const rows = await this.bookings.find({
      where: { providerId: user.id },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    const payments = rows.length
      ? await this.payments.find({ where: { bookingId: In(rows.map((r) => r.id)) } })
      : [];
    const payOf = (id: string) => payments.find((p) => p.bookingId === id);

    let totalRevenue = 0;
    let awaitingVerification = 0;
    let awaitingTransfer = 0;
    const monthly = new Map<string, number>();
    // Last 6 months, oldest first, so the chart has no gaps.
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      monthly.set(d.toISOString().slice(0, 7), 0);
    }

    for (const b of rows) {
      const p = payOf(b.id);
      if (PAID.includes(b.status)) {
        totalRevenue += b.totalAmount;
        const key = (p?.verifiedAt ?? b.createdAt).toISOString().slice(0, 7);
        if (monthly.has(key)) monthly.set(key, monthly.get(key)! + b.totalAmount);
      } else if (b.status === BookingStatus.PENDING) {
        if (p?.status === PaymentStatus.WAITING_VERIFICATION) awaitingVerification += b.totalAmount;
        else awaitingTransfer += b.totalAmount;
      }
    }

    return {
      totalRevenue,
      awaitingVerification,
      awaitingTransfer,
      totalBookings: rows.length,
      completedBookings: rows.filter((b) => b.status === BookingStatus.COMPLETED).length,
      monthly: [...monthly].map(([month, revenue]) => ({ month, revenue })),
      recentTransactions: rows.slice(0, 20).map((b) => ({
        id: b.id,
        code: b.code,
        date: b.createdAt,
        customerName: b.user?.fullName ?? '-',
        itemName: b.bookingDetails?.itemName ?? 'Item',
        amount: b.totalAmount,
        status: b.status,
        paymentStatus: payOf(b.id)?.status ?? null,
      })),
    };
  }

  private assertProvider(user: User) {
    if (user.role !== UserRole.GUIDE && user.role !== UserRole.GEAR_OWNER) {
      throw new ForbiddenException('Khusus akun mitra.');
    }
  }
}
