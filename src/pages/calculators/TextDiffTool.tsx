import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { computeLineDiff } from '../../lib/algorithms/textAnalysis';
import { computeSemanticDiff } from '../../lib/algorithms/semanticDiff';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { GitCompare, ArrowLeftRight, Copy, Check, Download, Share2 } from 'lucide-react';

const dict = {
  en: {
    title: 'Client-Side Text & Code Diff Checker',
    subtitle: 'Compare Contracts, Configuration Files & Source Code Using LCS Line Diff + Google Diff-Match-Patch Without Server Uploads',
    meta: 'Myers / LCS Line Diff · Semantic Character Highlighting · Unified .patch Export · 0 Server Uploads',
    original: 'Original Document (A)',
    modified: 'Modified Document (B)',
    ignoreWs: 'Ignore Whitespace',
    ignoreCase: 'Ignore Case',
    semanticCleanup: 'Semantic Cleanup',
    swap: 'Swap A ↔ B',
    presetCode: 'JSON / Config Sample',
    presetContract: 'Contract Clause Sample',
    added: 'Lines Added',
    removed: 'Lines Removed',
    unchanged: 'Lines Unchanged',
    similarity: 'Similarity',
    tabInline: 'Inline Character Diff',
    tabLine: 'Line-by-Line Diff',
    tabPatch: 'Unified .patch',
    copyPatch: 'Copy Patch',
    downloadPatch: 'Download .patch',
    shareSnapshot: 'Share Diff Link',
    copied: 'Copied',
  },
  he: {
    title: 'כלי השוואת טקסטים, חוזים וקוד (Diff Tool)',
    subtitle: 'השוואת גרסאות של מסמך או קוד בדפדפן ברמת שורה ותו (Myers LCS + Diff-Match-Patch) בפרטיות מלאה',
    meta: 'זיהוי שינויים בתוך השורה · ציון דמיון · ייצוא קובץ .patch · שיתוף קישור דחוס',
    original: 'מסמך מקור (גרסה א׳)',
    modified: 'מסמך מעודכן (גרסה ב׳)',
    ignoreWs: 'התעלם מרווחים מיותרים',
    ignoreCase: 'התעלם מאותיות גדולות/קטנות',
    semanticCleanup: 'ניקוי סמנטי לקריאה',
    swap: 'החלף צדדים',
    presetCode: 'דוגמת קונפיגורציה',
    presetContract: 'דוגמת שינוי בחוזה',
    added: 'שורות שנוספו',
    removed: 'שורות שהוסרו',
    unchanged: 'שורות ללא שינוי',
    similarity: 'אחוז דמיון',
    tabInline: 'הדגשת מילים ותווים (Inline)',
    tabLine: 'השוואה שורה-אחר-שורה',
    tabPatch: 'פורמט .patch',
    copyPatch: 'העתק Patch',
    downloadPatch: 'הורד .patch',
    shareSnapshot: 'שתף קישור להשוואה',
    copied: 'הועתק',
  },
  es: {
    title: 'Comparador de Textos y Código (Diff Privado)',
    subtitle: 'Encuentra diferencias exactas por línea y carácter usando Myers LCS y Diff-Match-Patch 100% en tu navegador',
    meta: 'LCS + Diff-Match-Patch · Resaltado Inline · Exportación .patch · Cero envíos al servidor',
    original: 'Texto Original (A)',
    modified: 'Texto Modificado (B)',
    ignoreWs: 'Ignorar espacios',
    ignoreCase: 'Ignorar mayúsculas',
    semanticCleanup: 'Limpieza semántica',
    swap: 'Intercambiar A ↔ B',
    presetCode: 'Ejemplo JSON',
    presetContract: 'Ejemplo Contrato',
    added: 'Añadidas',
    removed: 'Eliminadas',
    unchanged: 'Sin cambios',
    similarity: 'Similitud',
    tabInline: 'Diff Inline (Caracteres)',
    tabLine: 'Línea por Línea',
    tabPatch: 'Parche .patch',
    copyPatch: 'Copiar Patch',
    downloadPatch: 'Descargar .patch',
    shareSnapshot: 'Compartir enlace',
    copied: 'Copiado',
  },
  fr: {
    title: 'Comparateur de Texte & Code (Diff Local)',
    subtitle: 'Comparez deux versions d’un contrat ou code par ligne et caractère dans votre navigateur',
    meta: 'LCS + Diff-Match-Patch · Surlignage Inline · Export .patch · 100% privé',
    original: 'Document Original (A)',
    modified: 'Document Modifié (B)',
    ignoreWs: 'Ignorer espaces',
    ignoreCase: 'Ignorer la casse',
    semanticCleanup: 'Nettoyage sémantique',
    swap: 'Inverser A ↔ B',
    presetCode: 'Exemple Config',
    presetContract: 'Exemple Contrat',
    added: 'Lignes ajoutées',
    removed: 'Lignes supprimées',
    unchanged: 'Inchangées',
    similarity: 'Similarité',
    tabInline: 'Diff Inline (Caractères)',
    tabLine: 'Ligne par Ligne',
    tabPatch: 'Patch unifié (.patch)',
    copyPatch: 'Copier Patch',
    downloadPatch: 'Télécharger .patch',
    shareSnapshot: 'Partager le Diff',
    copied: 'Copié',
  },
  ar: {
    title: 'أداة مقارنة النصوص والأكواد (Diff محلي)',
    subtitle: 'مقارنة نسختين من أي مستند أو عقد أو كود برمجي بدقة سطراً بسطر وحرفاً بحرف داخل المتصفح',
    meta: 'خوارزمية LCS + Diff-Match-Patch · تمييز الكلمات · تصدير .patch · بدون رفع للخادم',
    original: 'النص الأصلي (أ)',
    modified: 'النص المعدل (ب)',
    ignoreWs: 'تجاهل المسافات',
    ignoreCase: 'تجاهل حالة الأحرف',
    semanticCleanup: 'تنظيف دلالي',
    swap: 'تبديل',
    presetCode: 'نموذج JSON',
    presetContract: 'نموذج عقد',
    added: 'أسطر مضافة',
    removed: 'أسطر محذوفة',
    unchanged: 'بدون تغيير',
    similarity: 'نسبة التشابه',
    tabInline: 'مقارنة داخلية (بالكلمة والحرف)',
    tabLine: 'سطراً بسطر',
    tabPatch: 'ملف .patch',
    copyPatch: 'نسخ Patch',
    downloadPatch: 'تنزيل .patch',
    shareSnapshot: 'مشاركة رابط المقارنة',
    copied: 'تم النسخ',
  },
  ru: {
    title: 'Сравнение текстов, договоров и кода (Приватный Diff)',
    subtitle: 'Точное построчное и посимвольное сравнение версий документа или кода локально без загрузки в облако',
    meta: 'LCS + Diff-Match-Patch · Внутристрочный разбор · Экспорт .patch · 100% офлайн',
    original: 'Исходный текст (A)',
    modified: 'Изменённый текст (B)',
    ignoreWs: 'Игнорировать пробелы',
    ignoreCase: 'Игнорировать регистр',
    semanticCleanup: 'Семантическая очистка',
    swap: 'Поменять A ↔ B',
    presetCode: 'Пример конфига',
    presetContract: 'Пример договора',
    added: 'Добавлено строк',
    removed: 'Удалено строк',
    unchanged: 'Без изменений',
    similarity: 'Схожесть',
    tabInline: 'Внутристрочный Diff',
    tabLine: 'Построчный Diff',
    tabPatch: 'Файл .patch',
    copyPatch: 'Копировать Patch',
    downloadPatch: 'Скачать .patch',
    shareSnapshot: 'Поделиться ссылкой',
    copied: 'Скопировано',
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

interface DiffSnapshot {
  leftText?: string;
  rightText?: string;
}

export default function TextDiffTool() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const [searchParams] = useSearchParams();

  const decodedSnapshot = useMemo(
    () => decodeCompressedState<DiffSnapshot>(searchParams.get('z')),
    [searchParams]
  );

  const [leftText, setLeftText] = useState(() =>
    typeof decodedSnapshot?.leftText === 'string' ? decodedSnapshot.leftText : SAMPLE_CONTRACT_A
  );
  const [rightText, setRightText] = useState(() =>
    typeof decodedSnapshot?.rightText === 'string' ? decodedSnapshot.rightText : SAMPLE_CONTRACT_B
  );
  const [ignoreWhitespace, setIgnoreWhitespace] = useUrlState('ignoreWs', false);
  const [ignoreCase, setIgnoreCase] = useUrlState('ignoreCase', false);
  const [semanticCleanup, setSemanticCleanup] = useState(true);
  const [viewMode, setViewMode] = useState<'inline' | 'line' | 'patch'>('inline');
  const [copiedKey, setCopiedKey] = useState<'patch' | 'share' | null>(null);

  const lineDiff = useMemo(
    () => computeLineDiff(leftText, rightText, { ignoreWhitespace, ignoreCase }),
    [leftText, rightText, ignoreWhitespace, ignoreCase]
  );

  const semanticDiff = useMemo(
    () => computeSemanticDiff(leftText, rightText, { cleanupSemantic: semanticCleanup, ignoreCase }),
    [leftText, rightText, semanticCleanup, ignoreCase]
  );

  const handleCopyPatch = () => {
    navigator.clipboard.writeText(semanticDiff.unifiedPatch || '');
    setCopiedKey('patch');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadPatch = () => {
    const blob = new Blob([semanticDiff.unifiedPatch || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'changes.patch';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShareSnapshot = () => {
    const shareUrl = buildCompressedShareUrl(window.location.href, { leftText, rightText });
    navigator.clipboard.writeText(shareUrl);
    setCopiedKey('share');
    setTimeout(() => setCopiedKey(null), 1800);
  };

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
            <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={semanticCleanup}
                onChange={(e) => setSemanticCleanup(e.target.checked)}
              />
              <span>{c.semanticCleanup}</span>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLeftText(SAMPLE_CONTRACT_A);
                setRightText(SAMPLE_CONTRACT_B);
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetContract}
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftText('{\n  "port": 3000,\n  "cache": false,\n  "timeoutMs": 5000\n}');
                setRightText('{\n  "port": 3000,\n  "cache": true,\n  "timeoutMs": 8000,\n  "retries": 3\n}');
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetCode}
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftText(rightText);
                setRightText(leftText);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-sky-600 hover:bg-surface-container-low cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{c.swap}</span>
            </button>
            <button
              type="button"
              onClick={handleShareSnapshot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
            >
              {copiedKey === 'share' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'share' ? c.copied : c.shareSnapshot}</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.added}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            +{lineDiff.added}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.removed}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-red-600 mt-1">
            -{lineDiff.removed}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.unchanged}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {lineDiff.unchanged}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.similarity}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-sky-600 mt-1">
            {semanticDiff.similarityPercent}%
          </div>
        </div>
      </div>

      {/* Mode Switch & Diff Output */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['inline', 'line', 'patch'] as const).map((tab) => {
              const label = tab === 'inline' ? c.tabInline : tab === 'line' ? c.tabLine : c.tabPatch;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setViewMode(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    viewMode === tab
                      ? 'bg-sky-600 text-white'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-border-subtle'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {viewMode === 'patch' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPatch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                {copiedKey === 'patch' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'patch' ? c.copied : c.copyPatch}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPatch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{c.downloadPatch}</span>
              </button>
            </div>
          )}
        </div>

        {viewMode === 'inline' && (
          <div
            dir="auto"
            className="rounded-xl border border-border-subtle bg-surface-container-low p-4 font-mono text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words"
          >
            {semanticDiff.segments.map((seg, idx) => {
              if (seg.op === 1) {
                return (
                  <ins
                    key={idx}
                    className="bg-emerald-200/80 dark:bg-emerald-800/60 text-emerald-950 dark:text-emerald-100 no-underline px-0.5 rounded-xs"
                  >
                    {seg.text}
                  </ins>
                );
              }
              if (seg.op === -1) {
                return (
                  <del
                    key={idx}
                    className="bg-red-200/80 dark:bg-red-900/60 text-red-950 dark:text-red-100 line-through px-0.5 rounded-xs"
                  >
                    {seg.text}
                  </del>
                );
              }
              return <span key={idx}>{seg.text}</span>;
            })}
          </div>
        )}

        {viewMode === 'line' && (
          <div className="rounded-xl border border-border-subtle overflow-hidden font-mono text-xs sm:text-sm">
            {lineDiff.lines.map((line, i) => {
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
        )}

        {viewMode === 'patch' && (
          <pre
            dir="ltr"
            className="rounded-xl border border-border-subtle bg-stone-950 text-emerald-300 p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
          >
            {semanticDiff.unifiedPatch || '// Documents are identical'}
          </pre>
        )}
      </section>
    </div>
  );
}
