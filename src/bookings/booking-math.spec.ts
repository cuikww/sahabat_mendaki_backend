import { inclusiveDays, addDays, rangesOverlap, todayInLombok, bookingCode, uniqueTransferCode } from './booking-math';

describe('booking-math', () => {
  it('counts days inclusively', () => {
    expect(inclusiveDays('2026-01-01', '2026-01-01')).toBe(1);
    expect(inclusiveDays('2026-01-01', '2026-01-03')).toBe(3);
    expect(inclusiveDays('2026-02-27', '2026-03-01')).toBe(3);
    expect(() => inclusiveDays('2026-01-03', '2026-01-01')).toThrow();
  });

  it('adds days across months', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-01-10', 0)).toBe('2026-01-10');
  });

  it('detects overlapping inclusive ranges', () => {
    expect(rangesOverlap('2026-01-01', '2026-01-03', '2026-01-03', '2026-01-05')).toBe(true);
    expect(rangesOverlap('2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05')).toBe(false);
  });

  it('uses WITA for today', () => {
    // 17:00 UTC is already the next day in Lombok.
    expect(todayInLombok(new Date('2026-01-01T17:00:00Z'))).toBe('2026-01-02');
  });

  it('generates codes in range', () => {
    expect(bookingCode()).toMatch(/^SM-[A-Z2-9]{6}$/);
    for (let i = 0; i < 200; i++) {
      const c = uniqueTransferCode();
      expect(c).toBeGreaterThanOrEqual(101);
      expect(c).toBeLessThanOrEqual(999);
    }
  });
});
