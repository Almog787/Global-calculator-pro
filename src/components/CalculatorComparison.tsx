import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, ArrowRight } from 'lucide-react';
import { useI18n } from '../contexts/i18n';
import { localizePath } from '../lib/seo/routesMetadata';
import { calculators, getCalculatorTitle } from '../data/calculators';
import calculatorComparisons from '../data/calculatorComparisons.json';

interface ComparisonAlternative {
  targetId: string;
  whenToUse: Record<string, string>;
}

interface ComparisonEntry {
  currentRole: Record<string, string>;
  alternatives: ComparisonAlternative[];
}

const comparisonRegistry = calculatorComparisons as Record<string, ComparisonEntry>;

const UI_TEXT: Record<
  string,
  { heading: string; currentBadge: string; compareBadge: string; openTool: string }
> = {
  en: {
    heading: 'When to Use This Calculator vs. Alternatives',
    currentBadge: 'Best when using this tool',
    compareBadge: 'Choose this alternative instead when',
    openTool: 'Open tool',
  },
  he: {
    heading: 'מתי לבחור במחשבון זה לעומת כלים משלימים',
    currentBadge: 'מתאים ביותר לכלי הנוכחי',
    compareBadge: 'בחרו בכלי החלופי כאשר',
    openTool: 'מעבר לכלי',
  },
  es: {
    heading: 'Cuándo Elegir Esta Calculadora vs. Alternativas',
    currentBadge: 'Ideal para esta herramienta',
    compareBadge: 'Elige esta alternativa cuando',
    openTool: 'Abrir herramienta',
  },
  fr: {
    heading: 'Quand Choisir Cette Calculatrice vs. Alternatives',
    currentBadge: 'Idéal avec cet outil',
    compareBadge: 'Choisissez plutôt cette alternative si',
    openTool: 'Ouvrir l’outil',
  },
  ar: {
    heading: 'متى تختار هذه الحاسبة مقارنةً بالبدائل الأخرى',
    currentBadge: 'الأنسب لهذه الأداة',
    compareBadge: 'اختر الأداة البديلة عندما',
    openTool: 'فتح الأداة',
  },
  ru: {
    heading: 'Когда выбрать этот калькулятор вместо альтернатив',
    currentBadge: 'Лучше всего для этого инструмента',
    compareBadge: 'Выберите альтернативный инструмент, если',
    openTool: 'Открыть',
  },
};

interface CalculatorComparisonProps {
  calcId: string;
  variant?: 'embedded' | 'standalone';
}

export default function CalculatorComparison({
  calcId,
  variant = 'standalone',
}: CalculatorComparisonProps) {
  const { lang, t } = useI18n();
  const entry = comparisonRegistry[calcId];
  if (!entry) return null;

  const ui = UI_TEXT[lang] || UI_TEXT.en;
  const currentRole = entry.currentRole?.[lang] || entry.currentRole?.en || '';
  const alternatives = (entry.alternatives || [])
    .map((alt) => {
      const targetCalc = calculators.find((c) => c.id === alt.targetId);
      if (!targetCalc) return null;
      return {
        calc: targetCalc,
        title: getCalculatorTitle(targetCalc, t, lang),
        reason: alt.whenToUse?.[lang] || alt.whenToUse?.en || '',
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item && item.reason));

  if (!currentRole && alternatives.length === 0) return null;
  const isRtl = lang === 'he' || lang === 'ar';

  const containerClass =
    variant === 'embedded'
      ? 'p-5 rounded-2xl bg-indigo-50/45 border border-indigo-200/80 space-y-4'
      : 'max-w-4xl mx-auto mt-8 p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4';

  const HeadingTag = variant === 'embedded' ? 'h3' : 'h2';

  return (
    <section className={containerClass} aria-label={ui.heading}>
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
          <GitCompare className="w-4 h-4" />
        </span>
        <HeadingTag className="text-base sm:text-lg font-bold text-stone-900">{ui.heading}</HeadingTag>
      </div>

      {currentRole && (
        <div className="p-3.5 rounded-xl bg-white border border-indigo-200/80 text-xs sm:text-sm text-stone-800 leading-relaxed">
          <span className="font-bold text-indigo-800 block mb-0.5 text-[11px] uppercase tracking-wider">
            {ui.currentBadge}
          </span>
          <p>{currentRole}</p>
        </div>
      )}

      {alternatives.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alternatives.map((alt) => (
            <Link
              key={alt.calc.id}
              to={localizePath(alt.calc.path, lang)}
              className="group p-3.5 rounded-xl bg-white border border-stone-200 hover:border-indigo-400 hover:shadow-xs transition-all flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
                  {ui.compareBadge}
                </div>
                <div className="font-bold text-sm text-indigo-700 group-hover:text-indigo-900 mb-1">
                  {alt.title}
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{alt.reason}</p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:text-indigo-800 pt-1">
                <span>{ui.openTool}</span>
                <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
