import React from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { trackCalculation } from '../../lib/analytics';
import { Flame, Clock, Scale } from 'lucide-react';

const COPY = {
  en: {
    title: 'Air Fryer ↔ Oven Converter & Baking Pan Scaler',
    subtitle: 'Instantly adjust recipe temperature and cook time between Air Fryer and Oven, plus scale cake pan batter sizes.',
    ovenToAf: 'Oven → Air Fryer',
    afToOven: 'Air Fryer → Oven',
    tempLabel: 'Source Temperature',
    timeLabel: 'Source Cook Time (minutes)',
    unitLabel: 'Unit',
    resultTitle: 'Converted Settings',
    recommendedTemp: 'Target Temperature',
    recommendedTime: 'Target Time',
    checkAt: 'Check doneness at',
    presetsTitle: 'Quick Kitchen Presets',
    panTitle: 'Baking Pan Area Multiplier (Scale Recipe)',
    panFrom: 'Original Pan Diameter (cm / in)',
    panTo: 'New Pan Diameter (cm / in)',
    panFactor: 'Batter Scaling Factor',
  },
  he: {
    title: 'מחשבון המרת מתכונים: אייר פריי (Air Fryer) ↔ תנור',
    subtitle: 'המרה מיידית של טמפרטורה וזמן אפייה בין תנור אפייה רגיל ל-Air Fryer, כולל המרת גודל תבניות עוגה.',
    ovenToAf: 'מתנור ← Air Fryer',
    afToOven: 'מ-Air Fryer ← תנור',
    tempLabel: 'טמפרטורה במתכון המקורי',
    timeLabel: 'זמן בישול מקורי (דקות)',
    unitLabel: 'יחידה',
    resultTitle: 'הגדרות מומלצות להפעלה',
    recommendedTemp: 'טמפרטורה מומלצת',
    recommendedTime: 'זמן משוער',
    checkAt: 'מומלץ לבדוק מוכנות אחרי',
    presetsTitle: 'הגדרות מוכנות למנות נפוצות',
    panTitle: 'המרת גודל תבנית עגולה (פקטור הכפלת מתכון)',
    panFrom: 'קוטר תבנית מקורית (ס״מ / אינץ׳)',
    panTo: 'קוטר תבנית חדשה (ס״מ / אינץ׳)',
    panFactor: 'מקדם הכפלה למצרכים',
  },
  es: {
    title: 'Conversor Air Fryer ↔ Horno y Escalador de Moldes',
    subtitle: 'Adapta al instante temperatura y tiempo entre freidora de aire y horno convencional, más escala de moldes.',
    ovenToAf: 'Horno → Air Fryer',
    afToOven: 'Air Fryer → Horno',
    tempLabel: 'Temperatura de la Receta',
    timeLabel: 'Tiempo Original (minutos)',
    unitLabel: 'Unidad',
    resultTitle: 'Ajuste Recomendado',
    recommendedTemp: 'Temperatura Objetivo',
    recommendedTime: 'Tiempo Objetivo',
    checkAt: 'Revisar cocción a los',
    presetsTitle: 'Ajustes Rápidos',
    panTitle: 'Escalador de Moldes Redondos',
    panFrom: 'Diámetro Molde Original',
    panTo: 'Diámetro Molde Nuevo',
    panFactor: 'Multiplicador de Ingredientes',
  },
  fr: {
    title: 'Convertisseur Air Fryer ↔ Four & Moules à Gâteau',
    subtitle: 'Convertissez température et durée entre Air Fryer et four traditionnel et adaptez les tailles de moules.',
    ovenToAf: 'Four → Air Fryer',
    afToOven: 'Air Fryer → Four',
    tempLabel: 'Température Source',
    timeLabel: 'Temps Source (minutes)',
    unitLabel: 'Unité',
    resultTitle: 'Réglages Cibles',
    recommendedTemp: 'Température Cible',
    recommendedTime: 'Durée Estimée',
    checkAt: 'Vérifier la cuisson à',
    presetsTitle: 'Préréglages Cuisine',
    panTitle: 'Multiplicateur de Moule Rond',
    panFrom: 'Diamètre Initial',
    panTo: 'Nouveau Diamètre',
    panFactor: 'Facteur des Ingrédients',
  },
  ar: {
    title: 'محول القلاية الهوائية (Air Fryer) ↔ الفرن ومقاسات الصواني',
    subtitle: 'حوّل حرارة ووقت الوصفات بين القلاية الهوائية والفرن فوراً مع حساب مضاعف حجم صينية الكيك.',
    ovenToAf: 'الفرن ← قلاية هوائية',
    afToOven: 'قلاية هوائية ← الفرن',
    tempLabel: 'درجة الحرارة الأصلية',
    timeLabel: 'الوقت الأصلي (دقائق)',
    unitLabel: 'الوحدة',
    resultTitle: 'الإعدادات الموصى بها',
    recommendedTemp: 'الحرارة المطلوبة',
    recommendedTime: 'المدة المقدرة',
    checkAt: 'تحقق من النضج عند',
    presetsTitle: 'وصفات جاهزة سريعة',
    panTitle: 'مضاعف حجم الصينية الدائرية',
    panFrom: 'قطر الصينية الأصلية',
    panTo: 'قطر الصينية الجديدة',
    panFactor: 'معامل ضرب المقادير',
  },
  ru: {
    title: 'Конвертер для аэрогриля (Air Fryer) ↔ духовки и форм',
    subtitle: 'Мгновенный пересчет температуры и времени между духовкой и аэрогрилем, а также масштабирование форм выпечки.',
    ovenToAf: 'Духовка → Аэрогриль',
    afToOven: 'Аэрогриль → Духовка',
    tempLabel: 'Температура в рецепте',
    timeLabel: 'Время в рецепте (мин)',
    unitLabel: 'Единицы',
    resultTitle: 'Рекомендуемый режим',
    recommendedTemp: 'Целевая температура',
    recommendedTime: 'Расчетное время',
    checkAt: 'Проверить готовность на',
    presetsTitle: 'Быстрые пресеты блюд',
    panTitle: 'Пересчет диаметра круглой формы',
    panFrom: 'Исходный диаметр',
    panTo: 'Новый диаметр',
    panFactor: 'Коэффициент продуктов',
  },
};

