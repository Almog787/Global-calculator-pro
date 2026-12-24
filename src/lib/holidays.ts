export interface HolidayEntry {
  date: string; // YYYY-MM-DD
  name: string;
  type: string;
}

export interface HolidayCountryOption {
  code: string;
  timezone: string;
  weekendDays: number[]; // JS getUTCDay(): 0=Sun, 5=Fri, 6=Sat
  labels: {
    en: string;
    he: string;
    es: string;
    fr: string;
    ar: string;
    ru: string;
  };
}

export const HOLIDAY_COUNTRIES: HolidayCountryOption[] = [
  {
    code: 'NONE',
    timezone: 'UTC',
    weekendDays: [0, 6],
    labels: {
      en: 'No holiday exclusion',
      he: 'ללא ניכוי חגים',
      es: 'Sin excluir festivos',
      fr: 'Sans jours fériés',
      ar: 'بدون استثناء العطلات',
      ru: 'Без учёта праздников',
    },
  },
  {
    code: 'IL',
    timezone: 'Asia/Jerusalem',
    weekendDays: [5, 6],
    labels: { en: 'Israel', he: 'ישראל', es: 'Israel', fr: 'Israël', ar: 'إسرائيل', ru: 'Израиль' },
  },
  {
    code: 'US',
    timezone: 'America/New_York',
    weekendDays: [0, 6],
    labels: { en: 'United States', he: 'ארצות הברית', es: 'Estados Unidos', fr: 'États-Unis', ar: 'الولايات المتحدة', ru: 'США' },
  },
  {
    code: 'GB',
    timezone: 'Europe/London',
    weekendDays: [0, 6],
    labels: { en: 'United Kingdom', he: 'בריטניה', es: 'Reino Unido', fr: 'Royaume-Uni', ar: 'المملكة المتحدة', ru: 'Великобритания' },
  },
  {
    code: 'FR',
    timezone: 'Europe/Paris',
    weekendDays: [0, 6],
    labels: { en: 'France', he: 'צרפת', es: 'Francia', fr: 'France', ar: 'فرنسا', ru: 'Франция' },
  },
  {
    code: 'ES',
    timezone: 'Europe/Madrid',
    weekendDays: [0, 6],
    labels: { en: 'Spain', he: 'ספרד', es: 'España', fr: 'Espagne', ar: 'إسبانيا', ru: 'Испания' },
  },
  {
    code: 'DE',
    timezone: 'Europe/Berlin',
    weekendDays: [0, 6],
    labels: { en: 'Germany', he: 'גרמניה', es: 'Alemania', fr: 'Allemagne', ar: 'ألمانيا', ru: 'Германия' },
  },
  {
    code: 'RU',
    timezone: 'Europe/Moscow',
    weekendDays: [0, 6],
    labels: { en: 'Russia', he: 'רוסיה', es: 'Rusia', fr: 'Russie', ar: 'روسيا', ru: 'Россия' },
  },
  {
    code: 'CA',
    timezone: 'America/Toronto',
    weekendDays: [0, 6],
    labels: { en: 'Canada', he: 'קנדה', es: 'Canadá', fr: 'Canada', ar: 'كندا', ru: 'Канада' },
  },
  {
    code: 'AU',
    timezone: 'Australia/Sydney',
    weekendDays: [0, 6],
    labels: { en: 'Australia', he: 'אוסטרליה', es: 'Australia', fr: 'Australie', ar: 'أستراليا', ru: 'Австралия' },
  },
  {
    code: 'SA',
    timezone: 'Asia/Riyadh',
    weekendDays: [5, 6],
    labels: { en: 'Saudi Arabia', he: 'ערב הסעודית', es: 'Arabia Saudita', fr: 'Arabie saoudite', ar: 'السعودية', ru: 'Саудовская Аравия' },
  },
  {
    code: 'AE',
    timezone: 'Asia/Dubai',
    weekendDays: [0, 6],
    labels: { en: 'United Arab Emirates', he: 'איחוד האמירויות', es: 'Emiratos Árabes', fr: 'Émirats arabes unis', ar: 'الإمارات', ru: 'ОАЭ' },
  },
];

