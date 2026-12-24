import { useEffect, useState } from 'react';
import { Calendar, Globe2 } from 'lucide-react';
import { useI18n, Language } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import {
  HOLIDAY_COUNTRIES,
  calculateWorkdaysBreakdown,
  getCountryConfig,
  getDefaultHolidayCountry,
  getPublicHolidaysInRange,
  type HolidayEntry,
} from '../../lib/holidays';

const dict: Record<Language, {
  title: string;
  startDate: string;
  endDate: string;
  countryLabel: string;
  totalDiff: string;
  days: string;
  weekdays: string;
  workingDays: string;
  weekendDays: string;
  holidaysCount: string;
  holidaysListTitle: string;
  loadingHolidays: string;
  noHolidays: string;
  weeks: string;
  weeksUnit: string;
  years: string;
  yearsUnit: string;
}> = {
  en: {
    title: 'Date Difference & Workdays Calculator',
    startDate: 'Start Date',
    endDate: 'End Date',
    countryLabel: 'Public Holiday Calendar',
    totalDiff: 'Total Difference',
    days: 'Days',
    weekdays: 'Weekdays (excl. weekend)',
    workingDays: 'Net Working Days (excl. holidays)',
    weekendDays: 'Weekend Days',
    holidaysCount: 'Holidays on Workdays',
    holidaysListTitle: 'Public Holidays in Range',
    loadingHolidays: 'Loading holiday calendar...',
    noHolidays: 'No public holidays fall inside this date range.',
    weeks: 'Weeks',
    weeksUnit: 'weeks',
    years: 'Years',
    yearsUnit: 'years',
  },
  he: {
    title: 'מחשבון הפרש בין תאריכים וימי עבודה',
    startDate: 'תאריך התחלה',
    endDate: 'תאריך סיום',
    countryLabel: 'לוח חגים רשמיים לפי מדינה',
    totalDiff: 'סך ההפרש',
    days: 'ימים',
    weekdays: 'ימי חול (ללא סופ״ש)',
    workingDays: 'ימי עבודה נטו (ללא חגים)',
    weekendDays: 'ימי סופ״ש',
    holidaysCount: 'חגים שנופלים על ימי עבודה',
    holidaysListTitle: 'חגים רשמיים בטווח התאריכים',
    loadingHolidays: 'טוען לוח חגים...',
    noHolidays: 'אין חגים רשמיים בטווח התאריכים שנבחר.',
    weeks: 'שבועות',
    weeksUnit: 'שבועות',
    years: 'שנים',
    yearsUnit: 'שנים',
  },
  es: {
    title: 'Calculadora de Diferencia de Fechas y Días Laborables',
    startDate: 'Fecha de Inicio',
    endDate: 'Fecha de Fin',
    countryLabel: 'Calendario de Festivos',
    totalDiff: 'Diferencia Total',
    days: 'Días',
    weekdays: 'Días entre semana',
    workingDays: 'Días laborables netos',
    weekendDays: 'Días de fin de semana',
    holidaysCount: 'Festivos en días laborables',
    holidaysListTitle: 'Festivos en el Rango',
    loadingHolidays: 'Cargando festivos...',
    noHolidays: 'No hay festivos oficiales en este rango.',
    weeks: 'Semanas',
    weeksUnit: 'semanas',
    years: 'Años',
    yearsUnit: 'años',
  },
  fr: {
    title: 'Calculateur d\'Écart de Dates et Jours Ouvrés',
    startDate: 'Date de Début',
    endDate: 'Date de Fin',
    countryLabel: 'Calendrier des Jours Fériés',
    totalDiff: 'Différence Totale',
    days: 'Jours',
    weekdays: 'Jours de semaine',
    workingDays: 'Jours ouvrés nets',
    weekendDays: 'Jours de week-end',
    holidaysCount: 'Jours fériés ouvrés',
    holidaysListTitle: 'Jours Fériés dans la Période',
    loadingHolidays: 'Chargement des jours fériés...',
    noHolidays: 'Aucun jour férié dans cette période.',
    weeks: 'Semaines',
    weeksUnit: 'semaines',
    years: 'Années',
    yearsUnit: 'ans',
  },
  ar: {
    title: 'حاسبة الفرق بين تاريخين وأيام العمل',
    startDate: 'تاريخ البداية',
    endDate: 'تاريخ النهاية',
    countryLabel: 'تقويم العطلات الرسمية',
    totalDiff: 'إجمالي الفرق',
    days: 'يوم',
    weekdays: 'أيام الأسبوع',
    workingDays: 'صافي أيام العمل (باستثناء العطلات)',
    weekendDays: 'أيام عطلة نهاية الأسبوع',
    holidaysCount: 'عطلات في أيام العمل',
    holidaysListTitle: 'العطلات الرسمية خلال الفترة',
    loadingHolidays: 'جاري تحميل العطلات...',
    noHolidays: 'لا توجد عطلات رسمية خلال هذه الفترة.',
    weeks: 'الأسابيع',
    weeksUnit: 'أسبوع',
    years: 'السنوات',
    yearsUnit: 'سنة',
  },
  ru: {
    title: 'Калькулятор разницы дат и рабочих дней',
    startDate: 'Начальная дата',
    endDate: 'Конечная дата',
    countryLabel: 'Календарь праздников',
    totalDiff: 'Общая разница',
    days: 'дней',
    weekdays: 'Будние дни',
    workingDays: 'Чистые рабочие дни (без праздников)',
    weekendDays: 'Выходные дни',
    holidaysCount: 'Праздники в будни',
    holidaysListTitle: 'Праздники в выбранном периоде',
    loadingHolidays: 'Загрузка календаря...',
    noHolidays: 'В выбранном периоде нет официальных праздников.',
    weeks: 'Недели',
    weeksUnit: 'нед.',
    years: 'Годы',
    yearsUnit: 'лет',
  },
};

