import { DateTz } from '@lbd-sh/date-tz';
import { RRuleTemporal, type Freq, type Weekday } from 'rrule-temporal';
import { Temporal } from 'temporal-polyfill';

export interface CityTimezonePreset {
  id: string;
  tz: string;
  label: string;
  region: string;
}

export const POPULAR_TIMEZONES: CityTimezonePreset[] = [
  { id: 'tlv', tz: 'Asia/Jerusalem', label: 'Tel Aviv / Jerusalem', region: 'Middle East' },
  { id: 'nyc', tz: 'America/New_York', label: 'New York (ET)', region: 'North America' },
  { id: 'sf', tz: 'America/Los_Angeles', label: 'San Francisco / LA (PT)', region: 'North America' },
  { id: 'lon', tz: 'Europe/London', label: 'London (GMT/BST)', region: 'Europe' },
  { id: 'ber', tz: 'Europe/Berlin', label: 'Berlin / Paris (CET)', region: 'Europe' },
  { id: 'dxb', tz: 'Asia/Dubai', label: 'Dubai (GST)', region: 'Middle East' },
  { id: 'sgp', tz: 'Asia/Singapore', label: 'Singapore (SGT)', region: 'Asia' },
  { id: 'tyo', tz: 'Asia/Tokyo', label: 'Tokyo (JST)', region: 'Asia' },
  { id: 'syd', tz: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)', region: 'Oceania' },
  { id: 'sao', tz: 'America/Sao_Paulo', label: 'São Paulo (BRT)', region: 'South America' },
  { id: 'utc', tz: 'UTC', label: 'UTC (Coordinated Universal)', region: 'Global' },
];

export interface CityHourSlot {
  tz: string;
  label: string;
  hour24: number;
  minute: number;
  formattedTime: string;
  formattedDate: string;
  dayShiftLabel: string;
  isDst: boolean;
  offsetHours: number;
  tier: 'core' | 'stretch' | 'off';
}

export interface OverlapSlot {
  baseHour: number;
  allCore: boolean;
  allStretchOrCore: boolean;
  coreCount: number;
  cities: CityHourSlot[];
}

export interface RecurringScheduleInput {
  startDateIso: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  baseTz: string;
  freq: Extract<Freq, 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>;
  interval: number;
  count: number;
  byDay: Weekday[];
  durationMinutes: number;
  eventTitle: string;
}

export interface ScheduledOccurrence {
  index: number;
  isoInstant: string;
  localSummary: string;
  participantTimes: Array<{ tz: string; formatted: string }>;
}

function getOffsetMinutesForTz(timestampMs: number, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(timestampMs));
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second)
  );
  return Math.round((asUtc - timestampMs) / 60000);
}

function buildDateTzAtLocalWall(dateStr: string, hour: number, minute: number, tz: string): DateTz {
  const [y, m, d] = dateStr.split('-').map(Number);
  const guessUtc = Date.UTC(y, (m || 1) - 1, d || 1, hour, minute, 0);
  const offsetMin = getOffsetMinutesForTz(guessUtc, tz);
  const correctedTs = guessUtc - offsetMin * 60000;
  // Refine once for DST boundary precision
  const refinedOffsetMin = getOffsetMinutesForTz(correctedTs, tz);
  const finalTs = guessUtc - refinedOffsetMin * 60000;
  return new DateTz(finalTs, tz);
}

export function classifyWorkTier(hour24: number): 'core' | 'stretch' | 'off' {
  if (hour24 >= 9 && hour24 < 18) return 'core';
  if ((hour24 >= 7 && hour24 < 9) || (hour24 >= 18 && hour24 < 21)) return 'stretch';
  return 'off';
}

export function computeTimezoneOverlapGrid(
  dateStr: string,
  baseTz: string,
  participantTimezones: string[],
  minute: number = 0
): OverlapSlot[] {
  const uniqueTzs = Array.from(new Set([baseTz, ...participantTimezones])).filter(Boolean);
  const slots: OverlapSlot[] = [];

  for (let h = 0; h < 24; h++) {
    const baseInstant = buildDateTzAtLocalWall(dateStr, h, minute, baseTz);
    const baseDayNumber = Date.UTC(baseInstant.year, baseInstant.month - 1, baseInstant.day);

    const cities: CityHourSlot[] = uniqueTzs.map((tz) => {
      const converted = baseInstant.cloneToTimezone(tz);
      const cityDayNumber = Date.UTC(converted.year, converted.month - 1, converted.day);
      const dayDiff = Math.round((cityDayNumber - baseDayNumber) / 86_400_000);
      const dayShiftLabel = dayDiff === 0 ? '' : dayDiff > 0 ? `+${dayDiff}d` : `${dayDiff}d`;
      const offsetHours = Number((getOffsetMinutesForTz(converted.timestamp, tz) / 60).toFixed(2));
      const formattedTime = `${String(converted.hour).padStart(2, '0')}:${String(converted.minute).padStart(2, '0')}`;
      const formattedDate = `${converted.year}-${String(converted.month).padStart(2, '0')}-${String(converted.day).padStart(2, '0')}`;
      const preset = POPULAR_TIMEZONES.find((p) => p.tz === tz);

      return {
        tz,
        label: preset ? preset.label : tz,
        hour24: converted.hour,
        minute: converted.minute,
        formattedTime,
        formattedDate,
        dayShiftLabel,
        isDst: converted.isDst,
        offsetHours,
        tier: classifyWorkTier(converted.hour),
      };
    });

    const coreCount = cities.filter((c) => c.tier === 'core').length;
    const allCore = cities.every((c) => c.tier === 'core');
    const allStretchOrCore = cities.every((c) => c.tier !== 'off');

    slots.push({
      baseHour: h,
      allCore,
      allStretchOrCore,
      coreCount,
      cities,
    });
  }

  return slots;
}