export interface WorkdayBreakdown {
  totalDays: number;
  weekdays: number;
  workingDays: number;
  weekendDays: number;
  holidays: HolidayEntry[];
  holidaysOnWeekdays: HolidayEntry[];
}

export function getDefaultHolidayCountry(lang: string): string {
  switch (lang) {
    case 'he':
      return 'IL';
    case 'fr':
      return 'FR';
    case 'es':
      return 'ES';
    case 'ru':
      return 'RU';
    case 'ar':
      return 'SA';
    default:
      return 'US';
  }
}

export function getCountryConfig(code: string): HolidayCountryOption {
  const normalized = (code || '').toUpperCase();
  return HOLIDAY_COUNTRIES.find((c) => c.code === normalized) || HOLIDAY_COUNTRIES[0];
}

function parseIsoUtc(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dateStr || '').trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

function formatIsoUtc(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

/**
 * Lazy-loads commenthol/date-holidays so it stays outside the initial main bundle.
 */
export async function getPublicHolidaysInRange(
  countryCode: string,
  startIso: string,
  endIso: string,
): Promise<HolidayEntry[]> {
  const config = getCountryConfig(countryCode);
  if (config.code === 'NONE') return [];

  const d1 = parseIsoUtc(startIso);
  const d2 = parseIsoUtc(endIso);
  if (!d1 || !d2) return [];

  const minDate = d1 <= d2 ? d1 : d2;
  const maxDate = d1 <= d2 ? d2 : d1;
  const minIso = formatIsoUtc(minDate);
  const maxIso = formatIsoUtc(maxDate);

  const startYear = minDate.getUTCFullYear();
  const endYear = Math.min(maxDate.getUTCFullYear(), startYear + 10); // Guard huge spans

  const { default: Holidays } = await import('date-holidays');
  const hd = new Holidays(config.code);
  if (typeof hd.setTimezone === 'function') {
    hd.setTimezone(config.timezone);
  }

  const seen = new Set<string>();
  const results: HolidayEntry[] = [];

  for (let year = startYear; year <= endYear; year++) {
    const rawList = hd.getHolidays(year) || [];
    for (const item of rawList) {
      if (item.type !== 'public') continue;
      const iso = typeof item.date === 'string' ? item.date.slice(0, 10) : '';
      if (!iso || iso < minIso || iso >= maxIso) continue;
      const key = `${iso}|${item.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        date: iso,
        name: item.name,
        type: item.type,
      });
    }
  }

  return results.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Calculates total days, weekend days, weekdays, and net working days excluding public holidays.
 */
export function calculateWorkdaysBreakdown(
  startIso: string,
  endIso: string,
  weekendDays: number[] = [0, 6],
  holidays: HolidayEntry[] = [],
): WorkdayBreakdown {
  const d1 = parseIsoUtc(startIso);
  const d2 = parseIsoUtc(endIso);
  if (!d1 || !d2) {
    return {
      totalDays: 0,
      weekdays: 0,
      workingDays: 0,
      weekendDays: 0,
      holidays: [],
      holidaysOnWeekdays: [],
    };
  }

  const minDate = new Date(Math.min(d1.getTime(), d2.getTime()));
  const maxDate = new Date(Math.max(d1.getTime(), d2.getTime()));
  const totalDays = Math.round((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
  const weekendSet = new Set(weekendDays);
  const holidayByDate = new Map<string, HolidayEntry>();
  for (const h of holidays) {
    if (!holidayByDate.has(h.date)) {
      holidayByDate.set(h.date, h);
    }
  }

  let weekdays = 0;
  let weekendCount = 0;
  const holidaysOnWeekdays: HolidayEntry[] = [];

  const cur = new Date(minDate.getTime());
  while (cur < maxDate) {
    const dayOfWeek = cur.getUTCDay();
    const iso = formatIsoUtc(cur);
    if (weekendSet.has(dayOfWeek)) {
      weekendCount++;
    } else {
      weekdays++;
      const matched = holidayByDate.get(iso);
      if (matched) {
        holidaysOnWeekdays.push(matched);
      }
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }

  return {
    totalDays,
    weekdays,
    workingDays: Math.max(0, weekdays - holidaysOnWeekdays.length),
    weekendDays: weekendCount,
    holidays,
    holidaysOnWeekdays,
  };
}
