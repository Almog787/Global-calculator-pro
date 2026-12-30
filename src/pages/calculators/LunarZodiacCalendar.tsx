import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../../contexts/i18n';
import {
  ElementKey,
  ZodiacKey,
  convertGregorianToLunar,
  convertLunarToGregorian,
} from '../../lib/time/lunarCalendar';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { CalendarDays, Share2, Check } from 'lucide-react';

const ZODIAC_NAMES: Record<string, Record<ZodiacKey, string>> = {
  en: { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', goat: 'Goat', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', pig: 'Pig' },
  he: { rat: 'חולדה', ox: 'שור', tiger: 'נמר', rabbit: 'ארנב', dragon: 'דרקון', snake: 'נחש', horse: 'סוס', goat: 'עז / כבשה', monkey: 'קוף', rooster: 'תרנגול', dog: 'כלב', pig: 'חזיר' },
  es: { rat: 'Rata', ox: 'Buey', tiger: 'Tigre', rabbit: 'Conejo', dragon: 'Dragón', snake: 'Serpiente', horse: 'Caballo', goat: 'Cabra', monkey: 'Mono', rooster: 'Gallo', dog: 'Perro', pig: 'Cerdo' },
  fr: { rat: 'Rat', ox: 'Bœuf', tiger: 'Tigre', rabbit: 'Lapin', dragon: 'Dragon', snake: 'Serpent', horse: 'Cheval', goat: 'Chèvre', monkey: 'Singe', rooster: 'Coq', dog: 'Chien', pig: 'Cochon' },
  ar: { rat: 'الفأر', ox: 'الثور', tiger: 'النمر', rabbit: 'الأرنب', dragon: 'التنين', snake: 'الأفعى', horse: 'الحصان', goat: 'الماعز', monkey: 'القرد', rooster: 'الديك', dog: 'الكلب', pig: 'الخنزير' },
  ru: { rat: 'Крыса', ox: 'Бык', tiger: 'Тигр', rabbit: 'Кролик', dragon: 'Дракон', snake: 'Змея', horse: 'Лошадь', goat: 'Коза', monkey: 'Обезьяна', rooster: 'Петух', dog: 'Собака', pig: 'Свинья' },
};

