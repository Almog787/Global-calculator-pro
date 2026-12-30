import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Freq, Weekday } from 'rrule-temporal';
import { useI18n } from '../../contexts/i18n';
import {
  POPULAR_TIMEZONES,
  computeTimezoneOverlapGrid,
  generateRecurringOccurrences,
} from '../../lib/time/timezonePlanner';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { downloadZipBundle } from '../../lib/export/zipBundle';
import { Globe2, CalendarClock, Download, Share2, Check, Plus, X, FileArchive } from 'lucide-react';

const dict = {
  en: {
    title: 'World Timezone Overlap & Recurring Schedule (.ics) Planner',
    subtitle: 'Find DST-Aware Golden Meeting Windows Across Global Cities & Generate RFC 5545 Recurring Dates with One-Click Calendar Export',
    meta: '@lbd-sh/date-tz DST Engine · Temporal RFC 5545 RRULE · .ics Calendar Export · 100% Client-Side',
    hostCity: 'Organizer Timezone',
    dateLabel: 'Reference Date',
    citiesLabel: 'Team / Participant Cities',
    addCity: 'Add City',
    presetUsIl: 'Tel Aviv ↔ New York ↔ London',
    presetEuAsia: 'London ↔ Berlin ↔ Tokyo',
    presetGlobal: 'SF ↔ Tel Aviv ↔ Singapore',
    shareBtn: 'Copy Schedule Link',
    copied: 'Copied',
    overlapHeading: '24-Hour DST-Aware Meeting Overlap Matrix',
    coreLegend: 'Core Business (09:00–17:59)',
    stretchLegend: 'Stretch Hours (07–08 / 18–20)',
    offLegend: 'Off Hours (21:00–06:59)',
    bestSlot: 'Golden Overlap Hours Found',
    noAllCore: 'No all-core hour; showing best stretch overlaps',
    rruleHeading: 'Recurring Series Builder (RFC 5545 RRULE & .ics Export)',
    eventTitle: 'Event / Payment Title',
    freq: 'Frequency',
    interval: 'Interval',
    count: 'Occurrences',
    startTime: 'Start Time',
    duration: 'Duration (min)',
    weekdays: 'Repeat On Days',
    downloadIcs: 'Download .ics Calendar File',
    rruleStringLabel: 'Generated RFC 5545 Rule',
    upcomingOccurrences: 'Scheduled Dates Across Participant Timezones',
  },
  he: {
    title: 'מתכנן אזורי זמן, חפיפת פגישות ולוח מחזורי (.ics)',
    subtitle: 'מצאו שעות עבודה משותפות בין ערים בעולם (כולל שעון קיץ/חורף) וצרו סדרת פגישות או תשלומים ליומן בתקן RFC 5545',
    meta: 'מנוע המרת שעון קיץ מדויק · חוקי RRULE תקניים · ייצוא ליומן Google / Outlook · 100% בדפדפן',
    hostCity: 'אזור הזמן של המארגן',
    dateLabel: 'תאריך בדיקה',
    citiesLabel: 'ערים ומשתתפים בפגישה',
    addCity: 'הוסף עיר',
    presetUsIl: 'תל אביב ↔ ניו יורק ↔ לונדון',
    presetEuAsia: 'לונדון ↔ ברלין ↔ טוקיו',
    presetGlobal: 'סן פרנסיסקו ↔ תל אביב ↔ סינגפור',
    shareBtn: 'העתק קישור שיתוף',
    copied: 'הועתק',
    overlapHeading: 'טבלת חפיפת שעות ל־24 שעות (כולל שעון קיץ)',
    coreLegend: 'שעות עסקים (09:00–17:59)',
    stretchLegend: 'גמיש (07–08 / 18–20)',
    offLegend: 'מחוץ לשעות העבודה',
    bestSlot: 'נמצאו שעות זהב משותפות לכל הצוות',
    noAllCore: 'אין חפיפה מלאה — מסומנות השעות הגמישות המיטביות',
    rruleHeading: 'מחולל סדרה חוזרת בתקן RRULE וייצוא .ics ליומן',
    eventTitle: 'שם הפגישה / תשלום חוזר',
    freq: 'תדירות',
    interval: 'כל כמה יחידות',
    count: 'מספר מופעים',
    startTime: 'שעת התחלה',
    duration: 'משך (דקות)',
    weekdays: 'ימים בשבוע',
    downloadIcs: 'הורד קובץ יומן (.ics)',
    rruleStringLabel: 'מחרוזת RRULE תקנית',
    upcomingOccurrences: 'תאריכי המופעים המתורגמים לכל הערים',
  },
  es: {
    title: 'Planificador de Zonas Horarias y Recurrencia RRULE (.ics)',
    subtitle: 'Encuentra horas óptimas para reuniones globales con cambio horario DST y exporta series recurrentes RFC 5545 a tu calendario',
    meta: '@lbd-sh/date-tz DST · Motor Temporal RRULE · Exportación .ics · 100% en navegador',
    hostCity: 'Zona Horaria Base',
    dateLabel: 'Fecha de Referencia',
    citiesLabel: 'Ciudades Participantes',
    addCity: 'Añadir Ciudad',
    presetUsIl: 'Tel Aviv ↔ Nueva York ↔ Londres',
    presetEuAsia: 'Londres ↔ Berlín ↔ Tokio',
    presetGlobal: 'SF ↔ Tel Aviv ↔ Singapur',
    shareBtn: 'Compartir Horario',
    copied: 'Copiado',
    overlapHeading: 'Matriz de Coincidencia Horaria (24 Horas)',
    coreLegend: 'Horario Laboral (09:00–17:59)',
    stretchLegend: 'Horario Extendido (07–08 / 18–20)',
    offLegend: 'Fuera de Horario',
    bestSlot: 'Horas Óptimas Encontradas',
    noAllCore: 'Sin coincidencia plena; mostrando mejores franjas flexibles',
    rruleHeading: 'Generador de Serie Recurrente (RFC 5545 .ics)',
    eventTitle: 'Título del Evento',
    freq: 'Frecuencia',
    interval: 'Intervalo',
    count: 'Repeticiones',
    startTime: 'Hora de Inicio',
    duration: 'Duración (min)',
    weekdays: 'Días de la Semana',
    downloadIcs: 'Descargar Archivo .ics',
    rruleStringLabel: 'Regla RRULE Generada',
    upcomingOccurrences: 'Fechas Programadas en Cada Ciudad',
  },
  fr: {
    title: 'Planificateur de Fuseaux Horaires & Récurrence (.ics)',
    subtitle: 'Trouvez les créneaux optimaux entre équipes internationales avec heure d’été (DST) et exportez vos séries RFC 5545 (.ics)',
    meta: '@lbd-sh/date-tz DST · Moteur Temporal RRULE · Export .ics · 100% local',
    hostCity: 'Fuseau de l’Organisateur',
    dateLabel: 'Date de Référence',
    citiesLabel: 'Villes des Participants',
    addCity: 'Ajouter une Ville',
    presetUsIl: 'Tel Aviv ↔ New York ↔ Londres',
    presetEuAsia: 'Londres ↔ Berlin ↔ Tokyo',
    presetGlobal: 'SF ↔ Tel Aviv ↔ Singapour',
    shareBtn: 'Partager le Planning',
    copied: 'Copié',
    overlapHeading: 'Grille de Chevauchement 24h (DST inclus)',
    coreLegend: 'Heures Bureau (09h–18h)',
    stretchLegend: 'Créneau Étendu (07–09 / 18–21)',
    offLegend: 'Hors Bureau',
    bestSlot: 'Créneaux Optimaux Détectés',
    noAllCore: 'Aucun chevauchement complet ; meilleurs créneaux étendus affichés',
    rruleHeading: 'Générateur de Récurrence RFC 5545 & Export .ics',
    eventTitle: 'Titre de l’Événement',
    freq: 'Fréquence',
    interval: 'Intervalle',
    count: 'Occurrences',
    startTime: 'Heure Début',
    duration: 'Durée (min)',
    weekdays: 'Jours',
    downloadIcs: 'Télécharger .ics',
    rruleStringLabel: 'Règle RRULE RFC 5545',
    upcomingOccurrences: 'Dates Calculées par Ville',
  },
  ar: {
    title: 'مخطط المناطق الزمنية وتكرار الاجتماعات (.ics)',
    subtitle: 'اعثر على أفضل ساعات التلاقي بين المدن العالمية مع مراعاة التوقيت الصيفي وأنشئ مواعيد متكررة بتصدير .ics',
    meta: 'محرك المناطق الزمنية والتوقيت الصيفي · تكرار RFC 5545 RRULE · تصدير .ics للتقويم',
    hostCity: 'المنطقة الزمنية للمنظم',
    dateLabel: 'التاريخ المرجعي',
    citiesLabel: 'المدن المشاركة',
    addCity: 'إضافة مدينة',
    presetUsIl: 'تل أبيب ↔ نيويورك ↔ لندن',
    presetEuAsia: 'لندن ↔ برلين ↔ طوكيو',
    presetGlobal: 'سان فرانسيسكو ↔ دبي ↔ سنغافورة',
    shareBtn: 'مشاركة الرابط',
    copied: 'تم النسخ',
    overlapHeading: 'جدول تلاقي الساعات على مدار 24 ساعة',
    coreLegend: 'ساعات العمل (09:00–17:59)',
    stretchLegend: 'ساعات مرنة',
    offLegend: 'خارج الدوام',
    bestSlot: 'تم العثور على أفضل الساعات الذهبية',
    noAllCore: 'لا يوجد تطابق كامل للعمل؛ تم تمييز أفضل الأوقات المرنة',
    rruleHeading: 'منشئ المواعيد المتكررة (RFC 5545) وتصدير التقويم .ics',
    eventTitle: 'عنوان الاجتماع / الدفعة',
    freq: 'التكرار',
    interval: 'الفاصل',
    count: 'عدد التكرارات',
    startTime: 'وقت البدء',
    duration: 'المدة (دقيقة)',
    weekdays: 'أيام الأسبوع',
    downloadIcs: 'تنزيل ملف التقويم (.ics)',
    rruleStringLabel: 'قاعدة RRULE القياسية',
    upcomingOccurrences: 'المواعيد المحسوبة في كل مدينة',
  },
  ru: {
    title: 'Планировщик часовых поясов и повторяющихся встреч (.ics)',
    subtitle: 'Найдите общие рабочие часы для команд в разных часовых поясах с учетом летнего времени (DST) и экспортируйте расписание в .ics',
    meta: '@lbd-sh/date-tz с DST · Движок Temporal RRULE · Экспорт в .ics календарь · 100% в браузере',
    hostCity: 'Часовой пояс организатора',
    dateLabel: 'Опорная дата',
    citiesLabel: 'Города участников',
    addCity: 'Добавить город',
    presetUsIl: 'Тель-Авив ↔ Нью-Йорк ↔ Лондон',
    presetEuAsia: 'Лондон ↔ Берлин ↔ Токио',
    presetGlobal: 'SF ↔ Тель-Авив ↔ Сингапур',
    shareBtn: 'Ссылка на график',
    copied: 'Скопировано',
    overlapHeading: 'Матрица пересечения рабочих часов (24 часа, DST)',
    coreLegend: 'Рабочие (09:00–17:59)',
    stretchLegend: 'Гибкие (07–09 / 18–21)',
    offLegend: 'Нерабочие',
    bestSlot: 'Найдены оптимальные слоты',
    noAllCore: 'Полного пересечения нет — показаны лучшие гибкие часы',
    rruleHeading: 'Генератор повторений RFC 5545 RRULE и экспорт .ics',
    eventTitle: 'Название встречи / платежа',
    freq: 'Частота',
    interval: 'Интервал',
    count: 'Кол-во встреч',
    startTime: 'Время начала',
    duration: 'Длительность (мин)',
    weekdays: 'Дни недели',
    downloadIcs: 'Скачать файл календаря (.ics)',
    rruleStringLabel: 'Сгенерированное правило RRULE',
    upcomingOccurrences: 'Расписание дат по всем часовым поясам',
  },
};

