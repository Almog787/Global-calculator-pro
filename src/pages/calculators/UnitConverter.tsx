import FAQ from '../../components/FAQ';
import { useEffect } from 'react';
import { useUrlState } from '../../hooks/useUrlState';
import { useRecordCalculation } from '../../hooks/useRecordCalculation';
import { useHistory } from '../../contexts/HistoryContext';
import SEO from '../../components/SEO';
import { useI18n } from '../../contexts/i18n';
import Breadcrumbs from '../../components/Breadcrumbs';
import RelatedCalculators from '../../components/RelatedCalculators';
import CopyButton from '../../components/CopyButton';
import ShareActions from '../../components/ShareActions';
import DisclaimerNotice from '../../components/DisclaimerNotice';
import CalculatorCapabilities from '../../components/CalculatorCapabilities';
import ExpertReviewBox from '../../components/ExpertReviewBox';
import CalculatorComparison from '../../components/CalculatorComparison';
import CalculatorBenchmarkCard from '../../components/CalculatorBenchmarkCard';

const conversions: Record<string, Record<string, (v: number) => number>> = {
  length: {
    'm-ft': v => v * 3.2808398950131,
    'ft-m': v => v / 3.2808398950131,
    'km-mi': v => v * 0.62137119223733,
    'mi-km': v => v / 0.62137119223733,
  },
  weight: {
    'kg-lbs': v => v * 2.2046226218488,
    'lbs-kg': v => v / 2.2046226218488,
  },
  temp: {
    'c-f': v => (v * 9/5) + 32,
    'f-c': v => (v - 32) * 5/9,
  }
};

