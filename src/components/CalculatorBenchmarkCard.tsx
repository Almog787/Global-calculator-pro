import React from 'react';
import { useI18n } from '../contexts/i18n';
import { benchmarkTables } from '../data/benchmarks';
import { calculators } from '../data/calculators';
import { resolveGuideKey } from '../lib/seo/calculatorFallbackGuide';

interface CalculatorBenchmarkCardProps {
  guideKey: string;
  calcId?: string;
}

export default function CalculatorBenchmarkCard({ guideKey, calcId }: CalculatorBenchmarkCardProps) {
  const { lang } = useI18n();

  const matchedCalc = calcId ? calculators.find((c) => c.id === calcId) : undefined;
  const resolvedFallbackKey = matchedCalc ? resolveGuideKey(matchedCalc) : '';
  const benchmark =
    benchmarkTables[guideKey] ||
    (calcId ? benchmarkTables[calcId] : undefined) ||
    (resolvedFallbackKey ? benchmarkTables[resolvedFallbackKey] : undefined) ||
    null;

  if (!benchmark) return null;

  const tableTitle = benchmark.title?.[lang] || benchmark.title?.en || '';
  const tableDesc = benchmark.description?.[lang] || benchmark.description?.en || '';
  const directAnswerText = benchmark.directAnswer?.[lang] || benchmark.directAnswer?.en || '';
  const headers = benchmark.headers?.[lang] || benchmark.headers?.en || [];
  const expertTip = benchmark.expertTip?.[lang] || benchmark.expertTip?.en || '';

  if (!directAnswerText && headers.length === 0 && !expertTip) {
    return null;
  }

  const labels = {
    en: {
      directAnswer: 'Direct Answer & Key Summary',
      quickReference: 'Benchmark Reference Table',
      expertAdvice: 'Expert Insight & Best Practices',
    },
    he: {
      directAnswer: 'תשובה ישירה ותקציר החישוב',
      quickReference: 'טבלת נתונים ותרחישי השוואה',
      expertAdvice: 'תובנות מומחה וכללי אצבע',
    },
    es: {
      directAnswer: 'Respuesta Directa y Resumen Clave',
      quickReference: 'Tabla de Referencia y Comparación',
      expertAdvice: 'Consejos de Expertos y Buenas Prácticas',
    },
    fr: {
      directAnswer: 'Réponse Directe et Points Clés',
      quickReference: 'Tableau de Référence et Exemples',
      expertAdvice: "Conseils d'Experts et Bonnes Pratiques",
    },
    ar: {
      directAnswer: 'الإجابة المباشرة والملخص السريع',
      quickReference: 'جدول البيانات والمقارنات القياسية',
      expertAdvice: 'نصائح الخبراء وأفضل الممارسات',
    },
    ru: {
      directAnswer: 'Прямой ответ и ключевые выводы',
      quickReference: 'Справочная таблица показателей',
      expertAdvice: 'Советы экспертов и рекомендации',
    },
  }[lang] || {
    directAnswer: 'Direct Answer & Key Summary',
    quickReference: 'Benchmark Reference Table',
    expertAdvice: 'Expert Insight & Best Practices',
  };

  return (
    <section className="max-w-4xl mx-auto mt-8 bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      {directAnswerText && (
        <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-950 flex items-start gap-3.5 shadow-xs">
          <span className="material-symbols-outlined text-blue-600 text-[24px] shrink-0 mt-0.5" aria-hidden="true" translate="no">verified</span>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block mb-1 text-blue-900">{labels.directAnswer}</span>
            <p className="text-stone-700 leading-relaxed">{directAnswerText}</p>
          </div>
        </div>
      )}

      {headers.length > 0 && Array.isArray(benchmark.rows) && benchmark.rows.length > 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-600 text-[20px]" aria-hidden="true" translate="no">table_chart</span>
              <span>{tableTitle || labels.quickReference}</span>
            </h2>
            {tableDesc && <p className="text-xs sm:text-sm text-stone-500 mt-1">{tableDesc}</p>}
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 shadow-xs">
            <table className="w-full text-left rtl:text-right border-collapse text-xs sm:text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-700 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  {headers.map((h: string, idx: number) => (
                    <th key={idx} scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 bg-white">
                {benchmark.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-stone-50/80 transition-colors">
                    <th scope="row" className="px-4 py-3 font-semibold text-stone-900 whitespace-nowrap">
                      {row.localizedLabel?.[lang] || row.label}
                    </th>
                    <td className="px-4 py-3 text-stone-700 whitespace-nowrap">{row.col1}</td>
                    <td className="px-4 py-3 text-stone-700 whitespace-nowrap">{row.col2}</td>
                    {row.col3 && <td className="px-4 py-3 text-stone-700 whitespace-nowrap">{row.col3}</td>}
                    {row.col4 && <td className="px-4 py-3 text-stone-700 whitespace-nowrap">{row.col4}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {expertTip && (
        <div className="p-4 sm:p-5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950 flex items-start gap-3.5 shadow-xs">
          <span className="material-symbols-outlined text-amber-600 text-[24px] shrink-0 mt-0.5" aria-hidden="true" translate="no">lightbulb</span>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold block mb-1 text-amber-900">{labels.expertAdvice}</span>
            <p className="text-stone-700 leading-relaxed">{expertTip}</p>
          </div>
        </div>
      )}
    </section>
  );
}
