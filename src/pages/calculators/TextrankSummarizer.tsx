import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { summarizeTextRank } from '../../lib/algorithms/textAnalysis';
import { trackCalculation } from '../../lib/analytics';
import { Sparkles, Copy, Check } from 'lucide-react';

const dict = {
  en: {
    title: 'Extractive Article Summarizer (TextRank & TF-IDF)',
    subtitle: 'Distill Key Sentences & Weighted Keywords from Long Reports Purely with Graph Math — No LLM API',
    meta: 'TF-IDF Cosine Similarity · TextRank PageRank Scoring · Hebrew & English Stop-Words',
    sentencesSlider: 'Target Sentences',
    presetEn: 'Engineering Sample',
    presetHe: 'Hebrew Article Sample',
    inputPlaceholder: 'Paste a multi-paragraph article, report, or lecture transcript here...',
    totalSentences: 'Original Sentences',
    keptSentences: 'Extracted Sentences',
    compression: 'Reduction',
    summaryTitle: 'Extracted Key Sentences',
    keywordsTitle: 'Top Weighted TF-IDF Keywords',
    copyBtn: 'Copy Summary',
    copied: 'Copied!',
  },
  he: {
    title: 'מסכם מאמרים מתמטי אוטומטי (TextRank & TF-IDF)',
    subtitle: 'חילוץ משפטי המפתח ומילות המפתח המרכזיות מתוך מאמר ארוך באמצעות תורת הגרפים — ללא שליחת טקסט לשרת',
    meta: 'שקלול TF-IDF + דירוג גרף TextRank · תמיכה מלאה בעברית · 100% פרטיות בדפדפן',
    sentencesSlider: 'מספר משפטי סיכום',
    presetEn: 'מאמר דוגמה באנגלית',
    presetHe: 'מאמר דוגמה בעברית',
    inputPlaceholder: 'הדביקו כאן מאמר, דו״ח מחקר או סיכום שיעור בן מספר פסקאות...',
    totalSentences: 'משפטים במקור',
    keptSentences: 'משפטים שנבחרו',
    compression: 'שיעור דחיסה',
    summaryTitle: 'משפטי המפתח שנבחרו לסיכום',
    keywordsTitle: 'מילות מפתח מובילות לפי משקל TF-IDF',
    copyBtn: 'העתק סיכום',
    copied: 'הועתק!',
  },
  es: {
    title: 'Resumidor Extractivo de Artículos (TextRank y TF-IDF)',
    subtitle: 'Extrae frases clave y conceptos principales con grafos matemáticos sin API externas',
    meta: 'Similitud Coseno TF-IDF · Algoritmo TextRank · Multilingüe',
    sentencesSlider: 'Frases objetivo',
    presetEn: 'Artículo Inglés',
    presetHe: 'Artículo Hebreo',
    inputPlaceholder: 'Pega aquí un artículo largo...',
    totalSentences: 'Frases totales',
    keptSentences: 'Seleccionadas',
    compression: 'Compresión',
    summaryTitle: 'Resumen extractivo clave',
    keywordsTitle: 'Palabras clave TF-IDF',
    copyBtn: 'Copiar resumen',
    copied: '¡Copiado!',
  },
  fr: {
    title: 'Résumeur Automatique d’Articles (TextRank & TF-IDF)',
    subtitle: 'Extrayez les phrases clés et mots-clés d’un texte long localement par graphe mathématique',
    meta: 'Similarité cosinus TF-IDF · TextRank PageRank · Hors ligne',
    sentencesSlider: 'Nombre de phrases',
    presetEn: 'Exemple Anglais',
    presetHe: 'Exemple Hébreu',
    inputPlaceholder: 'Collez votre texte ou rapport ici...',
    totalSentences: 'Phrases sources',
    keptSentences: 'Phrases retenues',
    compression: 'Réduction',
    summaryTitle: 'Phrases clés extraites',
    keywordsTitle: 'Mots-clés pondérés TF-IDF',
    copyBtn: 'Copier résumé',
    copied: 'Copié !',
  },
  ar: {
    title: 'ملخص المقالات الرياضي التلقائي (TextRank & TF-IDF)',
    subtitle: 'استخراج أهم الجمل والكلمات المفتاحية من النصوص الطويلة داخل المتصفح دون إرسال بيانات لأي خادم',
    meta: 'خوارزمية TextRank · وزن الكلمات TF-IDF · خصوصية كاملة',
    sentencesSlider: 'عدد جمل الملخص',
    presetEn: 'نموذج إنجليزي',
    presetHe: 'نموذج عبري',
    inputPlaceholder: 'الصق هنا نصاً طويلاً أو مقالاً أو تقريراً...',
    totalSentences: 'الجمل الأصلية',
    keptSentences: 'الجمل المستخرجة',
    compression: 'نسبة الاختصار',
    summaryTitle: 'أهم الجمل المستخلصة',
    keywordsTitle: 'أبرز الكلمات المفتاحية',
    copyBtn: 'نسخ الملخص',
    copied: 'تم النسخ!',
  },
  ru: {
    title: 'Автоматический суммаризатор текстов (TextRank и TF-IDF)',
    subtitle: 'Математическое извлечение ключевых тезисов и терминов из длинных статей без отправки на сервер',
    meta: 'Косинусное сходство TF-IDF · Граф TextRank · Офлайн-работа',
    sentencesSlider: 'Число предложений',
    presetEn: 'Пример (EN)',
    presetHe: 'Пример (HE)',
    inputPlaceholder: 'Вставьте сюда статью или отчёт для извлечения ключевых тезисов...',
    totalSentences: 'Предложений всего',
    keptSentences: 'Выбрано в резюме',
    compression: 'Сжатие',
    summaryTitle: 'Ключевые тезисы текста',
    keywordsTitle: 'Ключевые слова по TF-IDF',
    copyBtn: 'Копировать тезисы',
    copied: 'Скопировано!',
  },
};

