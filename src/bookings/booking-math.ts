// Pure date/money helpers for bookings. Dates are calendar strings (YYYY-MM-DD).

const DAY_MS = 24 * 60 * 60 * 1000;
const toUtc = (d: string) => Date.parse(`${d}T00:00:00Z`);

// Rental days counted inclusively: 2026-01-01..2026-01-03 = 3 days.
export function inclusiveDays(start: string, end: string): number {
  const diff = (toUtc(end) - toUtc(start)) / DAY_MS;
  if (Number.isNaN(diff)) throw new Error('Invalid date');
  if (diff < 0) throw new Error('End date is before start date');
  return diff + 1;
}

export function addDays(date: string, days: number): string {
  return new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);
}

// Inclusive ranges; ISO date strings compare correctly as strings.
export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

// "Today" in Lombok (WITA, UTC+8), so bookings can't start in the past locally.
export function todayInLombok(now = new Date()): string {
  return new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Short booking reference without look-alike characters (0/O, 1/I).
export function bookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `SM-${s}`;
}

// 3-digit unique transfer code (101..999).
export function uniqueTransferCode(): number {
  return 101 + Math.floor(Math.random() * 899);
}
