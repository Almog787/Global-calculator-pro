import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../../contexts/i18n';
import { analyzeReadability } from '../../lib/text/readability';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { BookOpenCheck, Clock, FileText, Share2, Check, Sparkles } from 'lucide-react';

const dict = {
  en: {
    title: 'Readability Score & Syllable Grade-Level Analyzer',
    subtitle: 'Compute Flesch Reading Ease, Flesch-Kincaid Grade, Gunning Fog, SMOG, Coleman-Liau & ARI Using Exact English Syllable Counting',
    meta: 'words/syllable Engine · 6 Standard Readability Formulas · SEO Target Audience Matcher · 100% Client-Side',
    inputLabel: 'Paste English Article, Landing Page Copy, or Essay',
    presetSeo: 'SEO Web Article Sample',
    presetAcademic: 'Academic Paper Sample',
    presetSimple: 'Clear Marketing Copy',
    shareBtn: 'Copy Compressed Link',
    copied: 'Copied',
    fleschEase: 'Flesch Reading Ease',
    consensusGrade: 'Consensus Grade Level',
    readingTime: 'Est. Reading Time',
    speakingTime: 'Speaking Time',
    words: 'Words',
    sentences: 'Sentences',
    syllables: 'Total Syllables',
    polysyllables: 'Complex Words (3+ Syl.)',
    avgWordsSent: 'Words / Sentence',
    avgSylWord: 'Syllables / Word',
    longSentences: 'Long Sentences (>20w)',
    formulasTitle: '6 Standard Readability Formulas Breakdown',
    complexWordsTitle: 'Most Complex Polysyllabic Words Detected',
    noComplex: 'No 3+ syllable words found — very easy vocabulary!',
    audienceLabel: 'Target Audience Match',
    secSuffix: 'sec',
    minSuffix: 'min',
    fleschDesc: '60–70+ is optimal for web searchers & broad readership',
    fkName: 'Flesch-Kincaid Grade Level',
    fogName: 'Gunning Fog Index',
    smogName: 'SMOG Readability Formula',
    clName: 'Coleman-Liau Index',
    ariName: 'Automated Readability Index (ARI)',
  },
  he: {
    title: 'מנתח קריאות טקסט (Flesch-Kincaid & Gunning Fog)',
    subtitle: 'חישוב רמת קריאות, ספירת הברות מדויקת באנגלית, זמן קריאה ודירוג גיל/כיתה למאמרי SEO, תוכן שיווקי ומחקרים',
    meta: 'מנוע ספירת הברות מדויק · 6 מדדי קריאות תקניים · אופטימיזציית SEO · 100% בדפדפן',
    inputLabel: 'הדבק טקסט באנגלית (מאמר, דף נחיתה, מייל או עבודה אקדמית)',
    presetSeo: 'דוגמת מאמר SEO',
    presetAcademic: 'דוגמת טקסט אקדמי',
    presetSimple: 'קופי שיווקי בהיר',
    shareBtn: 'העתק קישור דחוס',
    copied: 'הועתק',
    fleschEase: 'מדד קלות קריאה (Flesch)',
    consensusGrade: 'ממוצע רמת כיתה (Grade)',
    readingTime: 'זמן קריאה משוער',
    speakingTime: 'זמן דיבור / הקראה',
    words: 'מילים',
    sentences: 'משפטים',
    syllables: 'סה״כ הברות',
    polysyllables: 'מילים מורכבות (3+ הברות)',
    avgWordsSent: 'מילים למשפט',
    avgSylWord: 'הברות למילה',
    longSentences: 'משפטים ארוכים (>20 מ׳)',
    formulasTitle: 'פירוט 6 נוסחאות הקריאות התקניות',
    complexWordsTitle: 'מילים ארוכות ומורכבות שאותרו (3+ הברות)',
    noComplex: 'לא אותרו מילים בנות 3+ הברות — שפה קלה במיוחד!',
    audienceLabel: 'התאמה לקהל יעד',
    secSuffix: 'שנ׳',
    minSuffix: 'דק׳',
    fleschDesc: 'ציון 60–70+ מומלץ למאמרי אינטרנט ו-SEO',
    fkName: 'רמת כיתה Flesch-Kincaid',
    fogName: 'מדד Gunning Fog',
    smogName: 'נוסחת SMOG',
    clName: 'מדד Coleman-Liau',
    ariName: 'מדד Automated Readability (ARI)',
  },
  es: {
    title: 'Analizador de Legibilidad y Sílabas (Flesch-Kincaid)',
    subtitle: 'Calcula Flesch Reading Ease, Flesch-Kincaid, Gunning Fog, SMOG, Coleman-Liau y ARI para textos en inglés',
    meta: 'Conteo preciso de sílabas · 6 fórmulas estándar · Tiempo de lectura · 100% local',
    inputLabel: 'Pega un artículo, página web o ensayo en inglés',
    presetSeo: 'Ejemplo Artículo SEO',
    presetAcademic: 'Ejemplo Académico',
    presetSimple: 'Copy Claro de Marketing',
    shareBtn: 'Compartir enlace',
    copied: 'Copiado',
    fleschEase: 'Facilidad Flesch',
    consensusGrade: 'Nivel Escolar Promedio',
    readingTime: 'Tiempo de Lectura',
    speakingTime: 'Tiempo de Locución',
    words: 'Palabras',
    sentences: 'Oraciones',
    syllables: 'Sílabas Totales',
    polysyllables: 'Palabras Largas (3+ síl.)',
    avgWordsSent: 'Palabras / Oración',
    avgSylWord: 'Sílabas / Palabra',
    longSentences: 'Oraciones largas (>20)',
    formulasTitle: 'Desglose de 6 Fórmulas de Legibilidad',
    complexWordsTitle: 'Palabras Complejas Más Frecuentes',
    noComplex: 'Sin palabras de 3+ sílabas.',
    audienceLabel: 'Audiencia Recomendada',
    secSuffix: 's',
    minSuffix: 'min',
    fleschDesc: '60–70+ es ideal para lectores web y SEO',
    fkName: 'Nivel Flesch-Kincaid',
    fogName: 'Índice Gunning Fog',
    smogName: 'Fórmula SMOG',
    clName: 'Índice Coleman-Liau',
    ariName: 'Automated Readability Index (ARI)',
  },
  fr: {
    title: 'Analyseur de Lisibilité & Syllabes (Flesch-Kincaid)',
    subtitle: 'Calculez Flesch Reading Ease, Flesch-Kincaid, Gunning Fog, SMOG, Coleman-Liau et ARI en local',
    meta: 'Comptage exact de syllabes anglaises · 6 indices standards · Temps de lecture · 100% navigateur',
    inputLabel: 'Collez un article, page web ou texte en anglais',
    presetSeo: 'Article SEO Exemple',
    presetAcademic: 'Texte Académique',
    presetSimple: 'Texte Marketing Clair',
    shareBtn: 'Copier le lien compressé',
    copied: 'Copié',
    fleschEase: 'Score Flesch',
    consensusGrade: 'Niveau Scolaire Moyen',
    readingTime: 'Temps de Lecture',
    speakingTime: 'Temps de Parole',
    words: 'Mots',
    sentences: 'Phrases',
    syllables: 'Total Syllabes',
    polysyllables: 'Mots Complexes (3+ syl.)',
    avgWordsSent: 'Mots / Phrase',
    avgSylWord: 'Syllabes / Mot',
    longSentences: 'Phrases longues (>20 mots)',
    formulasTitle: 'Détail des 6 Indices de Lisibilité',
    complexWordsTitle: 'Mots Polysyllabiques Détectés',
    noComplex: 'Aucun mot de 3+ syllabes détecté.',
    audienceLabel: 'Public Cible',
    secSuffix: 's',
    minSuffix: 'min',
    fleschDesc: '60–70+ est optimal pour le web et le SEO',
    fkName: 'Niveau Flesch-Kincaid',
    fogName: 'Indice Gunning Fog',
    smogName: 'Formule SMOG',
    clName: 'Indice Coleman-Liau',
    ariName: 'Automated Readability Index (ARI)',
  },
  ar: {
    title: 'محلل سهولة القراءة والمقاطع اللفظية (Flesch-Kincaid)',
    subtitle: 'احسب مؤشرات Flesch وFlesch-Kincaid وGunning Fog وSMOG وColeman-Liau وARI مع حساب وقت القراءة',
    meta: 'حساب دقيق للمقاطع اللفظية · 6 معادلات قياسية · مطابقة جمهور SEO · محلي 100%',
    inputLabel: 'ألصق مقالاً أو نص صفحة هبوط باللغة الإنجليزية',
    presetSeo: 'نموذج مقال SEO',
    presetAcademic: 'نموذج نص أكاديمي',
    presetSimple: 'نص تسويقي واضح',
    shareBtn: 'نسخ رابط مضغوط',
    copied: 'تم النسخ',
    fleschEase: 'سهولة القراءة (Flesch)',
    consensusGrade: 'المستوى الدراسي المتوسط',
    readingTime: 'وقت القراءة التقديري',
    speakingTime: 'وقت التحدث',
    words: 'الكلمات',
    sentences: 'الجمل',
    syllables: 'إجمالي المقاطع',
    polysyllables: 'كلمات معقدة (3+ مقاطع)',
    avgWordsSent: 'كلمات / جملة',
    avgSylWord: 'مقاطع / كلمة',
    longSentences: 'جمل طويلة (>20 كلمة)',
    formulasTitle: 'تفاصيل معادلات القراءة الست القياسية',
    complexWordsTitle: 'الكلمات المعقدة متعددة المقاطع المكتشفة',
    noComplex: 'لا توجد كلمات طويلة معقدة!',
    audienceLabel: 'الجمهور المستهدف المناسب',
    secSuffix: 'ث',
    minSuffix: 'د',
    fleschDesc: '60–70+ مثالي لمقالات الويب ومحركات البحث',
    fkName: 'مستوى Flesch-Kincaid',
    fogName: 'مؤشر Gunning Fog',
    smogName: 'معادلة SMOG',
    clName: 'مؤشر Coleman-Liau',
    ariName: 'مؤشر القراءة التلقائي (ARI)',
  },
  ru: {
    title: 'Анализатор читаемости текста (Flesch-Kincaid & Gunning Fog)',
    subtitle: 'Точный подсчет слогов, индексы Flesch Reading Ease, Flesch-Kincaid, Gunning Fog, SMOG, Coleman-Liau и ARI',
    meta: 'Движок подсчета слогов · 6 стандартов читаемости · Время чтения и речи · 100% в браузере',
    inputLabel: 'Вставьте англоязычную статью, лендинг или эссе',
    presetSeo: 'Пример SEO-статьи',
    presetAcademic: 'Академический текст',
    presetSimple: 'Ясный маркетинговый текст',
    shareBtn: 'Сжатая ссылка',
    copied: 'Скопировано',
    fleschEase: 'Индекс Flesch Reading Ease',
    consensusGrade: 'Средний уровень (Grade)',
    readingTime: 'Время чтения',
    speakingTime: 'Время выступления',
    words: 'Слова',
    sentences: 'Предложения',
    syllables: 'Всего слогов',
    polysyllables: 'Сложные слова (3+ слога)',
    avgWordsSent: 'Слов в предложении',
    avgSylWord: 'Слогов в слове',
    longSentences: 'Длинные фразы (>20 слов)',
    formulasTitle: 'Разбор по 6 формулам читаемости',
    complexWordsTitle: 'Самые сложные многосложные слова',
    noComplex: 'Сложных слов (3+ слога) не обнаружено.',
    audienceLabel: 'Целевая аудитория',
    secSuffix: 'сек',
    minSuffix: 'мин',
    fleschDesc: '60–70+ — оптимум для веб-статей и SEO',
    fkName: 'Уровень Flesch-Kincaid',
    fogName: 'Индекс Gunning Fog',
    smogName: 'Формула SMOG',
    clName: 'Индекс Coleman-Liau',
    ariName: 'Automated Readability Index (ARI)',
  },
};

