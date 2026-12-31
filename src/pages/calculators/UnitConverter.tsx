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
import { buildCanonicalUrl, localizePath } from '../../lib/seo/routesMetadata';
import { ArrowRightLeft, Sparkles } from 'lucide-react';
import { exportUnitTableToPdf } from '../../lib/export/pdfExport';
import {
  UNIT_CATEGORIES,
  buildConversionTable,
  convertManyUnits,
  convertToBest,
  convertValue,
  getLocalizedCategoryLabel,
  getLocalizedUnitLabel,
  getUnitCategory,
  parseConversionPair,
  type UnitCategory,
} from '../../lib/units';

const uiLabels = {
  en: { fromLabel: 'From Unit', toLabel: 'To Unit', valueLabel: 'Value to Convert', convertedValue: 'Converted Value', bestUnit: 'Auto best unit', swap: 'Swap units', quickRef: 'Quick Conversion Table', allUnits: 'Same Value in Other Units' },
  he: { fromLabel: 'מיחידה', toLabel: 'ליחידה', valueLabel: 'ערך להמרה', convertedValue: 'ערך מומר', bestUnit: 'יחידה אופטימלית אוטומטית', swap: 'החלף יחידות', quickRef: 'טבלת המרה מהירה', allUnits: 'אותו ערך ביחידות נוספות' },
  es: { fromLabel: 'Desde Unidad', toLabel: 'A Unidad', valueLabel: 'Valor a Convertir', convertedValue: 'Valor Convertido', bestUnit: 'Mejor unidad automática', swap: 'Intercambiar unidades', quickRef: 'Tabla de Conversión Rápida', allUnits: 'Mismo Valor en Otras Unidades' },
  fr: { fromLabel: 'De l’Unité', toLabel: 'Vers l’Unité', valueLabel: 'Valeur à Convertir', convertedValue: 'Valeur Convertie', bestUnit: 'Meilleure unité auto', swap: 'Inverser les unités', quickRef: 'Tableau de Conversion Rapide', allUnits: 'Même Valeur dans d’Autres Unités' },
  ar: { fromLabel: 'من وحدة', toLabel: 'إلى وحدة', valueLabel: 'القيمة المراد تحويلها', convertedValue: 'القيمة المحولة', bestUnit: 'أفضل وحدة تلقائية', swap: 'تبديل الوحدات', quickRef: 'جدول التحويل السريع', allUnits: 'نفس القيمة بوحدات أخرى' },
  ru: { fromLabel: 'Из единицы', toLabel: 'В единицу', valueLabel: 'Значение для конвертации', convertedValue: 'Результат конвертации', bestUnit: 'Оптимальная единица', swap: 'Поменять единицы', quickRef: 'Быстрая таблица перевода', allUnits: 'То же значение в других единицах' },
};

