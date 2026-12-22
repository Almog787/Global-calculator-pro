import React from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { Wind, Zap } from 'lucide-react';

const COPY = {
  en: {
    title: 'Room AC BTU, Tonnage & Inverter kW Sizing Estimator',
    subtitle: 'Calculate exact cooling capacity (BTU/h, Tons, kW) and estimated monthly electricity cost for any room.',
    areaLabel: 'Room Floor Area (m²)',
    heightLabel: 'Ceiling Height (m)',
    sunLabel: 'Sun Exposure',
    shaded: 'Shaded / North',
    average: 'Average',
    sunny: 'Hot / Direct Sun',
    peopleLabel: 'Regular Occupants',
    kitchenLabel: 'Include Kitchen Appliances (+4,000 BTU)',
    kwhPriceLabel: 'Electricity Price ($/kWh)',
    hoursDayLabel: 'Cooling Hours / Day',
    recBtu: 'Recommended Cooling Capacity',
    tonnageLabel: 'AC Tonnage / Metric kW',
    estCostLabel: 'Est. Monthly Electricity Cost (Inverter)',
  },
  he: {
    title: 'מחשבון תפוקת מזגן מומלצת (BTU), כ״ס וצריכת חשמל לחדר',
    subtitle: 'חישוב מדויק של עוצמת מיזוג נדרשת (BTU/שעה, כוח סוס וקילוואט) ועלות חשמל חודשית לפי מ״ר וחשיפה לשמש.',
    areaLabel: 'שטח החדר (מ״ר)',
    heightLabel: 'גובה תקרה (מטרים)',
    sunLabel: 'כיוון וחשיפה לשמש',
    shaded: 'מוצל / צפוני (-10%)',
    average: 'סטנדרטי (רגיל)',
    sunny: 'חם / מערבי-דרומי (+15%)',
    peopleLabel: 'מספר אנשים קבוע בחדר',
    kitchenLabel: 'חלל פתוח למטבח (+4,000 BTU)',
    kwhPriceLabel: 'תעריף חשמל (לקוט״ש)',
    hoursDayLabel: 'שעות הפעלה ביום',
    recBtu: 'תפוקת קירור מומלצת',
    tonnageLabel: 'שווה ערך כ״ס / קילוואט',
    estCostLabel: 'עלות חשמל חודשית משוערת (אינוורטר)',
  },
  es: {
    title: 'Calculadora de Frigorías, BTU y Consumo de Aire Acondicionado',
    subtitle: 'Calcula la capacidad exacta en BTU/h, frigorías, toneladas y costo eléctrico mensual para tu habitación.',
    areaLabel: 'Superficie (m²)',
    heightLabel: 'Altura techo (m)',
    sunLabel: 'Exposición solar',
    shaded: 'Sombra',
    average: 'Media',
    sunny: 'Sol directo',
    peopleLabel: 'Personas habituales',
    kitchenLabel: 'Cocina integrada (+4,000 BTU)',
    kwhPriceLabel: 'Tarifa eléctrica (/kWh)',
    hoursDayLabel: 'Horas al día',
    recBtu: 'Capacidad Recomendada',
    tonnageLabel: 'Toneladas / kW Térmico',
    estCostLabel: 'Costo Eléctrico Mensual Est.',
  },
  fr: {
    title: 'Calculateur BTU Climatiseur, kW et Coût Électrique',
    subtitle: 'Estimez la puissance de climatisation requise (BTU/h, kW) et la consommation électrique mensuelle.',
    areaLabel: 'Surface de la pièce (m²)',
    heightLabel: 'Hauteur sous plafond (m)',
    sunLabel: 'Ensoleillement',
    shaded: 'Ombragé',
    average: 'Moyen',
    sunny: 'Plein soleil',
    peopleLabel: 'Occupants',
    kitchenLabel: 'Cuisine ouverte (+4 000 BTU)',
    kwhPriceLabel: 'Prix kWh',
    hoursDayLabel: 'Heures / jour',
    recBtu: 'Puissance Recommandée',
    tonnageLabel: 'Équivalent Tonnes / kW',
    estCostLabel: 'Coût Mensuel Estimé',
  },
  ar: {
    title: 'حاسبة قدرة المكيف (BTU) والطن واستهلاك الكهرباء للغرفة',
    subtitle: 'احسب سعة التبريد المطلوبة بدقة (وحدة حرارية BTU، طن، كيلوواط) وتكلفة فاتورة الكهرباء الشهرية.',
    areaLabel: 'مساحة الغرفة (م²)',
    heightLabel: 'ارتفاع السقف (م)',
    sunLabel: 'التعرض للشمس',
    shaded: 'مظللة',
    average: 'متوسطة',
    sunny: 'مشمسة مباشرة',
    peopleLabel: 'عدد الأشخاص',
    kitchenLabel: 'مطبخ مفتوح (+4,000 BTU)',
    kwhPriceLabel: 'سعر الكيلوواط ساعة',
    hoursDayLabel: 'ساعات التشغيل يومياً',
    recBtu: 'قدرة التبريد الموصى بها',
    tonnageLabel: 'المكافئ بالطن / كيلوواط',
    estCostLabel: 'تكلفة الكهرباء الشهرية التقديرية',
  },
  ru: {
    title: 'Калькулятор мощности кондиционера (BTU / кВт) и расхода энергии',
    subtitle: 'Точный подбор кондиционера по площади комнаты, высоте потолка, солнцу и расчет счета за свет.',
    areaLabel: 'Площадь комнаты (м²)',
    heightLabel: 'Высота потолка (м)',
    sunLabel: 'Освещенность солнцем',
    shaded: 'Тень / север',
    average: 'Средняя',
    sunny: 'Солнечная сторона',
    peopleLabel: 'Человек в комнате',
    kitchenLabel: 'Зона кухни (+4 000 BTU)',
    kwhPriceLabel: 'Тариф за 1 кВт·ч',
    hoursDayLabel: 'Часов работы в день',
    recBtu: 'Требуемая мощность (BTU)',
    tonnageLabel: 'Мощность в кВт / тоннах',
    estCostLabel: 'Расход электричества в месяц',
  },
};