const QUICK_FOODS = [
  { label: 'Salmon (180°C · 15m)', temp: 180, mins: 15, unit: 'C' as const, mode: 'oven-to-af' as const },
  { label: 'Chicken Breast (400°F · 25m)', temp: 400, mins: 25, unit: 'F' as const, mode: 'oven-to-af' as const },
  { label: 'Crispy Fries (220°C · 30m)', temp: 220, mins: 30, unit: 'C' as const, mode: 'oven-to-af' as const },
  { label: 'Oven Cake 350°F (30m)', temp: 350, mins: 30, unit: 'F' as const, mode: 'oven-to-af' as const },
];

export default function AirFryerConverter() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const [mode, setMode] = useUrlState<'oven-to-af' | 'af-to-oven'>('mode', 'oven-to-af');
  const [unit, setUnit] = useUrlState<'C' | 'F'>('unit', lang === 'en' ? 'F' : 'C');
  const [temp, setTemp] = useUrlState('temp', lang === 'en' ? 400 : 200);
  const [mins, setMins] = useUrlState('mins', 25);
  const [panFrom, setPanFrom] = useUrlState('panFrom', 22);
  const [panTo, setPanTo] = useUrlState('panTo', 26);

  const safeTemp = Number.isFinite(temp) ? temp : 0;
  const safeMins = Number.isFinite(mins) ? Math.max(0, mins) : 0;
  const safePanFrom = Number.isFinite(panFrom) ? Math.max(0, panFrom) : 0;
  const safePanTo = Number.isFinite(panTo) ? Math.max(0, panTo) : 0;

  const deltaTemp = unit === 'F' ? 25 : 15;
  const targetTemp =
    mode === 'oven-to-af'
      ? Math.max(unit === 'F' ? 180 : 80, safeTemp - deltaTemp)
      : Math.max(unit === 'F' ? 180 : 80, safeTemp + deltaTemp);
  const targetMins =
    mode === 'oven-to-af' ? Math.max(1, Math.round(safeMins * 0.8)) : Math.max(1, Math.round(safeMins * 1.25));
  const checkMins = Math.max(1, Math.round(targetMins * 0.8));
  const otherTemp = unit === 'F' ? Math.round(((targetTemp - 32) * 5) / 9) : Math.round((targetTemp * 9) / 5 + 32);

  const panFactor = safePanFrom > 0 ? Math.pow(safePanTo / safePanFrom, 2) : 1;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant">{c.subtitle}</p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {QUICK_FOODS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => {
              setMode(f.mode);
              setUnit(f.unit);
              setTemp(f.temp);
              setMins(f.mins);
              trackCalculation('air-fryer-converter', { preset: f.label });
            }}
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-border-subtle hover:border-secondary text-xs font-bold text-on-surface cursor-pointer"
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-6 bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container-low rounded-xl border border-border-subtle">
            <button
              type="button"
              onClick={() => setMode('oven-to-af')}
              className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'oven-to-af' ? 'bg-secondary text-on-secondary' : 'text-on-surface-variant'
              }`}
            >
              {c.ovenToAf}
            </button>
            <button
              type="button"
              onClick={() => setMode('af-to-oven')}
              className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'af-to-oven' ? 'bg-secondary text-on-secondary' : 'text-on-surface-variant'
              }`}
            >
              {c.afToOven}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.tempLabel}</label>
              <input
                type="number"
                value={temp}
                onChange={(e) => setTemp(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.unitLabel}</label>
              <select
                value={unit}
                onChange={(e) => {
                  const next = e.target.value as 'C' | 'F';
                  if (next !== unit) {
                    setTemp(next === 'F' ? Math.round((temp * 9) / 5 + 32) : Math.round(((temp - 32) * 5) / 9));
                    setUnit(next);
                  }
                }}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm font-bold"
              >
                <option value="C">°C</option>
                <option value="F">°F</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.timeLabel}</label>
            <input
              type="number"
              min={1}
              value={mins}
              onChange={(e) => setMins(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
        </div>

        <div className="md:col-span-6 bg-primary-container text-on-primary rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="text-xs font-bold uppercase tracking-wider opacity-80">{c.resultTitle}</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/10">
              <div className="text-xs opacity-80 mb-1">{c.recommendedTemp}</div>
              <div className="text-3xl font-extrabold font-mono">
                {targetTemp}°{unit}
              </div>
              <div className="text-xs opacity-75 mt-1">
                ≈ {otherTemp}°{unit === 'F' ? 'C' : 'F'}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white/10">
              <div className="text-xs opacity-80 mb-1">{c.recommendedTime}</div>
              <div className="text-3xl font-extrabold font-mono flex items-center gap-1.5">
                <Clock className="w-5 h-5" />
                <span>{targetMins}m</span>
              </div>
              <div className="text-xs opacity-75 mt-1">
                {c.checkAt}: {checkMins}m
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pan Area Scaler */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base text-on-surface">
          <Scale className="w-4 h-4 text-secondary" />
          <h2>{c.panTitle}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.panFrom}</label>
            <input
              type="number"
              min={5}
              value={panFrom}
              onChange={(e) => setPanFrom(Number(e.target.value) || 20)}
              className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.panTo}</label>
            <input
              type="number"
              min={5}
              value={panTo}
              onChange={(e) => setPanTo(Number(e.target.value) || 26)}
              className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-950 text-center">
            <div className="text-xs font-bold opacity-80">{c.panFactor}</div>
            <div className="text-2xl font-extrabold font-mono">{panFactor.toFixed(2)}×</div>
          </div>
        </div>
      </section>
    </div>
  );
}
