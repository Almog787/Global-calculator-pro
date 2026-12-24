import { describe, it, expect } from 'vitest';
import {
  PRESET_CITIES,
  classifyMoonPhase,
  computeSunMoonSnapshot,
  formatTimeInZone,
} from './suncalcEngine';

describe('suncalcEngine (mourner/suncalc)', () => {
  it('computes realistic daylight, solar angles, and moon illumination for Tel Aviv', () => {
    const snap = computeSunMoonSnapshot('2026-12-24', 32.0853, 34.7818);
    expect(snap.dayLengthHours).toBeGreaterThan(9.5);
    expect(snap.dayLengthHours).toBeLessThan(11.0);
    expect(snap.sunAltitudeDeg).toBeGreaterThan(30);
    expect(snap.sunAltitudeDeg).toBeLessThan(40);
    expect(snap.moonIlluminationPct).toBeGreaterThanOrEqual(0);
    expect(snap.moonIlluminationPct).toBeLessThanOrEqual(100);
    expect(snap.solarPanelTiltWinter).toBeGreaterThan(snap.solarPanelTiltSummer);
    expect(formatTimeInZone(snap.sunrise, 'Asia/Jerusalem', 'en-US')).toMatch(/^\d{2}:\d{2}$/);
  });

  it('classifies moon phases accurately across full cycle', () => {
    expect(classifyMoonPhase(0.01)).toBe('new');
    expect(classifyMoonPhase(0.25)).toBe('first-quarter');
    expect(classifyMoonPhase(0.5)).toBe('full');
    expect(classifyMoonPhase(0.75)).toBe('last-quarter');
    expect(classifyMoonPhase(0.99)).toBe('new');
    expect(PRESET_CITIES.length).toBeGreaterThanOrEqual(8);
  });
});