const WEEKDAY_CODES: Weekday[] = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

interface TimezoneSnapshot {
  baseTz?: string;
  cities?: string[];
  dateStr?: string;
  freq?: Extract<Freq, 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>;
  interval?: number;
  count?: number;
  startTime?: string;
  eventTitle?: string;
}

export default function TimezoneMeetingPlanner() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const [searchParams] = useSearchParams();

  const decoded = useMemo(
    () => decodeCompressedState<TimezoneSnapshot>(searchParams.get('z')),
    [searchParams]
  );

  const [baseTz, setBaseTz] = useState(decoded?.baseTz || 'Asia/Jerusalem');
  const [cities, setCities] = useState<string[]>(
    Array.isArray(decoded?.cities) && decoded.cities.length > 0
      ? decoded.cities
      : ['America/New_York', 'Europe/London']
  );
  const [dateStr, setDateStr] = useState(decoded?.dateStr || '2026-06-15');
  const [cityToAdd, setCityToAdd] = useState('Europe/Berlin');

  const [eventTitle, setEventTitle] = useState(decoded?.eventTitle || 'Global Product Sync');
  const [freq, setFreq] = useState<Extract<Freq, 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>>(
    decoded?.freq || 'WEEKLY'
  );
  const [interval, setInterval] = useState(decoded?.interval || 1);
  const [count, setCount] = useState(decoded?.count || 6);
  const [startTime, setStartTime] = useState(decoded?.startTime || '16:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [byDay, setByDay] = useState<Weekday[]>(['MO', 'TH']);
  const [copied, setCopied] = useState(false);

  const overlapGrid = useMemo(
    () => computeTimezoneOverlapGrid(dateStr, baseTz, cities),
    [dateStr, baseTz, cities]
  );

  const goldenCount = overlapGrid.filter((s) => s.allCore).length;

  const recurrence = useMemo(
    () =>
      generateRecurringOccurrences(
        {
          startDateIso: dateStr,
          startTime,
          baseTz,
          freq,
          interval,
          count,
          byDay,
          durationMinutes,
          eventTitle,
        },
        cities
      ),
    [dateStr, startTime, baseTz, freq, interval, count, byDay, durationMinutes, eventTitle, cities]
  );

  const handleToggleDay = (day: Weekday) => {
    setByDay((prev) =>
      prev.includes(day) ? (prev.length > 1 ? prev.filter((d) => d !== day) : prev) : [...prev, day]
    );
  };

  const handleDownloadIcs = () => {
    const blob = new Blob([recurrence.icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recurring-schedule.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    const shareUrl = buildCompressedShareUrl(window.location.href, {
      baseTz,
      cities,
      dateStr,
      freq,
      interval,
      count,
      startTime,
      eventTitle,
    });
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = async () => {
    const csvHeader = ['index', 'isoInstant', ...Array.from(new Set([baseTz, ...cities]))].join(',');
    const csvRows = recurrence.occurrences.map((occ) =>
      [occ.index, occ.isoInstant, ...occ.participantTimes.map((pt) => `"${pt.formatted}"`)].join(',')
    );
    await downloadZipBundle('schedule-pack-globalcalcpro.zip', [
      { filename: 'schedule.ics', content: recurrence.icsContent },
      { filename: 'occurrences.csv', content: [csvHeader, ...csvRows].join('\n') },
      {
        filename: 'summary.json',
        content: JSON.stringify(
          { eventTitle, baseTz, cities, freq, interval, count, startTime, rrule: recurrence.rruleString },
          null,
          2
        ),
      },
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
          </div>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      {/* Configuration & Presets */}
      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setBaseTz('Asia/Jerusalem');
                setCities(['America/New_York', 'Europe/London']);
                setStartTime('16:00');
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetUsIl}
            </button>
            <button
              type="button"
              onClick={() => {
                setBaseTz('Europe/London');
                setCities(['Europe/Berlin', 'Asia/Tokyo']);
                setStartTime('09:00');
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetEuAsia}
            </button>
            <button
              type="button"
              onClick={() => {
                setBaseTz('Asia/Jerusalem');
                setCities(['America/Los_Angeles', 'Asia/Singapore']);
                setStartTime('18:00');
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetGlobal}
            </button>
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? c.copied : c.shareBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.hostCity}</span>
            <select
              value={baseTz}
              onChange={(e) => setBaseTz(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            >
              {POPULAR_TIMEZONES.map((pz) => (
                <option key={pz.tz} value={pz.tz}>
                  {pz.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.dateLabel}</span>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            />
          </label>
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.addCity}</span>
            <div className="flex gap-2">
              <select
                value={cityToAdd}
                onChange={(e) => setCityToAdd(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
              >
                {POPULAR_TIMEZONES.map((pz) => (
                  <option key={pz.tz} value={pz.tz}>
                    {pz.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!cities.includes(cityToAdd) && cityToAdd !== baseTz) {
                    setCities([...cities, cityToAdd]);
                  }
                }}
                className="px-3.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active participant chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold text-on-surface-variant">{c.citiesLabel}:</span>
          {cities.map((tz) => {
            const label = POPULAR_TIMEZONES.find((p) => p.tz === tz)?.label || tz;
            return (
              <span
                key={tz}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-container-low border border-border-subtle text-xs font-semibold text-on-surface"
              >
                <span>{label}</span>
                {cities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setCities(cities.filter((x) => x !== tz))}
                    aria-label={`Remove ${label}`}
                    className="text-on-surface-variant hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* 24-Hour Overlap Table */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-on-surface">{c.overlapHeading}</h2>
          <div className="text-xs font-bold px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800">
            {goldenCount > 0 ? `${c.bestSlot}: ${goldenCount}h` : c.noAllCore}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
          <span className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100">
            {c.coreLegend}
          </span>
          <span className="px-2 py-1 rounded-md bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">
            {c.stretchLegend}
          </span>
          <span className="px-2 py-1 rounded-md bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300">
            {c.offLegend}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border-subtle">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-border-subtle">
                {(overlapGrid[0]?.cities || []).map((city) => (
                  <th key={city.tz} className="px-3 py-2.5 font-bold text-on-surface whitespace-nowrap">
                    {city.label}{' '}
                    <span className="text-[10px] font-mono text-on-surface-variant">
                      (UTC{city.offsetHours >= 0 ? `+${city.offsetHours}` : city.offsetHours}
                      {city.isDst ? ' DST' : ''})
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overlapGrid.map((slot) => (
                <tr
                  key={slot.baseHour}
                  onClick={() => setStartTime(`${String(slot.baseHour).padStart(2, '0')}:00`)}
                  className={`border-b border-border-subtle/60 last:border-b-0 cursor-pointer transition-colors ${
                    slot.allCore
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 ring-1 ring-inset ring-emerald-400/50'
                      : slot.allStretchOrCore
                      ? 'bg-amber-50/40 dark:bg-amber-950/15'
                      : 'hover:bg-surface-container-low'
                  }`}
                >
                  {slot.cities.map((ct) => {
                    const tierCls =
                      ct.tier === 'core'
                        ? 'text-emerald-700 dark:text-emerald-300 font-bold'
                        : ct.tier === 'stretch'
                        ? 'text-amber-700 dark:text-amber-300 font-semibold'
                        : 'text-on-surface-variant';
                    return (
                      <td key={ct.tz} className={`px-3 py-2 font-mono tabular-nums whitespace-nowrap ${tierCls}`} dir="ltr">
                        {ct.formattedTime}
                        {ct.dayShiftLabel && (
                          <span className="ms-1.5 text-[10px] px-1 py-0.5 rounded bg-surface-container-high text-on-surface">
                            {ct.dayShiftLabel}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* RRULE Recurrence Builder & .ics Export */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-teal-600" />
            <h2 className="text-base sm:text-lg font-bold text-on-surface">{c.rruleHeading}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border-subtle bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <FileArchive className="w-4 h-4" />
              <span>ZIP Pack</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{c.downloadIcs}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <label className="sm:col-span-2 space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.eventTitle}</span>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.freq}</span>
            <select
              value={freq}
              onChange={(e) =>
                setFreq(e.target.value as Extract<Freq, 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>)
              }
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            >
              <option value="DAILY">DAILY</option>
              <option value="WEEKLY">WEEKLY</option>
              <option value="MONTHLY">MONTHLY</option>
              <option value="YEARLY">YEARLY</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.interval}</span>
            <input
              type="number"
              min={1}
              max={52}
              value={interval}
              onChange={(e) => setInterval(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.count}</span>
            <input
              type="number"
              min={1}
              max={36}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(36, Number(e.target.value) || 1)))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.startTime}</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface font-mono"
            />
          </label>
        </div>

        {freq === 'WEEKLY' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-on-surface-variant">{c.weekdays}:</span>
            {WEEKDAY_CODES.map((day) => {
              const active = byDay.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleToggleDay(day)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-600 text-white'
                      : 'bg-surface-container-low text-on-surface-variant border border-border-subtle hover:text-on-surface'
                  }`}
                >
                  {day}
                </button>
              );
            })}
            <label className="inline-flex items-center gap-1.5 ms-auto text-xs font-bold text-on-surface-variant">
              <span>{c.duration}:</span>
              <input
                type="number"
                min={15}
                max={480}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Math.max(15, Number(e.target.value) || 45))}
                className="w-20 px-2 py-1 rounded-lg border border-border-subtle bg-surface-container-low text-xs font-mono text-on-surface"
              />
            </label>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-on-surface-variant">{c.rruleStringLabel}</div>
          <pre
            dir="ltr"
            className="p-3 rounded-xl bg-stone-950 text-emerald-300 font-mono text-xs overflow-x-auto"
          >
            {recurrence.rruleString}
          </pre>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-on-surface">{c.upcomingOccurrences}</h3>
          <div className="space-y-2">
            {recurrence.occurrences.map((occ) => (
              <div
                key={occ.index}
                className="p-3 rounded-xl bg-surface-container-low border border-border-subtle/80 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <span className="font-mono font-extrabold text-teal-700 dark:text-teal-300">
                  #{occ.index}
                </span>
                <div className="flex flex-wrap gap-3 font-mono" dir="ltr">
                  {occ.participantTimes.map((pt) => {
                    const label = POPULAR_TIMEZONES.find((p) => p.tz === pt.tz)?.label || pt.tz;
                    return (
                      <span key={pt.tz} className="text-on-surface">
                        <strong className="text-on-surface-variant font-sans me-1">{label}:</strong>
                        {pt.formatted}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