const SAMPLE_HE = `ביצוע אלגוריתמים מורכבים בצד הלקוח בדפדפן חוסך משאבי שרת יקרים ומבטיח פרטיות מוחלטת למשתמשים. כאשר מסמכים אישיים או נתונים פיננסיים מעובדים מקומית במכשיר המשתמש, אף תו אינו נשלח לרשת או מאוחסן בענן. אלגוריתם TextRank מדרג את חשיבות המשפטים באמצעות בניית גרף דמיון קוסינוס המבוסס על משקלי TF-IDF. חנויות ואתרים מודרניים יכולים לשלב כלי עבודה חכמים הפועלים גם במצב לא מקוון באמצעות PWA. בנוסף, חישוב מתמטי טהור מבטיח מהירות תגובה מיידית של אלפית השנייה ללא תלות בזמני המתנה של מודלי שפה חיצוניים.`;

const SAMPLE_EN = `Running classic computer science algorithms inside the browser eliminates backend hosting costs while guaranteeing strict user privacy. When sensitive contracts, customer lists, or images stay on the user's device, zero personal data ever leaves the local sandbox. The TextRank algorithm constructs a cosine-similarity sentence graph weighted by TF-IDF term frequencies and applies PageRank iterations to pinpoint core sentences. Because pure JavaScript execution takes only milliseconds, users receive instant deterministic results even while completely offline as a Progressive Web App. Organizations increasingly favor deterministic browser tools whenever privacy compliance and predictable outputs are essential.`;

export default function TextrankSummarizer() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [text, setText] = useState(lang === 'he' ? SAMPLE_HE : SAMPLE_EN);
  const [sentenceCount, setSentenceCount] = useUrlState('sentences', 3);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => summarizeTextRank(text, sentenceCount), [text, sentenceCount]);

  const handleCopy = async () => {
    trackCalculation('textrank-summarizer', { sentences: summary.sentences.length });
    await navigator.clipboard?.writeText(summary.sentences.map((s) => s.text).join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE_HE)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetHe}
            </button>
            <button
              type="button"
              onClick={() => setText(SAMPLE_EN)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetEn}
            </button>
          </div>

          <label className="flex items-center gap-3 text-xs font-semibold text-on-surface">
            <span>{c.sentencesSlider}:</span>
            <input
              type="range"
              min={1}
              max={8}
              value={sentenceCount}
              onChange={(e) => setSentenceCount(Number(e.target.value))}
              className="accent-emerald-600"
            />
            <span className="font-mono tabular-nums text-emerald-600 w-5">{sentenceCount}</span>
          </label>
        </div>

        <textarea
          rows={7}
          value={text}
          placeholder={c.inputPlaceholder}
          onChange={(e) => setText(e.target.value)}
          dir="auto"
          className="w-full p-4 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface leading-relaxed"
        />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.totalSentences}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {summary.allSentenceCount}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.keptSentences}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {summary.sentences.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.compression}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-600 mt-1">
            {summary.compressionPercent}%
          </div>
        </div>
      </div>

      {/* Summary & Keywords */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-on-surface">{c.summaryTitle}</h2>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? c.copied : c.copyBtn}</span>
            </button>
          </div>
          <div className="space-y-3">
            {summary.sentences.map((s) => (
              <div
                key={s.index}
                dir="auto"
                className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900 flex items-start justify-between gap-3"
              >
                <p className="text-sm text-on-surface leading-relaxed">{s.text}</p>
                <span className="text-[11px] font-mono tabular-nums text-emerald-700 dark:text-emerald-300 shrink-0">
                  #{s.index + 1} · {s.score.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-bold text-on-surface">{c.keywordsTitle}</h2>
          <div className="divide-y divide-border-subtle/70">
            {summary.keywords.map((kw) => (
              <div key={kw.word} className="py-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-on-surface">{kw.word}</span>
                <span className="font-mono tabular-nums text-xs text-on-surface-variant">
                  {kw.weight.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
