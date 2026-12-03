import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { computeLineDiff } from '../../lib/algorithms/textAnalysis';
import { GitCompare, ArrowLeftRight } from 'lucide-react';

const dict = {
  en: {
    title: 'Client-Side Text & Code Diff Checker',
    subtitle: 'Compare Contracts, Configuration Files & Source Code Using Exact LCS Line Diff Without Server Uploads',
    meta: 'Myers / LCS Dynamic Programming · Ignore Case & Whitespace · Unified View',
    original: 'Original Document (A)',
    modified: 'Modified Document (B)',
    ignoreWs: 'Ignore Whitespace',
    ignoreCase: 'Ignore Case',
    swap: 'Swap A ↔ B',
    presetCode: 'JSON / Config Sample',
    presetContract: 'Contract Clause Sample',
    added: 'Lines Added',
    removed: 'Lines Removed',
    unchanged: 'Lines Unchanged',
    diffOutput: 'Line-by-Line Unified Comparison',
  },
  he: {
    title: 'כלי השוואת טקסטים, חוזים וקוד (Diff Tool)',
    subtitle: 'השוואת שתי גרסאות של מסמך או קוד בדפדפן לזיהוי מדויק של תוספות ומחיקות בפרטיות מלאה',
    meta: 'אלגוריתם LCS מדויק · התעלמות מרווחים או אותיות גדולות · 0 העלאות לענן',
    original: 'מסמך מקור (גרסה א׳)',
    modified: 'מסמך מעודכן (גרסה ב׳)',
    ignoreWs: 'התעלם מרווחים מיותרים',
    ignoreCase: 'התעלם מאותיות גדולות/קטנות',
    swap: 'החלף צדדים',
    presetCode: 'דוגמת קונפיגורציה',
    presetContract: 'דוגמת שינוי בחוזה',
    added: 'שורות שנוספו',
    removed: 'שורות שהוסרו',
    unchanged: 'שורות ללא שינוי',
    diffOutput: 'השוואה מאוחדת שורה-אחר-שורה',
  },
  es: {
    title: 'Comparador de Textos y Código (Diff Privado)',
    subtitle: 'Encuentra diferencias exactas entre dos textos, contratos o códigos 100% en tu navegador',
    meta: 'Programación dinámica LCS · Sin subida al servidor · Vista unificada',
    original: 'Texto Original (A)',
    modified: 'Texto Modificado (B)',
    ignoreWs: 'Ignorar espacios',
    ignoreCase: 'Ignorar mayúsculas',
    swap: 'Intercambiar A ↔ B',
    presetCode: 'Ejemplo JSON',
    presetContract: 'Ejemplo Contrato',
    added: 'Añadidas',
    removed: 'Eliminadas',
    unchanged: 'Sin cambios',
    diffOutput: 'Comparación línea por línea',
  },
  fr: {
    title: 'Comparateur de Texte & Code (Diff Local)',
    subtitle: 'Comparez deux versions d’un document, contrat ou code directement dans votre navigateur',
    meta: 'Algorithme LCS exact · Confidentialité locale · Vue unifiée',
    original: 'Document Original (A)',
    modified: 'Document Modifié (B)',
    ignoreWs: 'Ignorer espaces',
    ignoreCase: 'Ignorer la casse',
    swap: 'Inverser A ↔ B',
    presetCode: 'Exemple Config',
    presetContract: 'Exemple Contrat',
    added: 'Lignes ajoutées',
    removed: 'Lignes supprimées',
    unchanged: 'Inchangées',
    diffOutput: 'Différences ligne par ligne',
  },
  ar: {
    title: 'أداة مقارنة النصوص والأكواد (Diff محلي)',
    subtitle: 'مقارنة نسختين من أي مستند أو عقد أو كود برمجي بدقة داخل المتصفح وبخصوصية تامة',
    meta: 'خوارزمية LCS · تجاهل المسافات والحالة · بدون رفع للخادم',
    original: 'النص الأصلي (أ)',
    modified: 'النص المعدل (ب)',
    ignoreWs: 'تجاهل المسافات',
    ignoreCase: 'تجاهل حالة الأحرف',
    swap: 'تبديل',
    presetCode: 'نموذج JSON',
    presetContract: 'نموذج عقد',
    added: 'أسطر مضافة',
    removed: 'أسطر محذوفة',
    unchanged: 'بدون تغيير',
    diffOutput: 'المقارنة الموحدة سطراً بسطر',
  },
  ru: {
    title: 'Сравнение текстов, договоров и кода (Приватный Diff)',
    subtitle: 'Точное построчное сравнение двух версий документа или кода локально без загрузки в облако',
    meta: 'Алгоритм LCS · Игнорирование пробелов и регистра · 100% офлайн',
    original: 'Исходный текст (A)',
    modified: 'Изменённый текст (B)',
    ignoreWs: 'Игнорировать пробелы',
    ignoreCase: 'Игнорировать регистр',
    swap: 'Поменять A ↔ B',
    presetCode: 'Пример конфига',
    presetContract: 'Пример договора',
    added: 'Добавлено строк',
    removed: 'Удалено строк',
    unchanged: 'Без изменений',
    diffOutput: 'Построчное сравнение версий',
  },
};

