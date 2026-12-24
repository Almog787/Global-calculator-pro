import { describe, it, expect } from 'vitest';
import {
  calculateWorkdaysBreakdown,
  getCountryConfig,
  getDefaultHolidayCountry,
  getPublicHolidaysInRange,
} from './holidays';

describe('holidays engine (commenthol/date-holidays)', () => {
  it('computes net working days excluding regional weekends and public holidays', () => {
    const breakdown = calculateWorkdaysBreakdown(
      '2026-01-01',
      '2026-01-08',
      [0, 6],
      [{ date: '2026-01-01', name: "New Year's Day", type: 'public' }],
    );
    expect(breakdown.totalDays).toBe(7);
    expect(breakdown.weekdays).toBe(5);
    expect(breakdown.weekendDays).toBe(2);
    expect(breakdown.holidaysOnWeekdays).toHaveLength(1);
    expect(breakdown.workingDays).toBe(4);
  });

  it('supports Sun-Thu workweek for Israel', () => {
    const il = getCountryConfig('IL');
    expect(il.weekendDays).toEqual([5, 6]);
    expect(getDefaultHolidayCountry('he')).toBe('IL');
    const breakdown = calculateWorkdaysBreakdown('2026-03-01', '2026-03-08', il.weekendDays, []);
    expect(breakdown.totalDays).toBe(7);
    expect(breakdown.weekdays).toBe(5);
    expect(breakdown.weekendDays).toBe(2);
  });

  it('lazy-loads public holidays for IL and US within date range', async () => {
    const usHolidays = await getPublicHolidaysInRange('US', '2026-01-01', '2026-12-31');
    expect(usHolidays.length).toBeGreaterThan(5);
    expect(usHolidays.some((h) => h.date === '2026-01-01')).toBe(true);

    const noneHolidays = await getPublicHolidaysInRange('NONE', '2026-01-01', '2026-12-31');
    expect(noneHolidays).toEqual([]);
  });
});
