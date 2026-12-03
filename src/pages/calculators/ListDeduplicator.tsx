import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { findFuzzyDuplicates } from '../../lib/algorithms/textAnalysis';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import { Filter, Copy, Check, Download, Upload } from 'lucide-react';

const dict = {
  en: {
    title: 'Smart List Cleaner & Fuzzy Deduplicator',
    subtitle: 'Find & Merge Near-Duplicate Names, Emails, Leads & SKUs with Levenshtein Distance',
    meta: 'Normalized Levenshtein · Hebrew & Arabic Niqqud Stripping · Zero Server Upload',
    threshold: 'Similarity Threshold',
    inputLabel: 'Paste CSV / Lines (one entry per line)',
    uploadCsv: 'Upload .CSV / .TXT',
    presetHe: 'Hebrew Sample Leads',
    presetEn: 'English CRM Sample',
    copyClean: 'Copy Clean List',
    copied: 'Copied!',
    exportBtn: 'Export Clean (.xlsx)',
    totalRows: 'Input Records',
    uniqueRows: 'Unique Clean Records',
    dupsFound: 'Duplicates Flagged',
    clustersTitle: 'Detected Near-Duplicate Clusters',
    cleanTitle: 'Merged Clean Output',
    noDups: 'No fuzzy duplicates found at this similarity threshold.',
  },
  he: {
    title: 'מנקה רשימות ואיחוד כפילויות חכם (Levenshtein)',
    subtitle: 'זיהוי ואיחוד רשומות כמעט-זהות בקבצי CSV, רשימות לקוחות, מיילים ומוצרים בדפדפן',
    meta: 'אלגוריתם מרחק לוינשטיין · ניקוי ניקוד וסימני פיסוק · פרטיות מלאה ללא שרת',
    threshold: 'סף דמיון לזיהוי',
    inputLabel: 'הדביקו שורות טקסט או CSV (רשומה אחת בכל שורה)',
    uploadCsv: 'טען קובץ CSV / TXT',
    presetHe: 'דוגמה בעברית (יוסי/יוסף)',
    presetEn: 'דוגמת CRM באנגלית',
    copyClean: 'העתק רשימה נקייה',
    copied: 'הועתק!',
    exportBtn: 'ייצוא קובץ נקי (.xlsx)',
    totalRows: 'רשומות בקלט',
    uniqueRows: 'רשומות ייחודיות נקיות',
    dupsFound: 'כפילויות שזוהו',
    clustersTitle: 'קבוצות כפילויות שזוהו לאיחוד',
    cleanTitle: 'פלט רשימה נקייה ומאוחדת',
    noDups: 'לא נמצאו כפילויות קרובות ברמת הסף שנבחרה.',
  },
  es: {
    title: 'Limpiador de Listas y Deduplicador Inteligente (Levenshtein)',
    subtitle: 'Detecta y fusiona registros casi idénticos en CSV, contactos y listados sin subir datos',
    meta: 'Distancia Levenshtein normalizada · Sin servidor · Exportación Excel',
    threshold: 'Umbral de similitud',
    inputLabel: 'Pega tus líneas o CSV (una entrada por línea)',
    uploadCsv: 'Subir CSV / TXT',
    presetHe: 'Ejemplo Hebreo',
    presetEn: 'Ejemplo CRM Inglés',
    copyClean: 'Copiar lista limpia',
    copied: '¡Copiado!',
    exportBtn: 'Exportar Excel (.xlsx)',
    totalRows: 'Entradas',
    uniqueRows: 'Únicos limpios',
    dupsFound: 'Duplicados',
    clustersTitle: 'Grupos de duplicados detectados',
    cleanTitle: 'Lista limpia unificada',
    noDups: 'No se detectaron duplicados con este umbral.',
  },
  fr: {
    title: 'Nettoyeur de Listes & Déduplication Floue (Levenshtein)',
    subtitle: 'Détectez et fusionnez les doublons quasi-identiques dans vos listes CSV en local',
    meta: 'Distance de Levenshtein · Confidentialité totale · Export Excel',
    threshold: 'Seuil de similarité',
    inputLabel: 'Collez vos lignes ou CSV (une entrée par ligne)',
    uploadCsv: 'Importer CSV / TXT',
    presetHe: 'Exemple Hébreu',
    presetEn: 'Exemple CRM Anglais',
    copyClean: 'Copier la liste',
    copied: 'Copié !',
    exportBtn: 'Exporter Excel (.xlsx)',
    totalRows: 'Lignes totales',
    uniqueRows: 'Lignes uniques',
    dupsFound: 'Doublons détectés',
    clustersTitle: 'Groupes de doublons similaires',
    cleanTitle: 'Liste nettoyée finale',
    noDups: 'Aucun doublon détecté à ce seuil de similarité.',
  },
  ar: {
    title: 'منظف القوائم وكاشف التكرارات الذكي (Levenshtein)',
    subtitle: 'دمج وتنظيف الأسماء والبيانات المتشابهة في ملفات CSV وقوائم العملاء داخل المتصفح',
    meta: 'خوارزمية ليفينشتاين · تجاهل التشكيل العربي والعبري · خصوصية كاملة',
    threshold: 'نسبة التشابه',
    inputLabel: 'الصق السطور أو قائمة CSV (عنصر واحد في كل سطر)',
    uploadCsv: 'رفع ملف CSV / TXT',
    presetHe: 'نموذج عبري',
    presetEn: 'نموذج إنجليزي',
    copyClean: 'نسخ القائمة النظيفة',
    copied: 'تم النسخ!',
    exportBtn: 'تصدير Excel (.xlsx)',
    totalRows: 'السجلات المدخلة',
    uniqueRows: 'السجلات الفريدة',
    dupsFound: 'تكرارات مكتشفة',
    clustersTitle: 'مجموعات التشابه المكتشفة',
    cleanTitle: 'القائمة النهائية المنظفة',
    noDups: 'لم يتم العثور على تكرارات عند هذا الحد.',
  },
  ru: {
    title: 'Очистка списков и нечёткая дедупликация (Levenshtein)',
    subtitle: 'Поиск и объединение похожих имён, email и SKU в CSV-базах без отправки на сервер',
    meta: 'Расстояние Левенштейна · Приватная обработка · Экспорт в Excel',
    threshold: 'Порог сходства',
    inputLabel: 'Вставьте строки или CSV (по одной записи на строку)',
    uploadCsv: 'Загрузить CSV / TXT',
    presetHe: 'Пример (Иврит)',
    presetEn: 'Пример CRM',
    copyClean: 'Копировать очищенный',
    copied: 'Скопировано!',
    exportBtn: 'Экспорт Excel (.xlsx)',
    totalRows: 'Всего строк',
    uniqueRows: 'Уникальных записей',
    dupsFound: 'Найдено дублей',
    clustersTitle: 'Группы похожих дубликатов',
    cleanTitle: 'Очищенный итоговый список',
    noDups: 'Похожие дубликаты при таком пороге не найдены.',
  },
};