const SAMPLE_SEO = `Clear writing helps visitors scan your website faster and trust your expertise immediately. Short sentences keep readers engaged from the first headline to the final call to action. Search engines reward pages that answer practical questions directly without hiding simple ideas behind heavy jargon.`;

const SAMPLE_ACADEMIC = `Contemporary econometric frameworks utilize stochastic differential equations alongside high-dimensional regularization methodologies to mitigate multicollinearity across longitudinal macroeconomic datasets. Consequently, parameter interpretability necessitates rigorous out-of-sample cross-validation.`;

const SAMPLE_SIMPLE = `Save time on every calculation. Compare mortgage payments in seconds, export clean Excel tables, and keep all personal financial figures private inside your own browser.`;

function getAudienceBand(ease: number, lang: string): { label: string; colorClass: string } {
  if (ease >= 70) {
    return {
      label: lang === 'he' ? 'קריא מאוד (כיתות ו׳–ז׳ · מצוין לקהל הרחב ולדפי נחיתה)' : 'Very Easy / Plain English (Grades 6–7 · Ideal Web & Landing Pages)',
      colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800',
    };
  }
  if (ease >= 55) {
    return {
      label: lang === 'he' ? 'תקני וברור (כיתות ח׳–י׳ · אופטימלי למאמרי SEO ותוכן עסקי)' : 'Standard Clear Web Copy (Grades 8–10 · Optimal SEO Blog & Guides)',
      colorClass: 'text-teal-700 bg-teal-50 border-teal-200 dark:text-teal-200 dark:bg-teal-950/40 dark:border-teal-800',
    };
  }
  if (ease >= 35) {
    return {
      label: lang === 'he' ? 'בינוני-מתקדם (תיכון/תואר ראשון · מתאים למפרטים מקצועיים)' : 'Fairly Difficult (High School / College · Technical & B2B Docs)',
      colorClass: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-200 dark:bg-amber-950/40 dark:border-amber-800',
    };
  }
  return {
    label: lang === 'he' ? 'מורכב מאוד (אקדמי / משפטי — כדאי לקצר משפטים לשיפור המרות)' : 'Academic / Legal Dense (Postgrad · Consider Shorter Sentences for Web)',
    colorClass: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-200 dark:bg-rose-950/40 dark:border-rose-800',
  };
}