export default function AcBtuEstimator() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const [areaSqm, setAreaSqm] = useUrlState('area', 20);
  const [heightM, setHeightM] = useUrlState('height', 2.7);
  const [sun, setSun] = useUrlState<'shaded' | 'avg' | 'sunny'>('sun', 'avg');
  const [people, setPeople] = useUrlState('people', 2);
  const [hasKitchen, setHasKitchen] = useUrlState('kitchen', false);
  const [kwhRate, setKwhRate] = useUrlState('rate', 0.18);
  const [hoursDay, setHoursDay] = useUrlState('hours', 8);

  // Base engineering rule: ~650 BTU/m² normalized by ceiling height 2.7m + occupant & sun modifiers
  const safeArea = Number.isFinite(areaSqm) ? Math.max(0, areaSqm) : 0;
  const safeHeight = Number.isFinite(heightM) ? Math.max(0, heightM) : 0;
  const safePeople = Number.isFinite(people) ? Math.max(0, people) : 0;
  const safeKwhRate = Number.isFinite(kwhRate) ? Math.max(0, kwhRate) : 0;
  const safeHoursDay = Number.isFinite(hoursDay) ? Math.max(0, Math.min(24, hoursDay)) : 0;

  const volumeScale = safeHeight / 2.7;
  const sunMultiplier = sun === 'shaded' ? 0.9 : sun === 'sunny' ? 1.15 : 1;
  const extraPeople = Math.max(0, safePeople - 2) * 600;
  const kitchenLoad = hasKitchen ? 4000 : 0;

  const rawBtu = Math.round(safeArea * 650 * volumeScale * sunMultiplier + extraPeople + kitchenLoad);
  const roundedUnitBtu = safeArea > 0 ? Math.max(6000, Math.ceil(rawBtu / 1000) * 1000) : 0;
  const kwThermal = roundedUnitBtu * 0.000293071;
  const tons = roundedUnitBtu / 12000;
  const hpApprox = roundedUnitBtu / 9000;
  // Inverter average COP ~ 3.6 and 65% duty cycle
  const monthlyKwh = (kwThermal / 3.6) * 0.65 * safeHoursDay * 30;
  const monthlyCost = monthlyKwh * safeKwhRate;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Wind className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant">{c.subtitle}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <section className="md:col-span-7 bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.areaLabel}</label>
              <input
                type="number"
                min={4}
                max={300}
                value={areaSqm}
                onChange={(e) => setAreaSqm(Number(e.target.value) || 10)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.heightLabel}</label>
              <input
                type="number"
                min={2}
                max={6}
                step={0.1}
                value={heightM}
                onChange={(e) => setHeightM(Number(e.target.value) || 2.7)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.sunLabel}</label>
              <select
                value={sun}
                onChange={(e) => setSun(e.target.value as 'shaded' | 'avg' | 'sunny')}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm"
              >
                <option value="shaded">{c.shaded}</option>
                <option value="avg">{c.average}</option>
                <option value="sunny">{c.sunny}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.peopleLabel}</label>
              <input
                type="number"
                min={1}
                max={50}
                value={people}
                onChange={(e) => setPeople(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={hasKitchen}
              onChange={(e) => setHasKitchen(e.target.checked)}
              className="rounded border-border-subtle"
            />
            <span>{c.kitchenLabel}</span>
          </label>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border-subtle">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.kwhPriceLabel}</label>
              <input
                type="number"
                step={0.01}
                min={0.01}
                value={kwhRate}
                onChange={(e) => setKwhRate(Number(e.target.value) || 0.15)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.hoursDayLabel}</label>
              <input
                type="number"
                min={1}
                max={24}
                value={hoursDay}
                onChange={(e) => setHoursDay(Number(e.target.value) || 8)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </section>

        <section className="md:col-span-5 bg-primary-container text-on-primary rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">{c.recBtu}</div>
            <div className="text-4xl font-extrabold font-mono mt-1">
              {roundedUnitBtu.toLocaleString()} BTU/h
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/10 space-y-1 text-sm">
            <div className="text-xs opacity-80">{c.tonnageLabel}</div>
            <div className="font-mono font-bold text-lg">
              {tons.toFixed(2)} Ton · {kwThermal.toFixed(2)} kW · {hpApprox.toFixed(1)} HP
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/10 space-y-1 text-sm">
            <div className="text-xs opacity-80 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>{c.estCostLabel}</span>
            </div>
            <div className="font-mono font-bold text-lg">
              {monthlyCost.toFixed(2)} ({monthlyKwh.toFixed(0)} kWh/mo)
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