const SAMPLE_CONTRACT_A = `1. Payment Terms: Net 30 days from invoice issue.
2. Service Fee: $1,200 per month billed quarterly.
3. Confidentiality remains active for 24 months.
4. Support hours: Sunday-Thursday 09:00-17:00.`;

const SAMPLE_CONTRACT_B = `1. Payment Terms: Net 15 days from invoice issue.
2. Service Fee: $1,350 per month billed monthly.
3. Confidentiality remains active for 24 months.
4. Priority SLA: 24/7 incident escalation included.
5. Support hours: Sunday-Thursday 09:00-18:00.`;

export default function TextDiffTool() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [leftText, setLeftText] = useState(SAMPLE_CONTRACT_A);
  const [rightText, setRightText] = useState(SAMPLE_CONTRACT_B);
  const [ignoreWhitespace, setIgnoreWhitespace] = useUrlState('ignoreWs', false);
  const [ignoreCase, setIgnoreCase] = useUrlState('ignoreCase', false);

  const diff = useMemo(
    () => computeLineDiff(leftText, rightText, { ignoreWhitespace, ignoreCase }),
    [leftText, rightText, ignoreWhitespace, ignoreCase]
  );

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <GitCompare className="w-5 h-5" />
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

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={ignoreWhitespace}
                onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              />
              <span>{c.ignoreWs}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={ignoreCase}
                onChange={(e) => setIgnoreCase(e.target.checked)}
              />
              <span>{c.ignoreCase}</span>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLeftText(SAMPLE_CONTRACT_A);
                setRightText(SAMPLE_CONTRACT_B);
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetContract}
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftText('{\n  "port": 3000,\n  "cache": false,\n  "timeoutMs": 5000\n}');
                setRightText('{\n  "port": 3000,\n  "cache": true,\n  "timeoutMs": 8000,\n  "retries": 3\n}');
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetCode}
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftText(rightText);
                setRightText(leftText);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-sky-600 hover:bg-surface-container-low"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{c.swap}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.original}</span>
            <textarea
              rows={8}
              value={leftText}
              onChange={(e) => setLeftText(e.target.value)}
              dir="auto"
              className="w-full p-3.5 rounded-xl border border-border-subtle bg-surface-container-low text-xs sm:text-sm font-mono text-on-surface"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant">{c.modified}</span>
            <textarea
              rows={8}
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              dir="auto"
              className="w-full p-3.5 rounded-xl border border-border-subtle bg-surface-container-low text-xs sm:text-sm font-mono text-on-surface"
            />
          </label>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.added}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            +{diff.added}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.removed}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-red-600 mt-1">
            -{diff.removed}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.unchanged}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {diff.unchanged}
          </div>
        </div>
      </div>

      {/* Unified Diff Render */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-on-surface">{c.diffOutput}</h2>
        <div className="rounded-xl border border-border-subtle overflow-hidden font-mono text-xs sm:text-sm">
          {diff.lines.map((line, i) => {
            const bg =
              line.type === 'add'
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                : line.type === 'remove'
                ? 'bg-red-50 dark:bg-red-950/35 text-red-900 dark:text-red-200'
                : 'bg-surface-container-lowest text-on-surface';
            const prefix = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
            return (
              <div key={i} className={`flex items-start px-3 py-1.5 border-b border-border-subtle/50 last:border-b-0 ${bg}`}>
                <span className="w-8 shrink-0 text-on-surface-variant select-none tabular-nums">
                  {line.leftNumber ?? ''}
                </span>
                <span className="w-8 shrink-0 text-on-surface-variant select-none tabular-nums">
                  {line.rightNumber ?? ''}
                </span>
                <span className="w-5 shrink-0 font-bold select-none">{prefix}</span>
                <span className="whitespace-pre-wrap break-words flex-1" dir="auto">
                  {line.text || ' '}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
