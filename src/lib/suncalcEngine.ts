import * as SunCalc from 'suncalc';

export interface PresetCity {
  id: string;
  lat: number;
  lng: number;
  timezone: string;
  labels: {
    en: string;
    he: string;
    es: string;
    fr: string;
    ar: string;
    ru: string;
  };
}

export const PRESET_CITIES: PresetCity[] = [
  { id: 'tel-aviv', lat: 32.0853, lng: 34.7818, timezone: 'Asia/Jerusalem', labels: { en: 'Tel Aviv', he: 'תל אביב', es: 'Tel Aviv', fr: 'Tel Aviv', ar: 'تل أبيب', ru: 'Тель-Авив' } },
  { id: 'jerusalem', lat: 31.7683, lng: 35.2137, timezone: 'Asia/Jerusalem', labels: { en: 'Jerusalem', he: 'ירושלים', es: 'Jerusalén', fr: 'Jérusalem', ar: 'القدس', ru: 'Иерусалим' } },
  { id: 'new-york', lat: 40.7128, lng: -74.006, timezone: 'America/New_York', labels: { en: 'New York', he: 'ניו יורק', es: 'Nueva York', fr: 'New York', ar: 'نيويورك', ru: 'Нью-Йорк' } },
  { id: 'london', lat: 51.5072, lng: -0.1276, timezone: 'Europe/London', labels: { en: 'London', he: 'לונדון', es: 'Londres', fr: 'Londres', ar: 'لندن', ru: 'Лондон' } },
  { id: 'paris', lat: 48.8566, lng: 2.3522, timezone: 'Europe/Paris', labels: { en: 'Paris', he: 'פריז', es: 'París', fr: 'Paris', ar: 'باريس', ru: 'Париж' } },
  { id: 'madrid', lat: 40.4168, lng: -3.7038, timezone: 'Europe/Madrid', labels: { en: 'Madrid', he: 'מדריד', es: 'Madrid', fr: 'Madrid', ar: 'مدريد', ru: 'Мадрид' } },
  { id: 'dubai', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai', labels: { en: 'Dubai', he: 'דובאי', es: 'Dubái', fr: 'Dubaï', ar: 'دبي', ru: 'Дубай' } },
  { id: 'moscow', lat: 55.7558, lng: 37.6173, timezone: 'Europe/Moscow', labels: { en: 'Moscow', he: 'מוסקבה', es: 'Moscú', fr: 'Moscou', ar: 'موسكو', ru: 'Москва' } },
  { id: 'tokyo', lat: 35.6762, lng: 139.6503, timezone: 'Asia/Tokyo', labels: { en: 'Tokyo', he: 'טוקיו', es: 'Tokio', fr: 'Tokyo', ar: 'طوكيو', ru: 'Токио' } },
  { id: 'sydney', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney', labels: { en: 'Sydney', he: 'סידני', es: 'Sídney', fr: 'Sydney', ar: 'سيدني', ru: 'Сидней' } },
];

export type MoonPhaseKey =
  | 'new'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

export interface SunMoonSnapshot {
  sunrise: Date | null;
  sunset: Date | null;
  solarNoon: Date | null;
  dawn: Date | null;
  dusk: Date | null;
  goldenHourEnd: Date | null; // Morning golden hour end
  goldenHourStart: Date | null; // Evening golden hour start
  dayLengthHours: number;
  sunAltitudeDeg: number;
  sunAzimuthDeg: number;
  solarPanelTiltAnnual: number;
  solarPanelTiltWinter: number;
  solarPanelTiltSummer: number;
  moonIlluminationPct: number;
  moonPhase: number;
  moonPhaseKey: MoonPhaseKey;
  moonRise: Date | null;
  moonSet: Date | null;
}

export function getDefaultCityForLang(lang: string): PresetCity {
  switch (lang) {
    case 'he':
      return PRESET_CITIES[0]; // Tel Aviv
    case 'fr':
      return PRESET_CITIES[4]; // Paris
    case 'es':
      return PRESET_CITIES[5]; // Madrid
    case 'ar':
      return PRESET_CITIES[6]; // Dubai
    case 'ru':
      return PRESET_CITIES[7]; // Moscow
    default:
      return PRESET_CITIES[2]; // New York
  }
}

export function classifyMoonPhase(phase: number): MoonPhaseKey {
  if (phase < 0.03 || phase >= 0.97) return 'new';
  if (phase < 0.22) return 'waxing-crescent';
  if (phase < 0.28) return 'first-quarter';
  if (phase < 0.47) return 'waxing-gibbous';
  if (phase < 0.53) return 'full';
  if (phase < 0.72) return 'waning-gibbous';
  if (phase < 0.78) return 'last-quarter';
  return 'waning-crescent';
}

export function computeSunMoonSnapshot(
  dateIso: string,
  lat: number,
  lng: number,
  elevationMeters: number = 0,
): SunMoonSnapshot {
  const safeLat = Math.max(-89.9, Math.min(89.9, Number.isFinite(lat) ? lat : 0));
  const safeLng = Math.max(-180, Math.min(180, Number.isFinite(lng) ? lng : 0));
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dateIso || '').trim());
  const date = match
    ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0))
    : new Date();

  const times = SunCalc.getTimes(date, safeLat, safeLng, elevationMeters);
  const solarNoonPos = SunCalc.getPosition(times.solarNoon || date, safeLat, safeLng);
  const moonIllum = SunCalc.getMoonIllumination(date);
  const moonTimes = SunCalc.getMoonTimes(date, safeLat, safeLng);

  const dayLengthMs =
    times.sunrise && times.sunset && Number.isFinite(times.sunset.getTime()) && Number.isFinite(times.sunrise.getTime())
      ? Math.max(0, times.sunset.getTime() - times.sunrise.getTime())
      : 0;

  const absLat = Math.abs(safeLat);
  const round1 = (v: number) => Math.round(v * 10) / 10;

  return {
    sunrise: times.sunrise,
    sunset: times.sunset,
    solarNoon: times.solarNoon,
    dawn: times.dawn,
    dusk: times.dusk,
    goldenHourEnd: times.goldenHourEnd,
    goldenHourStart: times.goldenHour,
    dayLengthHours: round1(dayLengthMs / (1000 * 60 * 60)),
    // suncalc v2 returns degrees directly
    sunAltitudeDeg: round1(solarNoonPos.altitude),
    sunAzimuthDeg: round1(((solarNoonPos.azimuth % 360) + 360) % 360),
    solarPanelTiltAnnual: round1(absLat * 0.87),
    solarPanelTiltWinter: round1(Math.min(75, absLat + 15)),
    solarPanelTiltSummer: round1(Math.max(5, absLat - 15)),
    moonIlluminationPct: Math.round(moonIllum.fraction * 100),
    moonPhase: moonIllum.phase,
    moonPhaseKey: classifyMoonPhase(moonIllum.phase),
    moonRise: moonTimes.rise || null,
    moonSet: moonTimes.set || null,
  };
}

export function formatTimeInZone(date: Date | null | undefined, timezone: string, locale: string = 'en-US'): string {
  if (!date || !Number.isFinite(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}