export default function UnitConverter() {
  const { t, lang, guides } = useI18n();
  const { recordCalculation } = useHistory();
  const labels = uiLabels[lang as keyof typeof uiLabels] || uiLabels.en;
  const guide = guides['unit'] || { guideTitle: 'Guide & Formulas', guideDesc: 'Comprehensive calculation breakdown and FAQs.', faq: [] };
  const [val, setVal] = useUrlState<number | ''>('val', 1);
  const [cat, setCat] = useUrlState('cat', 'length');
  const [type, setType] = useUrlState('type', 'm-ft');

  const activeCategory = getUnitCategory(cat);
  const [fromCode, toCode] = parseConversionPair(type, activeCategory);
  const fromUnit = activeCategory.units.find((u) => u.code === fromCode) || activeCategory.units[0];
  const toUnit = activeCategory.units.find((u) => u.code === toCode) || activeCategory.units[1] || activeCategory.units[0];

  const numericVal = typeof val === 'number' && Number.isFinite(val) ? val : 0;
  const res = convertValue(numericVal, fromUnit.code, toUnit.code);
  const bestResult = convertToBest(numericVal, fromUnit.code, lang);
  const multiResults = convertManyUnits(
    numericVal,
    fromUnit.code,
    activeCategory.units.map((u) => u.code),
  ).slice(0, 6);
  const tableRows = buildConversionTable(activeCategory.id, fromUnit.code, toUnit.code);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof window !== 'undefined' && (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag) {
        (window as unknown as { gtag: (...args: unknown[]) => void }).gtag('event', 'calculate', {
          event_category: 'Unit Converter',
          category: activeCategory.id,
          conversion_type: `${fromUnit.code}-${toUnit.code}`,
          value: numericVal,
        });
      }
    }, 2000);
    return () => clearTimeout(handler);
  }, [numericVal, activeCategory.id, fromUnit.code, toUnit.code]);

  const numFormat = new Intl.NumberFormat(lang === 'en' ? 'en-US' : lang, { maximumFractionDigits: 6 });
  const compactFormat = new Intl.NumberFormat(lang === 'en' ? 'en-US' : lang, { maximumFractionDigits: 4 });

  const formattedResult = Number.isFinite(res) ? compactFormat.format(res) : '0';
  const unitLabels = `${fromUnit.symbol} → ${toUnit.symbol}`;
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
      en: `${formattedResult} ${toUnit.symbol}`,
      he: `${formattedResult} ${toUnit.symbol}`,
      es: `${formattedResult} ${toUnit.symbol}`,
      fr: `${formattedResult} ${toUnit.symbol}`,
      ar: `${formattedResult} ${toUnit.symbol}`,
      ru: `${formattedResult} ${toUnit.symbol}`,
    },
    path: `${localizePath('/unit-converter', lang)}?val=${numericVal}&cat=${encodeURIComponent(activeCategory.id)}&type=${encodeURIComponent(`${fromUnit.code}-${toUnit.code}`)}`,
    badge: `${fromUnit.symbol}→${toUnit.symbol}`,
  };

  useRecordCalculation(historyEntry);

  const handleSaveHistory = () => {
    recordCalculation(historyEntry);
  };

  const handleSelectCategory = (nextCat: UnitCategory) => {
    const def = getUnitCategory(nextCat);
    setCat(def.id);
    setType(`${def.defaultFrom}-${def.defaultTo}`);
  };

  const handleSwap = () => {
    setType(`${toUnit.code}-${fromUnit.code}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-2">
      <Breadcrumbs items={[{ label: t.catMath || 'Math', path: localizePath('/category/math', lang) }, { label: t.unitConvTitle }]} />
      <article className="w-full bg-white rounded-2xl p-6 md:p-8 shadow-xs border border-stone-200/80">
        <SEO
          title={t.unitConvTitle}
          description={t.unitConvDesc}
          canonicalUrl={localizePath('/unit-converter', lang)}
          structuredData={{
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: t.unitConvTitle,
            description: t.unitConvDesc,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            url: buildCanonicalUrl(lang, '/unit-converter'),
          }}
        />
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-headline font-bold text-stone-900 tracking-tight mb-2">{t.unitConvTitle}</h1>
          <p className="text-stone-500 text-sm md:text-base leading-relaxed max-w-xl">{t.unitConvExplanation}</p>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-1 border-b border-stone-200">
            {UNIT_CATEGORIES.map((category) => {
              const active = activeCategory.id === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  className={`px-3 pb-3 pt-2 font-bold uppercase tracking-wider text-xs transition-colors border-b-2 -mb-[2px] cursor-pointer ${
                    active ? 'text-blue-600 border-blue-600' : 'text-stone-600 border-transparent hover:text-stone-900'
                  }`}
                >
                  {getLocalizedCategoryLabel(category.id, lang)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-4 bg-stone-50/60 p-5 rounded-2xl border border-stone-200/60">
              <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
                <div>
                  <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1.5 block">{labels.fromLabel}</label>
                  <select
                    value={fromUnit.code}
                    onChange={(e) => setType(`${e.target.value}-${toUnit.code}`)}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer"
                  >
                    {activeCategory.units.map((u) => (
                      <option key={u.code} value={u.code}>
                        {u.symbol} — {getLocalizedUnitLabel(u.code, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleSwap}
                  title={labels.swap}
                  aria-label={labels.swap}
                  className="p-2.5 bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>

                <div>
                  <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1.5 block">{labels.toLabel}</label>
                  <select
                    value={toUnit.code}
                    onChange={(e) => setType(`${fromUnit.code}-${e.target.value}`)}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer"
                  >
                    {activeCategory.units.map((u) => (
                      <option key={u.code} value={u.code}>
                        {u.symbol} — {getLocalizedUnitLabel(u.code, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1.5 block">{labels.valueLabel}</label>
                <input
                  type="number"
                  value={val}
                  onChange={(e) => setVal(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-xl font-bold text-stone-900 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all shadow-2xs"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="bg-stone-900 text-white rounded-2xl p-6 flex flex-col justify-between shadow-xs border border-stone-800 h-full space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs tracking-wider uppercase font-bold text-stone-400">{labels.convertedValue}</span>
                  <CopyButton textToCopy={`${numFormat.format(res)} ${toUnit.symbol}`} className="bg-stone-800 text-white border-stone-700 hover:bg-white hover:text-stone-900" />
                </div>
                <div className="text-3xl md:text-5xl font-headline font-bold text-blue-400 tracking-tight my-2 truncate" dir="ltr">
                  {Number.isFinite(res) ? numFormat.format(res) : '0'}{' '}
                  <span className="text-xl md:text-2xl text-blue-200">{toUnit.symbol}</span>
                </div>
              </div>

              {bestResult && bestResult.unit !== toUnit.symbol && (
                <div className="flex items-center gap-2 text-xs text-emerald-300 bg-stone-800/80 border border-stone-700 rounded-xl px-3 py-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{labels.bestUnit}:</span>
                  <strong className="font-mono" dir="ltr">
                    {compactFormat.format(bestResult.quantity)} {bestResult.unit}
                  </strong>
                  <span className="text-stone-400">({bestResult.label})</span>
                </div>
              )}

              <div className="text-xs text-stone-400 border-t border-stone-800 pt-3 font-mono" dir="ltr">
                {numericVal} {fromUnit.symbol} = {numFormat.format(res)} {toUnit.symbol}
              </div>
            </div>
          </div>

          {/* Multi-unit preview */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/70">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">{labels.allUnits}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {multiResults.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setType(`${fromUnit.code}-${item.code}`)}
                  className={`p-3 rounded-xl border text-start transition-colors cursor-pointer ${
                    item.code === toUnit.code
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'bg-white border-stone-200 hover:border-stone-300 text-stone-800'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-stone-500 truncate">{getLocalizedUnitLabel(item.code, lang)}</div>
                  <div className="text-sm font-bold font-mono mt-0.5 truncate" dir="ltr">
                    {compactFormat.format(item.value)} {item.symbol}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Precomputed Quick Reference Table */}
          <div className="overflow-x-auto rounded-2xl border border-stone-200">
            <div className="bg-stone-50 px-4 py-2.5 border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-600">
              {labels.quickRef}: <span dir="ltr">{fromUnit.symbol} → {toUnit.symbol}</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white border-b border-stone-200 text-stone-500 text-xs">
                  <th className="py-2 px-4 text-start font-semibold">{getLocalizedUnitLabel(fromUnit.code, lang)} ({fromUnit.symbol})</th>
                  <th className="py-2 px-4 text-start font-semibold">{getLocalizedUnitLabel(toUnit.code, lang)} ({toUnit.symbol})</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row) => (
                  <tr key={row.input} className="border-b border-stone-100 last:border-b-0 bg-white">
                    <td className="py-2 px-4 font-mono text-stone-700" dir="ltr">{compactFormat.format(row.input)} {fromUnit.symbol}</td>
                    <td className="py-2 px-4 font-mono font-semibold text-stone-900" dir="ltr">{compactFormat.format(row.output)} {toUnit.symbol}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-stone-200 pt-4">
            <ShareActions
              calculatorTitle={t.unitConvTitle}
              calculatorPath="/unit-converter"
              onSaveHistory={handleSaveHistory}
              onExportPdf={() =>
                exportUnitTableToPdf({
                  fromSymbol: fromUnit.symbol,
                  toSymbol: toUnit.symbol,
                  rows: tableRows,
                })
              }
            />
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

      <ExpertReviewBox category="math" calcId="unit" className="mt-8" />

      <CalculatorComparison calcId="unit" />

      {/* General Disclaimer */}
      <DisclaimerNotice type="general" className="mt-8 mb-6" />

      <FAQ items={guide.faq} />

      <RelatedCalculators currentId="unit" />
    </div>
  );
}