const ELEMENT_NAMES: Record<string, Record<ElementKey, string>> = {
  en: { wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' },
  he: { wood: 'עץ', fire: 'אש', earth: 'אדמה', metal: 'מתכת', water: 'מים' },
  es: { wood: 'Madera', fire: 'Fuego', earth: 'Tierra', metal: 'Metal', water: 'Agua' },
  fr: { wood: 'Bois', fire: 'Feu', earth: 'Terre', metal: 'Métal', water: 'Eau' },
  ar: { wood: 'الخشب', fire: 'النار', earth: 'الأرض', metal: 'المعدن', water: 'الماء' },
  ru: { wood: 'Дерево', fire: 'Огонь', earth: 'Земля', metal: 'Металл', water: 'Вода' },
};

const dict = {
  en: {
    title: 'Chinese Lunar Calendar, Zodiac & 24 Solar Terms Converter',
    subtitle: 'Convert seamlessly between Gregorian and Chinese Lunar dates (1901–2099), discover Zodiac animals, Five Elements, BaZi pillars, and Solar Terms.',
    meta: 'lunar-typescript (MIT, Zero Dependencies) · Bidirectional Conversion · 24 JieQi Solar Terms · 100% Client-Side',
    modeGreg: 'Gregorian → Lunar',
    modeLunar: 'Lunar → Gregorian',
    gregDate: 'Gregorian Date',
    lunarYear: 'Lunar Year',
    lunarMonth: 'Lunar Month',
    lunarDay: 'Lunar Day',
    leapMonth: 'Leap Month',
    shareBtn: 'Copy Share Link',
    copied: 'Copied',
    lunarResult: 'Chinese Lunar Date',
    gregResult: 'Gregorian Date',
    zodiac: 'Zodiac Animal',
    element: 'Element & Polarity',
    ganZhi: 'BaZi Pillars (Year / Month / Day)',
    prevTerm: 'Previous Solar Term',
    nextTerm: 'Next Solar Term',
    cycleYears: 'Same Zodiac Years (12-Year Cycle)',
    julianDay: 'Julian Day Number',
    invalidDate: 'Invalid date (supported range: 1901–2099).',
  },
  he: {
    title: 'ממיר לוח שנה סיני/ירחי, מזלות ו־24 עונות שמש (JieQi)',
    subtitle: 'המרה דו־כיוונית מדויקת בין הלוח הגרגוריאני ללוח הירח הסיני (1901–2099), זיהוי מזל סיני, חמשת היסודות, עמודי BaZi ועונות שמש.',
    meta: 'lunar-typescript (MIT) · המרה דו־כיוונית · ללא שרת וללא תלויות חיצוניות',
    modeGreg: 'גרגוריאני ← סיני/ירחי',
    modeLunar: 'סיני/ירחי ← גרגוריאני',
    gregDate: 'תאריך לועזי (גרגוריאני)',
    lunarYear: 'שנה ירחית',
    lunarMonth: 'חודש ירחי',
    lunarDay: 'יום ירחי',
    leapMonth: 'חודש מעובר',
    shareBtn: 'העתק קישור',
    copied: 'הועתק',
    lunarResult: 'תאריך בלוח הירח הסיני',
    gregResult: 'תאריך גרגוריאני',
    zodiac: 'מזל סיני',
    element: 'יסוד וקוטביות',
    ganZhi: 'עמודי BaZi (שנה / חודש / יום)',
    prevTerm: 'עונת שמש קודמת',
    nextTerm: 'עונת שמש הבאה',
    cycleYears: 'שנות אותו מזל (מחזור 12 שנה)',
    julianDay: 'יום יוליאני',
    invalidDate: 'תאריך לא תקין (טווח נתמך: 1901–2099).',
  },
  es: {
    title: 'Conversor de Calendario Lunar Chino, Zodíaco y 24 Términos Solares',
    subtitle: 'Convierte fechas entre el calendario gregoriano y lunar chino (1901–2099) con animal zodiacal, elemento, pilares BaZi y términos solares.',
    meta: 'lunar-typescript (MIT) · Conversión bidireccional · 100% local',
    modeGreg: 'Gregoriano → Lunar',
    modeLunar: 'Lunar → Gregoriano',
    gregDate: 'Fecha gregoriana',
    lunarYear: 'Año lunar',
    lunarMonth: 'Mes lunar',
    lunarDay: 'Día lunar',
    leapMonth: 'Mes bisiesto',
    shareBtn: 'Copiar enlace',
    copied: 'Copiado',
    lunarResult: 'Fecha lunar china',
    gregResult: 'Fecha gregoriana',
    zodiac: 'Animal del zodíaco',
    element: 'Elemento y polaridad',
    ganZhi: 'Pilares BaZi (Año / Mes / Día)',
    prevTerm: 'Término solar anterior',
    nextTerm: 'Próximo término solar',
    cycleYears: 'Años del mismo signo (ciclo de 12 años)',
    julianDay: 'Día juliano',
    invalidDate: 'Fecha no válida (rango: 1901–2099).',
  },
  fr: {
    title: 'Convertisseur Calendrier Lunaire Chinois, Zodiaque & 24 Termes Solaires',
    subtitle: 'Convertissez entre dates grégoriennes et lunaires chinoises (1901–2099) avec signe astrologique, élément, piliers BaZi et termes solaires.',
    meta: 'lunar-typescript (MIT) · Conversion bidirectionnelle · 100% local',
    modeGreg: 'Grégorien → Lunaire',
    modeLunar: 'Lunaire → Grégorien',
    gregDate: 'Date grégorienne',
    lunarYear: 'Année lunaire',
    lunarMonth: 'Mois lunaire',
    lunarDay: 'Jour lunaire',
    leapMonth: 'Mois intercalaire',
    shareBtn: 'Copier le lien',
    copied: 'Copié',
    lunarResult: 'Date lunaire chinoise',
    gregResult: 'Date grégorienne',
    zodiac: 'Signe du zodiaque',
    element: 'Élément & polarité',
    ganZhi: 'Piliers BaZi (Année / Mois / Jour)',
    prevTerm: 'Terme solaire précédent',
    nextTerm: 'Prochain terme solaire',
    cycleYears: 'Années du même signe (cycle de 12 ans)',
    julianDay: 'Jour julien',
    invalidDate: 'Date invalide (plage : 1901–2099).',
  },
  ar: {
    title: 'محول التقويم القمري الصيني والأبراج والـ24 فصلاً شمسياً',
    subtitle: 'حوّل بدقة بين التاريخ الميلادي والقمري الصيني (1901–2099) واعرف البرج الصيني والعنصر وأعمدة BaZi والفصول الشمسية.',
    meta: 'lunar-typescript (MIT) · تحويل بالاتجاهين · يعمل محلياً 100%',
    modeGreg: 'ميلادي ← قمري صيني',
    modeLunar: 'قمري صيني ← ميلادي',
    gregDate: 'التاريخ الميلادي',
    lunarYear: 'السنة القمرية',
    lunarMonth: 'الشهر القمري',
    lunarDay: 'اليوم القمري',
    leapMonth: 'شهر كبيس',
    shareBtn: 'نسخ الرابط',
    copied: 'تم النسخ',
    lunarResult: 'التاريخ القمري الصيني',
    gregResult: 'التاريخ الميلادي',
    zodiac: 'البرج الصيني',
    element: 'العنصر والقطبية',
    ganZhi: 'أعمدة BaZi (سنة / شهر / يوم)',
    prevTerm: 'الفصل الشمسي السابق',
    nextTerm: 'الفصل الشمسي التالي',
    cycleYears: 'سنوات نفس البرج (دورة 12 عاماً)',
    julianDay: 'اليوم اليولياني',
    invalidDate: 'تاريخ غير صالح (النطاق المدعوم: 1901–2099).',
  },
  ru: {
    title: 'Китайский лунный календарь, гороскоп и 24 солнечных сезона',
    subtitle: 'Двусторонняя конвертация дат между григорианским и китайским лунным календарем (1901–2099), знак зодиака, стихия и столпы Бацзы.',
    meta: 'lunar-typescript (MIT) · Без зависимостей · 100% локально',
    modeGreg: 'Григорианский → Лунный',
    modeLunar: 'Лунный → Григорианский',
    gregDate: 'Григорианская дата',
    lunarYear: 'Лунный год',
    lunarMonth: 'Лунный месяц',
    lunarDay: 'Лунный день',
    leapMonth: 'Високосный месяц',
    shareBtn: 'Копировать ссылку',
    copied: 'Скопировано',
    lunarResult: 'Китайская лунная дата',
    gregResult: 'Григорианская дата',
    zodiac: 'Знак зодиака',
    element: 'Стихия и полярность',
    ganZhi: 'Столпы Бацзы (Год / Месяц / День)',
    prevTerm: 'Предыдущий сезон',
    nextTerm: 'Следующий сезон',
    cycleYears: 'Годы этого знака (12-летний цикл)',
    julianDay: 'Юлианский день',
    invalidDate: 'Некорректная дата (диапазон: 1901–2099).',
  },
};

export default function LunarZodiacCalendar() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const zodiacNames = ZODIAC_NAMES[lang] || ZODIAC_NAMES.en;
  const elementNames = ELEMENT_NAMES[lang] || ELEMENT_NAMES.en;
  const [searchParams] = useSearchParams();

  const initial = useMemo(
    () =>
      decodeCompressedState<{ mode?: 'greg' | 'lunar'; date?: string }>(searchParams.get('z')),
    [searchParams]
  );

  const [mode, setMode] = useState<'greg' | 'lunar'>(initial?.mode || 'greg');
  const [gregDate, setGregDate] = useState(
    initial?.date || new Date().toISOString().slice(0, 10)
  );
  const [lunarYear, setLunarYear] = useState(2026);
  const [lunarMonth, setLunarMonth] = useState(1);
  const [lunarDay, setLunarDay] = useState(1);
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (mode === 'greg') return convertGregorianToLunar(gregDate);
    return convertLunarToGregorian(lunarYear, lunarMonth, lunarDay, isLeapMonth);
  }, [mode, gregDate, lunarYear, lunarMonth, lunarDay, isLeapMonth]);

  const handleShare = () => {
    const url = buildCompressedShareUrl(window.location.href, {
      mode,
      date: result?.gregorianIso || gregDate,
    });
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">{c.subtitle}</p>
          </div>
        </div>
        <p className="text-xs text-on-surface-variant">{c.meta}</p>
      </header>

      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl p-1 bg-surface-container-low border border-border-subtle">
            <button
              type="button"
              onClick={() => setMode('greg')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'greg'
                  ? 'bg-amber-600 text-white'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c.modeGreg}
            </button>
            <button
              type="button"
              onClick={() => setMode('lunar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'lunar'
                  ? 'bg-amber-600 text-white'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c.modeLunar}
            </button>
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? c.copied : c.shareBtn}</span>
          </button>
        </div>

        {mode === 'greg' ? (
          <label className="block max-w-xs space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.gregDate}</span>
            <input
              type="date"
              min="1901-01-01"
              max="2099-12-31"
              value={gregDate}
              onChange={(e) => setGregDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm font-mono text-on-surface"
            />
          </label>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
            <label className="space-y-1">
              <span className="text-xs font-bold text-on-surface-variant">{c.lunarYear}</span>
              <input
                type="number"
                min={1901}
                max={2099}
                value={lunarYear}
                onChange={(e) => setLunarYear(Number(e.target.value) || 2026)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-on-surface-variant">{c.lunarMonth}</span>
              <input
                type="number"
                min={1}
                max={12}
                value={lunarMonth}
                onChange={(e) => setLunarMonth(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-on-surface-variant">{c.lunarDay}</span>
              <input
                type="number"
                min={1}
                max={30}
                value={lunarDay}
                onChange={(e) => setLunarDay(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface"
              />
            </label>
            <label className="inline-flex items-center gap-2 pb-2 text-xs font-semibold text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
                className="rounded border-border-subtle text-amber-600"
              />
              <span>{c.leapMonth}</span>
            </label>
          </div>
        )}
      </section>

      {!result ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {c.invalidDate}
        </div>
      ) : (
        <section className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle">
              <div className="text-xs text-on-surface-variant">{c.lunarResult}</div>
              <div className="text-xl font-extrabold font-mono text-on-surface mt-1">
                {result.lunarDisplay}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle">
              <div className="text-xs text-on-surface-variant">{c.gregResult}</div>
              <div className="text-xl font-extrabold font-mono text-on-surface mt-1">
                {result.gregorianIso}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle">
              <div className="text-xs text-on-surface-variant">{c.zodiac}</div>
              <div className="text-xl font-extrabold text-amber-700 dark:text-amber-400 mt-1">
                {zodiacNames[result.zodiacKey]} ({result.zodiacCn})
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle">
              <div className="text-xs text-on-surface-variant">{c.element}</div>
              <div className="text-xl font-extrabold text-on-surface mt-1">
                {elementNames[result.elementKey]} · {result.yinYang === 'yang' ? 'Yang' : 'Yin'}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="text-xs font-bold text-on-surface-variant">{c.ganZhi}</div>
              <div className="font-mono font-bold text-base text-on-surface">
                {result.yearGanZhi} / {result.monthGanZhi} / {result.dayGanZhi}
              </div>
              <div className="text-xs text-on-surface-variant">
                NaYin: <span className="text-on-surface">{result.yearNaYin}</span> · {c.julianDay}:{' '}
                <span className="font-mono text-on-surface">{result.julianDay}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs text-on-surface-variant">
                {c.prevTerm}:{' '}
                <strong className="text-on-surface">
                  {result.prevSolarTerm.nameEn} ({result.prevSolarTerm.date})
                </strong>
              </div>
              <div className="text-xs text-on-surface-variant">
                {c.nextTerm}:{' '}
                <strong className="text-on-surface">
                  {result.nextSolarTerm.nameEn} ({result.nextSolarTerm.date})
                </strong>
              </div>
              <div className="text-xs text-on-surface-variant pt-1">
                {c.cycleYears}:{' '}
                <span className="font-mono font-semibold text-on-surface">
                  {result.upcomingZodiacYears.join(' · ')}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