const SAMPLE_HE = `יוסי כהן - תל אביב
יוֹסִי כֹּהֵן - תל אביב
יוסי כהן מתל אביב
דנה לוי אברמוביץ
דנה לוי-אברמוביץ
רון שפירא
רון שפירא (עבודה)
שירה מזרחי`;

const SAMPLE_EN = `Acme Corporation Ltd.
Acme Corp Limited
Jonathan Miller - Sales
Jon Miller - Sales
Sarah Jenkins (NYC)
Sarah Jenkin (NYC)
GlobalTech Solutions`;

export default function ListDeduplicator() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [rawText, setRawText] = useState(lang === 'he' ? SAMPLE_HE : SAMPLE_EN);
  const [threshold, setThreshold] = useUrlState('threshold', 76);
  const [copied, setCopied] = useState(false);

  const lines = useMemo(
    () => rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
    [rawText]
  );

  const analysis = useMemo(
    () => findFuzzyDuplicates(lines, threshold),
    [lines, threshold]
  );

  const dupsRemoved = Math.max(0, lines.length - analysis.uniqueCount);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleCopy = async () => {
    trackCalculation('list-deduplicator', { threshold, clean: analysis.uniqueCount });
    await navigator.clipboard?.writeText(analysis.cleanList.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleExport = () => {
    trackCalculation('list-deduplicator', { export: true });
    exportTableToExcel(
      ['Unique Record'],
      analysis.cleanList.map((row) => [row]),
      'deduplicated-list',
      'Clean List'
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-violet-600 text-white flex items-center justify-center shrink-0">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{c.exportBtn}</span>
            </button>
          </div>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface cursor-pointer hover:bg-surface-container-low">
              <Upload className="w-3.5 h-3.5" />
              <span>{c.uploadCsv}</span>
              <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} />
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_HE)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetHe}
            </button>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_EN)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetEn}
            </button>
          </div>

          <label className="flex items-center gap-3 text-xs font-semibold text-on-surface">
            <span>{c.threshold}:</span>
            <input
              type="range"
              min={55}
              max={98}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="accent-violet-600"
            />
            <span className="font-mono tabular-nums text-violet-600 w-10">{threshold}%</span>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-on-surface-variant">{c.inputLabel}</span>
          <textarea
            rows={7}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm font-mono text-on-surface leading-relaxed"
          />
        </label>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.totalRows}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {lines.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.uniqueRows}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {analysis.uniqueCount}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.dupsFound}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
            {dupsRemoved}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Detected Duplicate Clusters */}
        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-bold text-on-surface">{c.clustersTitle}</h2>
          {analysis.clusters.length === 0 ? (
            <p className="text-sm text-on-surface-variant py-6 text-center">{c.noDups}</p>
          ) : (
            <div className="space-y-3">
              {analysis.clusters.map((cl, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-surface-container-low border border-border-subtle space-y-1.5"
                >
                  <div className="text-xs font-bold text-violet-600">{cl.canonical}</div>
                  {cl.items.slice(1).map((item) => (
                    <div
                      key={item.index}
                      className="flex items-center justify-between text-xs text-on-surface-variant ps-3 border-s border-border-subtle"
                    >
                      <span className="truncate">{item.original}</span>
                      <span className="font-mono tabular-nums text-amber-600 shrink-0 ms-2">
                        {item.similarity}%
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Merged Clean List */}
        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-on-surface">{c.cleanTitle}</h2>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? c.copied : c.copyClean}</span>
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-surface-container-low border border-border-subtle text-xs sm:text-sm font-mono text-on-surface whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed">
            {analysis.cleanList.join('\n')}
          </pre>
        </section>
      </div>
    </div>
  );
}