export default function DateDifference() {
  const { lang } = useI18n();
  const t = dict[lang] || dict.en;

  const [defaultDates] = useState(() => ({
    from: new Date().toISOString().split('T')[0],
    to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  }));
  const [date1, setDate1] = useUrlState<string>('from', defaultDates.from);
  const [date2, setDate2] = useUrlState<string>('to', defaultDates.to);
  const [country, setCountry] = useUrlState<string>('country', getDefaultHolidayCountry(lang));
  const [holidays, setHolidays] = useState<HolidayEntry[]>([]);
  const [loadingHolidays, setLoadingHolidays] = useState(false);

  const countryConfig = getCountryConfig(country);

  useEffect(() => {
    let active = true;
    if (countryConfig.code === 'NONE') {
      setHolidays([]);
      setLoadingHolidays(false);
      return;
    }

    setLoadingHolidays(true);
    getPublicHolidaysInRange(countryConfig.code, date1, date2)
      .then((list) => {
        if (active) setHolidays(list);
      })
      .catch(() => {
        if (active) setHolidays([]);
      })
      .finally(() => {
        if (active) setLoadingHolidays(false);
      });

    return () => {
      active = false;
    };
  }, [countryConfig.code, date1, date2]);

  const breakdown = calculateWorkdaysBreakdown(date1, date2, countryConfig.weekendDays, holidays);
  const weekendSummary = countryConfig.weekendDays.includes(5) ? 'Fri–Sat' : 'Sat–Sun';

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 space-y-8">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400">
          <Calendar className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t.startDate}</label>
            <input
              type="date"
              value={date1}
              onChange={(e) => setDate1(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t.endDate}</label>
            <input
              type="date"
              value={date2}
              onChange={(e) => setDate2(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              <Globe2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>{t.countryLabel}</span>
            </label>
            <select
              value={countryConfig.code}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 text-slate-900 dark:text-white cursor-pointer"
            >
              {HOLIDAY_COUNTRIES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.labels[lang] || option.labels.en} ({option.code === 'NONE' ? 'Mon–Fri' : option.weekendDays.includes(5) ? 'Sun–Thu' : 'Mon–Fri'})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/10 p-6 sm:p-8 rounded-3xl flex flex-col justify-center">
          <p className="text-sm text-purple-600 dark:text-purple-400 font-medium mb-2">{t.totalDiff}</p>
          <p className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            {breakdown.totalDays} <span className="text-2xl sm:text-3xl text-slate-500 font-normal">{t.days}</span>
          </p>
          <div className="space-y-3 pt-4 border-t border-purple-200 dark:border-purple-900/30 text-sm">
            <div className="flex justify-between items-center font-bold text-purple-900 dark:text-purple-200">
              <span>{t.workingDays}</span>
              <span>{loadingHolidays ? '...' : `${breakdown.workingDays} ${t.days}`}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">{t.weekdays}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{breakdown.weekdays} {t.days}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">{t.weekendDays} ({weekendSummary})</span>
              <span className="font-semibold text-slate-900 dark:text-white">{breakdown.weekendDays} {t.days}</span>
            </div>
            {countryConfig.code !== 'NONE' && (
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">{t.holidaysCount}</span>
                <span className="font-semibold text-slate-900 dark:text-white">{breakdown.holidaysOnWeekdays.length}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">{t.weeks}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{(breakdown.totalDays / 7).toFixed(1)} {t.weeksUnit}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">{t.years}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{(breakdown.totalDays / 365.25).toFixed(2)} {t.yearsUnit}</span>
            </div>
          </div>
        </div>
      </div>

      {countryConfig.code !== 'NONE' && (
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            {t.holidaysListTitle} ({countryConfig.labels[lang] || countryConfig.labels.en})
          </h2>
          {loadingHolidays ? (
            <p className="text-sm text-slate-500">{t.loadingHolidays}</p>
          ) : breakdown.holidays.length === 0 ? (
            <p className="text-sm text-slate-500">{t.noHolidays}</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
              {breakdown.holidays.map((holiday) => (
                <li key={`${holiday.date}-${holiday.name}`} className="py-2 flex items-center justify-between gap-4">
                  <span className="font-medium text-slate-800 dark:text-slate-100">{holiday.name}</span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0" dir="ltr">{holiday.date}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