export default function UnitConverter() {
  const { t, lang, guides } = useI18n();
  const { recordCalculation } = useHistory();
  const guide = guides['unit'] || { guideTitle: 'Guide & Formulas', guideDesc: 'Comprehensive calculation breakdown and FAQs.', faq: [] };
  const [val, setVal] = useUrlState<number | ''>('val', 1);
  const [cat, setCat] = useUrlState('cat', 'length');
  const [type, setType] = useUrlState('type', 'm-ft');

  const numericVal = typeof val === 'number' ? val : 0;
  const res = conversions[cat]?.[type]?.(numericVal) || 0;

  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'calculate', {
          event_category: 'Unit Converter',
          category: cat,
          conversion_type: type,
          value: numericVal
        });
      }
    }, 2000);
    return () => clearTimeout(handler);
  }, [numericVal, cat, type]);

  const numFormat = new Intl.NumberFormat(lang === 'en' ? 'en-US' : lang, { maximumFractionDigits: 4 });

  const categoryNames: Record<string, string> = {
    length: t.length,
    weight: t.weight,
    temp: t.temp
  };

  const formattedResult = Number.isFinite(res) ? numFormat.format(res) : '0';
  const uiLabels = {
    en: { conversionType: 'Conversion Type', valueToConvert: 'Value to Convert', convertedValue: 'Converted Value' },
    he: { conversionType: 'סוג המרה', valueToConvert: 'ערך להמרה', convertedValue: 'תוצאה מומרת' },
    es: { conversionType: 'Tipo de conversión', valueToConvert: 'Valor a convertir', convertedValue: 'Valor convertido' },
    fr: { conversionType: 'Type de conversion', valueToConvert: 'Valeur à convertir', convertedValue: 'Valeur convertie' },
    ar: { conversionType: 'نوع التحويل', valueToConvert: 'القيمة المطلوب تحويلها', convertedValue: 'القيمة المحولة' },
    ru: { conversionType: 'Тип конвертации', valueToConvert: 'Значение для перевода', convertedValue: 'Результат' },
  }[lang] || { conversionType: 'Conversion Type', valueToConvert: 'Value to Convert', convertedValue: 'Converted Value' };
  const unitLabels = type.replace('-', ' → ').toUpperCase();
  const historyEntry = {
    calculatorId: 'unit',
    title: {
      en: 'Unit Converter',
      he: 'ממיר יחידות',
      es: 'Conversor de Unidades',
      fr: 'Convertisseur d\'Unités',
      ar: 'محول الوحدات',
      ru: 'Конвертер величин',
    },
    summary: {
      en: `${numericVal} (${unitLabels})`,
      he: `${numericVal} (${unitLabels})`,
      es: `${numericVal} (${unitLabels})`,
      fr: `${numericVal} (${unitLabels})`,
      ar: `${numericVal} (${unitLabels})`,
      ru: `${numericVal} (${unitLabels})`,
    },
    result: {
      en: `${formattedResult}`,
      he: `${formattedResult}`,
      es: `${formattedResult}`,
      fr: `${formattedResult}`,
      ar: `${formattedResult}`,
      ru: `${formattedResult}`,
    },
    path: `/${lang}/unit-converter?val=${numericVal}&cat=${encodeURIComponent(cat)}&type=${encodeURIComponent(type)}`,
    badge: type.toUpperCase(),
  };

  useRecordCalculation(historyEntry);

  const handleSaveHistory = () => {
    recordCalculation(historyEntry);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-2">
      <Breadcrumbs items={[{ label: t.catMath || 'Math', path: `/${lang}/category/math` }, { label: t.unitConvTitle }]} />
      <article className="w-full bg-white rounded-2xl p-6 md:p-8 shadow-xs border border-stone-200/80">
        <SEO
        title={t.unitConvTitle}
        description={t.unitConvDesc}
        canonicalUrl={`/${lang}/unit-converter`}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: t.unitConvTitle,
          description: t.unitConvDesc,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          url: `https://globalcalcpro.com/${lang}/unit-converter`
        }}
      />
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-headline font-bold text-stone-900 tracking-tight mb-2">{t.unitConvTitle}</h1>
          <p className="text-stone-500 text-sm md:text-base leading-relaxed max-w-lg">{t.unitConvExplanation}</p>
        </div>

        <div className="space-y-6">
          <div className="flex border-b border-stone-200">
            {['length', 'weight', 'temp'].map(c => (
              <button
                key={c}
                type="button"
                onClick={() => { setCat(c); setType(Object.keys(conversions[c])[0]); }}
                className={`flex-1 pb-3 pt-2 font-bold uppercase tracking-wider text-xs transition-colors border-b-2 -mb-[2px] cursor-pointer ${cat === c ? 'text-blue-600 border-blue-600' : 'text-stone-600 border-transparent hover:text-stone-900'}`}
              >
                {categoryNames[c]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-5 bg-stone-50/60 p-5 rounded-2xl border border-stone-200/60">
              <div>
                <label htmlFor="unit-type-select" className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1.5 block">{uiLabels.conversionType}</label>
                <select
                  id="unit-type-select"
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-900 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer"
                  dir="ltr"
                >
                  {Object.keys(conversions[cat]).map(k => {
                    const [from, to] = k.split('-');
                    return <option key={k} value={k}>{from.toUpperCase()} ➝ {to.toUpperCase()}</option>;
                  })}
                </select>
              </div>

              <div>
                <label htmlFor="unit-value-input" className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1.5 block">{uiLabels.valueToConvert}</label>
                <input
                  id="unit-value-input"
                  type="number"
                  step="any"
                  dir="ltr"
                  value={val}
                  onChange={e => setVal(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-xl font-bold text-stone-900 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all shadow-2xs"
                />
              </div>
            </div>

            <div className="bg-stone-900 text-white rounded-2xl p-6 flex flex-col justify-between shadow-xs border border-stone-800 h-full">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs tracking-wider uppercase font-bold text-stone-300">{uiLabels.convertedValue}</span>
                  <CopyButton textToCopy={formattedResult} className="bg-stone-800 text-white border-stone-700 hover:bg-white hover:text-stone-900" />
                </div>
                <div className="text-3xl md:text-5xl font-headline font-bold text-blue-400 tracking-tight my-2 truncate" dir="ltr">
                  {formattedResult}
                </div>
              </div>
              <div className="text-xs text-stone-300 border-t border-stone-800 pt-3 font-mono" dir="ltr">
                {type.replace('-', ' ➝ ').toUpperCase()}
              </div>
            </div>

            <div className="border-t border-stone-200 pt-4 mt-4 md:col-span-2">
              <ShareActions
                calculatorTitle={t.unitConvTitle}
                calculatorPath="/unit-converter"
                onSaveHistory={handleSaveHistory}
              />
            </div>
          </div>
        </div>
      </article>

      {/* SEO EDUCATIONAL GUIDE & FORMULA BREAKDOWN */}
      <section className="w-full bg-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-xs border border-stone-200 mt-8 mb-8 space-y-8">
        <div className="border-b border-stone-200 pb-6">
          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-stone-900 tracking-tight mb-3">
            {guide.guideTitle}
          </h2>
          <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
            {guide.guideDesc}
          </p>
        </div>

        {guide.formulaHeading && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold">1</span>
              {guide.formulaHeading}
            </h3>
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 font-mono text-xs sm:text-sm text-stone-800 space-y-2">
              {guide.formulaLines?.map((line: string, idx: number) => (
                <div key={idx}>{line}</div>
              ))}
            </div>
          </div>
        )}
      </section>

      <CalculatorBenchmarkCard guideKey="unit" calcId="unit" />

      <CalculatorCapabilities calcId="unit" />

      <ExpertReviewBox category="math" className="mt-8" />

      <CalculatorComparison calcId="unit" />

      {/* General Disclaimer */}
      <DisclaimerNotice type="general" className="mt-8 mb-6" />

      <FAQ items={guide.faq} />

      <RelatedCalculators currentId="unit" />
    </div>
  );
}