function formatDuration(seconds: number, minSuffix: string, secSuffix: string): string {
  if (seconds < 60) return `${seconds} ${secSuffix}`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins} ${minSuffix} ${rem} ${secSuffix}` : `${mins} ${minSuffix}`;
}

export default function ReadabilityAnalyzer() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const [searchParams] = useSearchParams();

  const decoded = useMemo(
    () => decodeCompressedState<{ text?: string }>(searchParams.get('z')),
    [searchParams]
  );

  const [text, setText] = useState(() =>
    typeof decoded?.text === 'string' ? decoded.text : SAMPLE_SEO
  );
  const [copied, setCopied] = useState(false);

  const report = useMemo(() => analyzeReadability(text), [text]);
  const audience = useMemo(() => getAudienceBand(report.fleschReadingEase, lang), [report.fleschReadingEase, lang]);

  const handleShare = () => {
    const shareUrl = buildCompressedShareUrl(window.location.href, { text });
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const formulaRows = [
    { name: c.fkName, score: report.fleschKincaidGrade.toFixed(1), desc: '0.39×(W/S) + 11.8×(Sy/W) − 15.59' },
    { name: c.fogName, score: report.gunningFog.toFixed(1), desc: '0.4×[(W/S) + 100×(Complex/W)]' },
    { name: c.smogName, score: report.smogIndex.toFixed(1), desc: '1.043×√(Complex×30/S) + 3.129' },
    { name: c.clName, score: report.colemanLiau.toFixed(1), desc: '0.0588×L − 0.296×S − 15.8' },
    { name: c.ariName, score: report.ari.toFixed(1), desc: '4.71×(Chars/W) + 0.5×(W/S) − 21.43' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-5 h-5" />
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-on-surface-variant">{c.inputLabel}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE_SEO)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetSeo}
            </button>
            <button
              type="button"
              onClick={() => setText(SAMPLE_ACADEMIC)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetAcademic}
            </button>
            <button
              type="button"
              onClick={() => setText(SAMPLE_SIMPLE)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetSimple}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? c.copied : c.shareBtn}</span>
            </button>
          </div>
        </div>

        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          dir="auto"
          className="w-full p-4 rounded-xl border border-border-subtle bg-surface-container-low text-sm leading-relaxed text-on-surface focus:outline-none focus:border-indigo-500"
        />

        <div className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 ${audience.colorClass}`}>
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>
            {c.audienceLabel}: {audience.label}
          </span>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.fleschEase}</div>
          <div className="text-3xl font-extrabold font-mono tabular-nums text-indigo-600 mt-1">
            {report.fleschReadingEase}
          </div>
          <div className="text-[11px] text-on-surface-variant mt-1">{c.fleschDesc}</div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.consensusGrade}</div>
          <div className="text-3xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {report.consensusGrade}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{c.readingTime}</span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {formatDuration(report.readingTimeSeconds, c.minSuffix, c.secSuffix)}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            <span>{c.speakingTime}</span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {formatDuration(report.speakingTimeSeconds, c.minSuffix, c.secSuffix)}
          </div>
        </div>
      </div>

      {/* Text & Syllable Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {[
          { label: c.words, val: report.words },
          { label: c.sentences, val: report.sentences },
          { label: c.syllables, val: report.syllables },
          { label: c.polysyllables, val: report.polysyllables },
          { label: c.avgWordsSent, val: report.avgWordsPerSentence },
          { label: c.avgSylWord, val: report.avgSyllablesPerWord },
          { label: c.longSentences, val: report.longSentencesCount },
        ].map((item) => (
          <div key={item.label} className="bg-surface-container-lowest border border-border-subtle rounded-xl p-3">
            <div className="text-[11px] text-on-surface-variant">{item.label}</div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-on-surface mt-0.5">{item.val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-bold text-on-surface">{c.formulasTitle}</h2>
          <div className="space-y-2.5">
            {formulaRows.map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low border border-border-subtle/70"
              >
                <div>
                  <div className="text-sm font-bold text-on-surface">{row.name}</div>
                  <div className="text-[11px] font-mono text-on-surface-variant" dir="ltr">
                    {row.desc}
                  </div>
                </div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-indigo-600 shrink-0">
                  {row.score}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-bold text-on-surface">{c.complexWordsTitle}</h2>
          {report.topComplexWords.length === 0 ? (
            <p className="text-sm text-on-surface-variant">{c.noComplex}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.topComplexWords.map((cw) => (
                <div
                  key={cw.word}
                  dir="ltr"
                  className="px-3 py-1.5 rounded-xl bg-surface-container-low border border-border-subtle text-xs flex items-center gap-2"
                >
                  <span className="font-mono font-bold text-on-surface">{cw.word}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-mono text-[11px]">
                    {cw.syllables} syl
                  </span>
                  {cw.count > 1 && <span className="text-on-surface-variant">×{cw.count}</span>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
