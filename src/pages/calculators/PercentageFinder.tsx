import { useEffect } from 'react';
import { useUrlState } from '../../hooks/useUrlState';
import { useRecordCalculation } from '../../hooks/useRecordCalculation';
import { useHistory } from '../../contexts/HistoryContext';
import SEO from '../../components/SEO';
import Decimal from 'decimal.js';
import { useI18n } from '../../contexts/i18n';
import Breadcrumbs from '../../components/Breadcrumbs';
import RelatedCalculators from '../../components/RelatedCalculators';
import CopyButton from '../../components/CopyButton';
import VisualRatioBar from '../../components/VisualRatioBar';
import PresetChips from '../../components/PresetChips';
import FAQ from '../../components/FAQ';
import ShareActions from '../../components/ShareActions';
import DisclaimerNotice from '../../components/DisclaimerNotice';
import CalculatorGuide from '../../components/CalculatorGuide';
import { localizePath } from '../../lib/seo/routesMetadata';

export default function PercentageFinder() {
  const { t, lang, guides } = useI18n();
  const { recordCalculation } = useHistory();
  const guide = guides['percentage'] || { guideTitle: 'Guide & Formulas', guideDesc: 'Comprehensive calculation breakdown and FAQs.', faq: [] };
  const isHebrew = lang === 'he';

  // Active Mode: 'of' | 'isWhat' | 'change' | 'discount' | 'reverse'
  const [activeTab, setActiveTab] = useUrlState<'of' | 'isWhat' | 'change' | 'discount' | 'reverse'>('activeTab', 'of');

  // Calculator % key interactive guide active scenario
  const [keyScenario, setKeyScenario] = useUrlState<'find' | 'add' | 'discount' | 'margin'>('keyScenario', 'find');

  // Mode 1: What is X% of Y?
  const [val1A, setVal1A] = useUrlState<number | ''>('val1A', 20);
  const [val1B, setVal1B] = useUrlState<number | ''>('val1B', 150);

  const res1 = (() => {
    try {
      const a = new Decimal(val1A || 0);
      const b = new Decimal(val1B || 0);
      return a.div(100).mul(b).toNumber();
    } catch {
      return 0;
    }
  })();

  // Mode 2: X is what % of Y?
  const [val2A, setVal2A] = useUrlState<number | ''>('val2A', 50);
  const [val2B, setVal2B] = useUrlState<number | ''>('val2B', 200);

  const res2 = (() => {
    try {
      const b = new Decimal(val2B || 0);
      if (b.isZero()) return 0;
      return new Decimal(val2A || 0).div(b).mul(100).toNumber();
    } catch {
      return 0;
    }
  })();

  // Mode 3: Percentage Change (From X to Y)
  const [val3A, setVal3A] = useUrlState<number | ''>('val3A', 100);
  const [val3B, setVal3B] = useUrlState<number | ''>('val3B', 125);

  const res3 = (() => {
    try {
      const a = new Decimal(val3A || 0);
      if (a.isZero()) return 0;
      const b = new Decimal(val3B || 0);
      return b.sub(a).div(a.abs()).mul(100).toNumber();
    } catch {
      return 0;
    }
  })();

  // Mode 4: Discount (Price - Discount% = Sale Price & Saved)
  const [val4Price, setVal4Price] = useUrlState<number | ''>('val4Price', 80);
  const [val4Discount, setVal4Discount] = useUrlState<number | ''>('val4Discount', 25);

  const res4Savings = (() => {
    try {
      const p = new Decimal(val4Price || 0);
      const d = new Decimal(val4Discount || 0);
      return p.mul(d).div(100).toNumber();
    } catch {
      return 0;
    }
  })();

  const res4Final = (() => {
    try {
      const p = new Decimal(val4Price || 0);
      return p.sub(res4Savings).toNumber();
    } catch {
      return 0;
    }
  })();

  // Mode 5: Reverse Percentage (X is Y% of what number?)
  const [val5Part, setVal5Part] = useUrlState<number | ''>('val5Part', 40);
  const [val5Perc, setVal5Perc] = useUrlState<number | ''>('val5Perc', 20);

  const res5Total = (() => {
    try {
      const p = new Decimal(val5Part || 0);
      const perc = new Decimal(val5Perc || 0);
      if (perc.isZero()) return 0;
      return p.div(perc).mul(100).toNumber();
    } catch {
      return 0;
    }
  })();

  // Analytics event tracking
  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'calculate', {
          event_category: 'Percentage Finder',
          activeTab,
          val1A, val1B,
          val2A, val2B,
          val3A, val3B,
          val4Price, val4Discount,
          val5Part, val5Perc,
        });
      }
    }, 2000);
    return () => clearTimeout(handler);
  }, [activeTab, val1A, val1B, val2A, val2B, val3A, val3B, val4Price, val4Discount, val5Part, val5Perc]);

  const numFormat = new Intl.NumberFormat(lang === 'en' ? 'en-US' : lang, { maximumFractionDigits: 4 });

  const historySummary = (() => {
    switch (activeTab) {
      case 'isWhat':
        return {
          text: `${val2A || 0} / ${val2B || 0}`,
          res: `${numFormat.format(res2)}%`,
          query: `activeTab=isWhat&val2A=${val2A || 0}&val2B=${val2B || 0}`,
        };
      case 'change':
        return {
          text: `${val3A || 0} → ${val3B || 0}`,
          res: `${res3 > 0 ? '+' : ''}${numFormat.format(res3)}%`,
          query: `activeTab=change&val3A=${val3A || 0}&val3B=${val3B || 0}`,
        };
      case 'discount':
        return {
          text: `${val4Price || 0} - ${val4Discount || 0}%`,
          res: `${numFormat.format(res4Final)}`,
          query: `activeTab=discount&val4Price=${val4Price || 0}&val4Discount=${val4Discount || 0}`,
        };
      case 'reverse':
        return {
          text: `${val5Part || 0} = ${val5Perc || 0}%`,
          res: `${numFormat.format(res5Total)}`,
          query: `activeTab=reverse&val5Part=${val5Part || 0}&val5Perc=${val5Perc || 0}`,
        };
      case 'of':
      default:
        return {
          text: `${val1A || 0}% × ${val1B || 0}`,
          res: `${numFormat.format(res1)}`,
          query: `activeTab=of&val1A=${val1A || 0}&val1B=${val1B || 0}`,
        };
    }
  })();

  const historyEntry = {
    calculatorId: 'percentage',
    title: {
      en: 'Percentage Calculator',
      he: 'מחשבון אחוזים',
      es: 'Calculadora de Porcentajes',
      fr: 'Calculateur de Pourcentage',
      ar: 'حاسبة النسبة المئوية',
      ru: 'Калькулятор процентов',
    },
    summary: {
      en: historySummary.text,
      he: historySummary.text,
      es: historySummary.text,
      fr: historySummary.text,
      ar: historySummary.text,
      ru: historySummary.text,
    },
    result: {
      en: historySummary.res,
      he: historySummary.res,
      es: historySummary.res,
      fr: historySummary.res,
      ar: historySummary.res,
      ru: historySummary.res,
    },
    path: `${localizePath('/percentage-finder', lang)}?${historySummary.query}`,
    badge: historySummary.res,
  };

  useRecordCalculation(historyEntry);

  const handleSaveHistory = () => {
    recordCalculation(historyEntry);
  };

  // Schema.org JSON-LD structured data for SEO
  const jsonLdData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "name": "GlobalCalc Pro Percent Finder & Percentage Calculator",
        "url": "https://globalcalcpro.com/percentage-finder",
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "All",
        "browserRequirements": "Requires JavaScript",
        "description": "Free online percent finder & percentage calculator. Learn how to find a percentage of a number, calculate percentage changes, discounts, and how to use the percent key on a calculator.",
      },
      {
        "@type": "HowTo",
        "name": "How to Find a Percentage of a Number",
        "description": "Learn how to find a percentage of any number step-by-step using a simple formula.",
        "step": [
          {
            "@type": "HowToStep",
            "name": "Convert Percentage to Decimal",
            "text": "Divide the percentage rate by 100. For example, 20% becomes 0.20."
          },
          {
            "@type": "HowToStep",
            "name": "Multiply by Total Value",
            "text": "Multiply the decimal value by the total number. For example, 0.20 × 150."
          },
          {
            "@type": "HowToStep",
            "name": "Get Final Result",
            "text": "The output is the calculated percentage value. In this example, 20% of 150 equals 30."
          }
        ]
      },
      {
        "@type": "HowTo",
        "name": "How to Use the Percent Key on a Calculator",
        "description": "Learn how to use the % key on standard physical calculators and mobile phones to find percentages, calculate discounts, and add taxes.",
        "step": [
          {
            "@type": "HowToStep",
            "name": "Finding Percentage of a Number",
            "text": "Type Base Number, press multiply [×], type Percentage rate, then press [%]. For example, 150 × 20 % = 30."
          },
          {
            "@type": "HowToStep",
            "name": "Adding a Percentage (Tax / Tip)",
            "text": "Type Base Number, press plus [+], type Percentage rate, then press [%] and [=]. For example, 100 + 15 % = 115."
          },
          {
            "@type": "HowToStep",
            "name": "Subtracting a Percentage (Discount)",
            "text": "Type Original Price, press minus [-], type Discount %, then press [%] and [=]. For example, 80 - 25 % = 60."
          }
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": guide.faq.map((item: any) => ({
          "@type": "Question",
          "name": item.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.answer
          }
        }))
      }
    ]
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-2">
      <Breadcrumbs items={[{ label: t.catMath || 'Math', path: localizePath('/category/math', lang) }, { label: t.percFinderTitle }]} />

      <SEO
        title={
          isHebrew
            ? 'מחשבון אחוזים ומציאת אחוזים - איך לחשב אחוזים בקלות'
            : 'Percent Finder & Percentage Calculator - How to Find a Percentage Online'
        }
        description={
          isHebrew
            ? 'מחשבון אחוזים חינמי ומדויק. למדו איך למצוא אחוז מתוך מספר, איך להשתמש במקש האחוזים (%) במחשבון, ולחשב שינוי באחוזים והנחות עם נוסחאות והסברים.'
            : 'Free online Percent Finder & Percentage Calculator. Learn how to find a percentage of any number, calculate percentage changes, and how to use the percent (%) key on a calculator.'
        }
        canonicalUrl={localizePath('/percentage-finder', lang)}
        structuredData={jsonLdData}
      />

      {/* Main Interactive Tool Container */}
      <article className="w-full bg-white rounded-2xl p-4 sm:p-6 md:p-8 shadow-xs border border-stone-200/80 mb-10">
        
        {/* Header Title & Intro */}
        <div className="mb-6 border-b border-stone-100 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-headline font-bold text-stone-900 tracking-tight">
                {isHebrew ? 'מחשבון אחוזים ומציאת אחוזים (Percent Finder)' : 'Percent Finder & Calculator'}
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-1">
                {isHebrew
                  ? 'כלי מהיר ומדויק למציאת אחוז מתוך מספר, אחוז שינוי, הנחות, וחישוב אחוז הפוך.'
                  : 'Fast, comprehensive calculator to find percentage of a number, percentage change, sales discounts, and reverse percentages.'}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                <span className="material-symbols-outlined text-[14px] mr-1" aria-hidden="true" translate="no">bolt</span>
                Instant Calculation
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs for Calculator Modes */}
        <div className="flex flex-wrap gap-2 mb-6 p-1.5 bg-stone-100/80 rounded-xl border border-stone-200/60">
          <button
            type="button"
            onClick={() => setActiveTab('of')}
            className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'of'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            {isHebrew ? 'X% מתוך Y' : 'X% of Y'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('isWhat')}
            className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'isWhat'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            {isHebrew ? 'X איזה % מ-Y' : 'X is what % of Y'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('change')}
            className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'change'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            {isHebrew ? 'אחוז שינוי' : '% Change (Increase/Decrease)'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('discount')}
            className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'discount'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            {isHebrew ? 'הנחה ומחיר סופי' : 'Discount & Sale Price'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reverse')}
            className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'reverse'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            {isHebrew ? 'אחוז הפוך (100%)' : 'Reverse Percentage'}
          </button>
        </div>

        {/* ACTIVE TAB 1: What is X% of Y? */}
        {activeTab === 'of' && (
          <div className="space-y-6 bg-stone-50/70 p-4 sm:p-6 rounded-2xl border border-stone-200/60 transition-all">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Input X */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'אחוז (X%)' : 'Percentage (X%)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={val1A}
                      onChange={(e) => setVal1A(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                      placeholder="e.g. 20"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-600 font-bold text-sm">
                      %
                    </span>
                  </div>
                  <PresetChips
                    className="mt-2"
                    presets={[5, 10, 15, 20, 25, 50, 75]}
                    selectedValue={typeof val1A === 'number' ? val1A : undefined}
                    onSelect={(v) => setVal1A(v)}
                  />
                </div>

                {/* Input Y */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'מתוך המספר (Y)' : 'Of Total Number (Y)'}
                  </label>
                  <input
                    type="number"
                    value={val1B}
                    onChange={(e) => setVal1B(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 150"
                  />
                  <PresetChips
                    className="mt-2"
                    presets={[50, 100, 200, 500, 1000]}
                    selectedValue={typeof val1B === 'number' ? val1B : undefined}
                    onSelect={(v) => setVal1B(v)}
                    unit=""
                  />
                </div>
              </div>

              {/* Output Result Card */}
              <div className="lg:w-72 bg-blue-600 text-white rounded-xl p-4 flex flex-col justify-between shadow-xs border border-blue-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                    {isHebrew ? 'תוצאה מחושבת' : 'Calculated Result'}
                  </span>
                  <CopyButton
                    textToCopy={res1.toString()}
                    className="bg-blue-500/80 text-white border-blue-400 hover:bg-white hover:text-blue-700"
                  />
                </div>
                <div className="text-3xl sm:text-4xl font-headline font-extrabold my-2 tracking-tight">
                  {!isNaN(res1) ? numFormat.format(res1) : '0'}
                </div>
                <div className="text-xs text-blue-100 border-t border-blue-500/60 pt-2 font-mono">
                  ({val1A || 0} ÷ 100) × {val1B || 0} = {res1}
                </div>
              </div>
            </div>

            {/* Visual Bar Indicator */}
            <VisualRatioBar
              percentage={typeof val1A === 'number' ? val1A : 0}
              label={isHebrew ? `יחס ויזואלי של ${val1A || 0}% מתוך ${val1B || 0}` : `Visual proportion of ${val1A || 0}%`}
            />
          </div>
        )}

        {/* ACTIVE TAB 2: X is what % of Y? */}
        {activeTab === 'isWhat' && (
          <div className="space-y-6 bg-stone-50/70 p-4 sm:p-6 rounded-2xl border border-stone-200/60 transition-all">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Input X */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'חלק (X)' : 'Part Value (X)'}
                  </label>
                  <input
                    type="number"
                    value={val2A}
                    onChange={(e) => setVal2A(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 50"
                  />
                </div>

                {/* Input Y */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'סך הכל (Y)' : 'Total Value (Y)'}
                  </label>
                  <input
                    type="number"
                    value={val2B}
                    onChange={(e) => setVal2B(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 200"
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="self-center">
                <button
                  type="button"
                  onClick={() => {
                    const temp = val2A;
                    setVal2A(val2B);
                    setVal2B(temp);
                  }}
                  className="px-3 py-2 bg-stone-200 text-stone-700 hover:bg-stone-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  title="Swap values"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true" translate="no">swap_horiz</span>
                  <span>{isHebrew ? 'החלף' : 'Swap'}</span>
                </button>
              </div>

              {/* Output Result Card */}
              <div className="lg:w-72 bg-emerald-700 text-white rounded-xl p-4 flex flex-col justify-between shadow-xs border border-emerald-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                    {isHebrew ? 'אחוז המייצג' : 'Calculated Percentage'}
                  </span>
                  <CopyButton
                    textToCopy={`${numFormat.format(res2)}%`}
                    className="bg-emerald-600 text-white border-emerald-500 hover:bg-white hover:text-emerald-800"
                  />
                </div>
                <div className="text-3xl sm:text-4xl font-headline font-extrabold my-2 tracking-tight" dir="ltr">
                  {!isNaN(res2) ? numFormat.format(res2) : '0'}%
                </div>
                <div className="text-xs text-emerald-100 border-t border-emerald-600/60 pt-2 font-mono" dir="ltr">
                  ({val2A || 0} ÷ {val2B || 0}) × 100 = {numFormat.format(res2)}%
                </div>
              </div>
            </div>

            {/* Visual Ratio Bar */}
            <VisualRatioBar
              percentage={res2}
              label={isHebrew ? `יחס של ${val2A || 0} מתוך ${val2B || 0}` : `Proportion of ${val2A || 0} out of ${val2B || 0}`}
            />
          </div>
        )}

        {/* ACTIVE TAB 3: Percentage Change (Increase / Decrease) */}
        {activeTab === 'change' && (
          <div className="space-y-6 bg-stone-50/70 p-4 sm:p-6 rounded-2xl border border-stone-200/60 transition-all">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Input A */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'ערך מקורי (מ-)' : 'Original Value (From)'}
                  </label>
                  <input
                    type="number"
                    value={val3A}
                    onChange={(e) => setVal3A(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 100"
                  />
                </div>

                {/* Input B */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'ערך חדש (ל-)' : 'New Value (To)'}
                  </label>
                  <input
                    type="number"
                    value={val3B}
                    onChange={(e) => setVal3B(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 125"
                  />
                </div>
              </div>

              {/* Output Result Card */}
              <div
                className={`lg:w-72 text-white rounded-xl p-4 flex flex-col justify-between shadow-xs border transition-colors ${
                  res3 > 0
                    ? 'bg-emerald-600 border-emerald-700'
                    : res3 < 0
                    ? 'bg-rose-600 border-rose-700'
                    : 'bg-stone-700 border-stone-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-90">
                    {res3 > 0
                      ? isHebrew ? 'עלייה באחוזים' : 'Percentage Increase'
                      : res3 < 0
                      ? isHebrew ? 'ירידה באחוזים' : 'Percentage Decrease'
                      : isHebrew ? 'ללא שינוי' : 'No Change'}
                  </span>
                  <CopyButton
                    textToCopy={`${res3 > 0 ? '+' : ''}${numFormat.format(res3)}%`}
                    className="bg-white/20 text-white border-white/30 hover:bg-white hover:text-stone-900"
                  />
                </div>
                <div className="text-3xl sm:text-4xl font-headline font-extrabold my-2 tracking-tight" dir="ltr">
                  {!isNaN(res3) ? (res3 > 0 ? '+' : '') + numFormat.format(res3) : '0'}%
                </div>
                <div className="text-xs opacity-90 border-t border-white/20 pt-2 font-mono" dir="ltr">
                  (({val3B || 0} - {val3A || 0}) ÷ {val3A || 0}) × 100
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE TAB 4: Discount & Sale Price */}
        {activeTab === 'discount' && (
          <div className="space-y-6 bg-stone-50/70 p-4 sm:p-6 rounded-2xl border border-stone-200/60 transition-all">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Original Price */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'מחיר מקורי' : 'Original Price ($)'}
                  </label>
                  <input
                    type="number"
                    value={val4Price}
                    onChange={(e) => setVal4Price(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 80"
                  />
                </div>

                {/* Discount Percentage */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'אחוז הנחה' : 'Discount Percentage (%)'}
                  </label>
                  <input
                    type="number"
                    value={val4Discount}
                    onChange={(e) => setVal4Discount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 25"
                  />
                  <PresetChips
                    className="mt-2"
                    presets={[10, 15, 20, 25, 30, 50, 70]}
                    selectedValue={typeof val4Discount === 'number' ? val4Discount : undefined}
                    onSelect={(v) => setVal4Discount(v)}
                  />
                </div>
              </div>

              {/* Output Result Card */}
              <div className="lg:w-80 bg-stone-900 text-white rounded-xl p-4 flex flex-col justify-between shadow-xs border border-stone-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    {isHebrew ? 'מחיר לאחר הנחה' : 'Final Sale Price'}
                  </span>
                  <CopyButton
                    textToCopy={res4Final.toString()}
                    className="bg-stone-800 text-white border-stone-700 hover:bg-white hover:text-stone-900"
                  />
                </div>
                <div className="text-3xl sm:text-4xl font-headline font-extrabold my-2 text-emerald-400 tracking-tight">
                  {!isNaN(res4Final) ? numFormat.format(res4Final) : '0'}
                </div>
                <div className="text-xs text-stone-300 border-t border-stone-800 pt-2 flex justify-between items-center">
                  <span>{isHebrew ? 'סך חיסכון:' : 'You Save:'}</span>
                  <span className="font-bold text-amber-400">{numFormat.format(res4Savings)} ({val4Discount || 0}%)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE TAB 5: Reverse Percentage */}
        {activeTab === 'reverse' && (
          <div className="space-y-6 bg-stone-50/70 p-4 sm:p-6 rounded-2xl border border-stone-200/60 transition-all">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Part Value */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'הסכום החלקי (X)' : 'Partial Amount (X)'}
                  </label>
                  <input
                    type="number"
                    value={val5Part}
                    onChange={(e) => setVal5Part(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 40"
                  />
                </div>

                {/* What % it represents */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    {isHebrew ? 'כמה % הוא מהווה?' : 'Which % does it represent?'}
                  </label>
                  <input
                    type="number"
                    value={val5Perc}
                    onChange={(e) => setVal5Perc(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
                    placeholder="e.g. 20"
                  />
                </div>
              </div>

              {/* Output Result Card */}
              <div className="lg:w-72 bg-indigo-700 text-white rounded-xl p-4 flex flex-col justify-between shadow-xs border border-indigo-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    {isHebrew ? 'הסכום המלא (100%)' : 'Original Total (100%)'}
                  </span>
                  <CopyButton
                    textToCopy={res5Total.toString()}
                    className="bg-indigo-600 text-white border-indigo-500 hover:bg-white hover:text-indigo-900"
                  />
                </div>
                <div className="text-3xl sm:text-4xl font-headline font-extrabold my-2 tracking-tight">
                  {!isNaN(res5Total) ? numFormat.format(res5Total) : '0'}
                </div>
                <div className="text-xs text-indigo-200 border-t border-indigo-600/60 pt-2 font-mono">
                  ({val5Part || 0} ÷ {val5Perc || 0}) × 100 = {numFormat.format(res5Total)}
                </div>
              </div>
            </div>
          </div>
        )}

        <ShareActions
          calculatorTitle={t.percFinderTitle}
          calculatorPath="/percentage-finder"
          onSaveHistory={handleSaveHistory}
        />
      </article>

      {/* SPECIAL INTERACTIVE SECTION: "How to Use the Percent (%) Key on a Calculator" */}
      <section className="w-full bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-md border border-stone-700 mb-10 space-y-6">
        <div className="border-b border-stone-700 pb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-3">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true" translate="no">calculate</span>
            {isHebrew ? 'מדריך שימוש במקש האחוזים' : 'Calculator Guide'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-white tracking-tight">
            {isHebrew ? 'איך להשתמש במקש האחוזים (%) במחשבון?' : 'How to Use the Percent (%) Key on a Calculator'}
          </h2>
          <p className="text-stone-300 text-sm sm:text-base mt-2 max-w-3xl leading-relaxed">
            {isHebrew
              ? 'מקש ה-% במחשבון שולחני רגיל ובמחשבון הסמארטפון חוסך חישובים ידניים. בחרו את הפעולה שברצונכם לבצע כדי לראות את סדר הלחיצות המדויק:'
              : 'The % key on standard physical calculators and smartphone apps automates percentage math. Select a calculation goal below to see the exact sequence of keys to press:'}
          </p>
        </div>

        {/* Keystroke Scenario Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => setKeyScenario('find')}
            className={`p-3 rounded-xl text-xs sm:text-sm font-bold text-center transition-all cursor-pointer border ${
              keyScenario === 'find'
                ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
            }`}
          >
            {isHebrew ? '1. אחוז ממספר' : '1. Find % of Number'}
          </button>
          <button
            type="button"
            onClick={() => setKeyScenario('discount')}
            className={`p-3 rounded-xl text-xs sm:text-sm font-bold text-center transition-all cursor-pointer border ${
              keyScenario === 'discount'
                ? 'bg-rose-600 text-white border-rose-400 shadow-sm'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
            }`}
          >
            {isHebrew ? '2. הפחתת הנחה' : '2. Subtract Discount'}
          </button>
          <button
            type="button"
            onClick={() => setKeyScenario('add')}
            className={`p-3 rounded-xl text-xs sm:text-sm font-bold text-center transition-all cursor-pointer border ${
              keyScenario === 'add'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
            }`}
          >
            {isHebrew ? '3. הוספת מע"מ / טיפ' : '3. Add Tax / Tip'}
          </button>
          <button
            type="button"
            onClick={() => setKeyScenario('margin')}
            className={`p-3 rounded-xl text-xs sm:text-sm font-bold text-center transition-all cursor-pointer border ${
              keyScenario === 'margin'
                ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
            }`}
          >
            {isHebrew ? '4. חישוב מרווח רווח' : '4. Markup / Margin'}
          </button>
        </div>

        {/* Keystroke Visual Display */}
        <div className="bg-stone-950 p-5 sm:p-6 rounded-2xl border border-stone-800 space-y-4">
          <div className="text-xs uppercase tracking-wider text-amber-400 font-bold">
            {keyScenario === 'find' && (isHebrew ? 'תרחיש: מציאת 20% מתוך 150' : 'Scenario: Find 20% of 150')}
            {keyScenario === 'discount' && (isHebrew ? 'תרחיש: הנחה של 25% על פריט שעולה $80' : 'Scenario: 25% Discount on an $80 Item')}
            {keyScenario === 'add' && (isHebrew ? 'תרחיש: הוספת 15% טיפ או מע"מ על חשבון של $100' : 'Scenario: Add 15% Tax or Tip to a $100 Bill')}
            {keyScenario === 'margin' && (isHebrew ? 'תרחיש: תמחור עם מרווח רווח של 20% על עלות $200' : 'Scenario: Pricing for a 20% Profit Margin on $200 Cost')}
          </div>

          {/* Interactive Calculator Keys Sequence */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 py-2" dir="ltr">
            {keyScenario === 'find' && (
              <>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">150</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-blue-600 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-blue-500">×</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">20</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-amber-500 text-stone-950 font-mono font-extrabold text-sm sm:text-base rounded-lg border border-amber-400 ring-2 ring-amber-400/50">%</span>
                <span className="text-stone-400 font-bold">=</span>
                <span className="px-4 py-2 bg-emerald-700 text-white font-mono font-extrabold text-lg sm:text-xl rounded-lg border border-emerald-500">30</span>
              </>
            )}
            {keyScenario === 'discount' && (
              <>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">80</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-rose-600 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-rose-500">-</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">25</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-amber-500 text-stone-950 font-mono font-extrabold text-sm sm:text-base rounded-lg border border-amber-400 ring-2 ring-amber-400/50">%</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-700 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-600">=</span>
                <span className="text-stone-400 font-bold">=</span>
                <span className="px-4 py-2 bg-emerald-700 text-white font-mono font-extrabold text-lg sm:text-xl rounded-lg border border-emerald-500">60</span>
              </>
            )}
            {keyScenario === 'add' && (
              <>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">100</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-emerald-600 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-emerald-500">+</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">15</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-amber-500 text-stone-950 font-mono font-extrabold text-sm sm:text-base rounded-lg border border-amber-400 ring-2 ring-amber-400/50">%</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-700 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-600">=</span>
                <span className="text-stone-400 font-bold">=</span>
                <span className="px-4 py-2 bg-emerald-700 text-white font-mono font-extrabold text-lg sm:text-xl rounded-lg border border-emerald-500">115</span>
              </>
            )}
            {keyScenario === 'margin' && (
              <>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">200</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-amber-600 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-amber-500">÷</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-stone-800 text-white font-mono font-bold text-sm sm:text-base rounded-lg border border-stone-700 shadow-inner">80</span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-2 bg-amber-500 text-stone-950 font-mono font-extrabold text-sm sm:text-base rounded-lg border border-amber-400 ring-2 ring-amber-400/50">%</span>
                <span className="text-stone-400 font-bold">=</span>
                <span className="px-4 py-2 bg-emerald-700 text-white font-mono font-extrabold text-lg sm:text-xl rounded-lg border border-emerald-500">250</span>
              </>
            )}
          </div>

          <div className="text-stone-300 text-xs sm:text-sm bg-stone-900 p-3.5 rounded-xl border border-stone-800">
            <strong>{isHebrew ? 'הסבר שלב-אחר-שלב:' : 'How it works under the hood:'}</strong>{' '}
            {keyScenario === 'find' && (
              isHebrew
                ? 'לחיצה על מקש ה-% מחלקת את המספר האחרון שהוזן (20) ב-100 ומכפילה אותו במספר הראשון (150). התוצאה המיידית היא 30.'
                : 'Pressing % converts the second input (20) into a 0.20 rate and multiplies it with the initial base (150), immediately displaying 30.'
            )}
            {keyScenario === 'discount' && (
              isHebrew
                ? 'המחשבון מחשב את סכום ההנחה (25% מתוך $80 = $20), ולחיצה על = מחסרת את הסכום ממחיר הבסיס ומציגה מחיר סופי של $60.'
                : 'The calculator calculates the 25% discount portion ($20), and pressing = subtracts it directly from the $80 base to display $60.'
            )}
            {keyScenario === 'add' && (
              isHebrew
                ? 'המחשבון מחשב 15% מתוך $100 ($15), ולחיצה על = מוסיפה את הסכום לבסיס ומציגה סה"כ של $115.'
                : 'The % key calculates 15% of $100 ($15), and pressing = adds it automatically to the subtotal to give $115.'
            )}
            {keyScenario === 'margin' && (
              isHebrew
                ? 'חילוק העלות ב-(100 פחות אחוז המרווח הרצוי) באמצעות מקש ה-% מחשב מיידית את מחיר המכירה הדרוש לקבלת שולי הרווח.'
                : 'Dividing cost by (100 minus target margin percentage) with the % key calculates the exact target retail sales price.'
            )}
          </div>
        </div>
      </section>

      {/* SEO ARTICLE & EDUCATIONAL GUIDE: "How to Find a Percentage" */}
      <section className="w-full bg-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-xs border border-stone-200/80 mb-10 space-y-8">
        <div className="border-b border-stone-200 pb-6">
           <h2 className="text-2xl sm:text-3xl font-headline font-bold text-stone-900 tracking-tight mb-3">
             {guide.guideTitle}
           </h2>
           <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
             {guide.guideDesc}
           </p>
        </div>

        {/* Section 1: How to find percentage of a number */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold">1</span>
            {isHebrew ? 'איך לחשב אחוז מתוך מספר?' : 'How to Find a Percentage of a Number'}
          </h3>
          <p className="text-stone-600 text-sm leading-relaxed">
            {isHebrew
              ? 'כדי למצוא אחוז מתוך מספר מסוים, ממירים את האחוז לשבר עשרוני (על ידי חלוקה ב-100) ואז מכפילים במספר השלם.'
              : 'To find a percentage of any number, divide the percentage by 100 to convert it into a decimal rate, then multiply it by the total number.'}
          </p>
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 font-mono text-xs sm:text-sm text-stone-800">
            <strong>Formula:</strong> Value = (Percentage ÷ 100) × Total
          </div>
          <p className="text-xs text-stone-500 italic">
            {isHebrew
              ? 'דוגמה: כמה זה 20% מתוך 150? (20 ÷ 100) × 150 = 0.20 × 150 = 30.'
              : 'Example: What is 20% of 150? (20 ÷ 100) × 150 = 0.20 × 150 = 30.'}
          </p>
        </div>

        {/* Section 2: How to find what percentage one number is of another */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold">2</span>
            {isHebrew ? 'איך למצוא איזה אחוז מהווה מספר אחד ממספר אחר?' : 'How to Calculate What Percentage One Number is of Another'}
          </h3>
          <p className="text-stone-600 text-sm leading-relaxed">
            {isHebrew
              ? 'כאשר יש לכם חלק וסך הכל, וברצונכם לדעת איזה אחוז החלק מהווה, מחלקים את החלק בסך הכל ומכפילים ב-100.'
              : 'When you know the partial amount and the total, divide the part by the total and multiply by 100 to convert to a percentage.'}
          </p>
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 font-mono text-xs sm:text-sm text-stone-800">
            <strong>Formula:</strong> Percentage = (Part ÷ Total) × 100
          </div>
          <p className="text-xs text-stone-500 italic">
            {isHebrew
              ? 'דוגמה: קיבלתם 45 תשובות נכונות מתוך 60 במבחן. איזה אחוז זה? (45 ÷ 60) × 100 = 0.75 × 100 = 75%.'
              : 'Example: You scored 45 out of 60 on an exam. (45 ÷ 60) × 100 = 0.75 × 100 = 75%.'}
          </p>
        </div>

        {/* Section 3: Percentage Change */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold">3</span>
            {isHebrew ? 'איך לחשב אחוז שינוי (עלייה או ירידה באחוזים)?' : 'How to Calculate Percentage Increase or Decrease'}
          </h3>
          <p className="text-stone-600 text-sm leading-relaxed">
            {isHebrew
              ? 'חישוב אחוז שינוי בודק את ההפרש היחסי בין ערך ישן לערך חדש.'
              : 'Percentage change measures the relative difference between an original starting value and a new final value.'}
          </p>
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 font-mono text-xs sm:text-sm text-stone-800">
            <strong>Formula:</strong> % Change = ((New Value - Original Value) ÷ Original Value) × 100
          </div>
          <p className="text-xs text-stone-500 italic">
            {isHebrew
              ? 'דוגמה: מחירו של מוצר עלה מ-100 ₪ ל-125 ₪. ((125 - 100) ÷ 100) × 100 = 25% עלייה.'
              : 'Example: An item price goes from $100 to $125. ((125 - 100) ÷ 100) × 100 = +25% increase.'}
          </p>
        </div>

        {/* Section 4: Quick Percentage Cheat Sheet Table */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xl font-bold text-stone-900">
            {isHebrew ? 'טבלת ייחוס מהירה לחישובי אחוזים נפוצים' : 'Quick Percentage Reference Cheat Sheet'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse border border-stone-200">
              <thead>
                <tr className="bg-stone-100 text-stone-700 font-bold">
                  <th className="p-2.5 border border-stone-200">Total</th>
                  <th className="p-2.5 border border-stone-200">10%</th>
                  <th className="p-2.5 border border-stone-200">15%</th>
                  <th className="p-2.5 border border-stone-200">20%</th>
                  <th className="p-2.5 border border-stone-200">25%</th>
                  <th className="p-2.5 border border-stone-200">50%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-mono text-stone-800">
                <tr>
                  <td className="p-2.5 border border-stone-200 font-bold">$10</td>
                  <td className="p-2.5 border border-stone-200">$1.00</td>
                  <td className="p-2.5 border border-stone-200">$1.50</td>
                  <td className="p-2.5 border border-stone-200">$2.00</td>
                  <td className="p-2.5 border border-stone-200">$2.50</td>
                  <td className="p-2.5 border border-stone-200">$5.00</td>
                </tr>
                <tr className="bg-stone-50/50">
                  <td className="p-2.5 border border-stone-200 font-bold">$50</td>
                  <td className="p-2.5 border border-stone-200">$5.00</td>
                  <td className="p-2.5 border border-stone-200">$7.50</td>
                  <td className="p-2.5 border border-stone-200">$10.00</td>
                  <td className="p-2.5 border border-stone-200">$12.50</td>
                  <td className="p-2.5 border border-stone-200">$25.00</td>
                </tr>
                <tr>
                  <td className="p-2.5 border border-stone-200 font-bold">$100</td>
                  <td className="p-2.5 border border-stone-200">$10.00</td>
                  <td className="p-2.5 border border-stone-200">$15.00</td>
                  <td className="p-2.5 border border-stone-200">$20.00</td>
                  <td className="p-2.5 border border-stone-200">$25.00</td>
                  <td className="p-2.5 border border-stone-200">$50.00</td>
                </tr>
                <tr className="bg-stone-50/50">
                  <td className="p-2.5 border border-stone-200 font-bold">$500</td>
                  <td className="p-2.5 border border-stone-200">$50.00</td>
                  <td className="p-2.5 border border-stone-200">$75.00</td>
                  <td className="p-2.5 border border-stone-200">$100.00</td>
                  <td className="p-2.5 border border-stone-200">$125.00</td>
                  <td className="p-2.5 border border-stone-200">$250.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </section>

      {/* Financial/General Estimation Disclaimer */}
      <DisclaimerNotice type="financial" className="mt-8 mb-6" />

      {/* SEO EDUCATIONAL GUIDE & E-E-A-T REVIEW */}
      <CalculatorGuide guideKey="percentage" category="math" />

      <FAQ items={guide.faq} />

      <RelatedCalculators currentId="percentage" />
    </div>
  );
}