export function generateRecurringOccurrences(
  input: RecurringScheduleInput,
  participantTimezones: string[]
): { rruleString: string; occurrences: ScheduledOccurrence[]; icsContent: string } {
  const safeCount = Math.max(1, Math.min(36, Math.round(input.count || 8)));
  const safeInterval = Math.max(1, Math.min(52, Math.round(input.interval || 1)));
  const [y, m, d] = input.startDateIso.split('-').map(Number);
  const [hh, mm] = input.startTime.split(':').map(Number);

  const dtstart = Temporal.ZonedDateTime.from({
    year: y || 2026,
    month: m || 1,
    day: d || 1,
    hour: Number.isFinite(hh) ? hh : 10,
    minute: Number.isFinite(mm) ? mm : 0,
    second: 0,
    timeZone: input.baseTz || 'UTC',
  });

  const rule = new RRuleTemporal({
    freq: input.freq,
    interval: safeInterval,
    count: safeCount,
    ...(input.freq === 'WEEKLY' && input.byDay.length > 0 ? { byDay: input.byDay } : {}),
    dtstart,
    temporal: Temporal,
  });

  const allOccurrences = rule.all();
  const uniqueTzs = Array.from(new Set([input.baseTz, ...participantTimezones])).filter(Boolean);

  const occurrences: ScheduledOccurrence[] = allOccurrences.map((zdt, idx) => {
    const ms = zdt.epochMilliseconds;
    const participantTimes = uniqueTzs.map((tz) => {
      const converted = zdt.withTimeZone(tz);
      const formatted = `${converted.year}-${String(converted.month).padStart(2, '0')}-${String(
        converted.day
      ).padStart(2, '0')} ${String(converted.hour).padStart(2, '0')}:${String(
        converted.minute
      ).padStart(2, '0')}`;
      return { tz, formatted };
    });
    return {
      index: idx + 1,
      isoInstant: new Date(ms).toISOString(),
      localSummary: participantTimes[0]?.formatted || zdt.toString(),
      participantTimes,
    };
  });

  const fullRruleLines = rule.toString();
  const icsContent = buildIcsCalendarFile({
    summary: input.eventTitle || 'GlobalCalc Pro Recurring Meeting',
    dtstart,
    rruleBlock: fullRruleLines,
    durationMinutes: Math.max(15, Math.min(480, input.durationMinutes || 45)),
  });

  return {
    rruleString: fullRruleLines,
    occurrences,
    icsContent,
  };
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function buildIcsCalendarFile(params: {
  summary: string;
  dtstart: Temporal.ZonedDateTime;
  rruleBlock: string;
  durationMinutes: number;
}): string {
  const dtEnd = params.dtstart.add({ minutes: params.durationMinutes });
  const formatUtcStamp = (z: Temporal.ZonedDateTime) => {
    const utc = z.withTimeZone('UTC');
    return `${utc.year}${String(utc.month).padStart(2, '0')}${String(utc.day).padStart(2, '0')}T${String(
      utc.hour
    ).padStart(2, '0')}${String(utc.minute).padStart(2, '0')}${String(utc.second).padStart(2, '0')}Z`;
  };
  const dtstartUtc = formatUtcStamp(params.dtstart);
  const dtendUtc = formatUtcStamp(dtEnd);
  const nowStamp = formatUtcStamp(
    Temporal.Now.zonedDateTimeISO('UTC')
  );
  const rruleOnly =
    params.rruleBlock
      .split(/\r?\n/)
      .find((line) => line.startsWith('RRULE:')) || 'RRULE:FREQ=WEEKLY;COUNT=8';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GlobalCalc Pro//Timezone & Recurrence Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:globalcalc-${dtstartUtc}@globalcalcpro.com`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtstartUtc}`,
    `DTEND:${dtendUtc}`,
    rruleOnly,
    `SUMMARY:${escapeIcsText(params.summary)}`,
    'DESCRIPTION:Generated client-side by GlobalCalc Pro Timezone & RRULE Planner.',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}
