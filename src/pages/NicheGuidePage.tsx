import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Copy,
  HelpCircle,
  Share2,
} from "lucide-react";
import nichePagesRaw from "../data/programmaticNichePages.json";
import { useI18n } from "../contexts/i18n";
import { localizePath } from "../lib/seo/routesMetadata";
import SEO from "../components/SEO";
import Breadcrumbs from "../components/Breadcrumbs";
import RelatedCalculators from "../components/RelatedCalculators";
import NotFound from "./NotFound";

interface NicheRow {
  label: string;
  col1: string;
  col2: string;
  col3: string;
  col4?: string;
}

interface NicheFaqItem {
  question: Record<string, string>;
  answer: Record<string, string>;
}

interface NichePageEntry {
  slug: string;
  category: string;
  parentCalcId: string;
  parentCalcPath: string;
  preloadedQuery: string;
  title: Record<string, string>;
  description: Record<string, string>;
  directAnswer: Record<string, string>;
  headers: Record<string, string[]>;
  rows: NicheRow[];
  faq: NicheFaqItem[];
}

const nichePages = nichePagesRaw as NichePageEntry[];

const uiStrings: Record<
  string,
  {
    badge: string;
    directAnswerTitle: string;
    tableTitle: string;
    openCalc: string;
    copyLink: string;
    copied: string;
    shareWhatsapp: string;
    faqHeading: string;
    moreGuidesHeading: string;
    guidesBreadcrumb: string;
  }
> = {
  en: {
    badge: "Pre-Computed Reference Guide",
    directAnswerTitle: "Quick Summary",
    tableTitle: "Exact Comparison & Specifications",
    openCalc: "Open in Interactive Calculator",
    copyLink: "Copy Share Link",
    copied: "Copied!",
    shareWhatsapp: "Share on WhatsApp",
    faqHeading: "Frequently Asked Questions",
    moreGuidesHeading: "Related Quick-Reference Guides",
    guidesBreadcrumb: "Guides",
  },
  he: {
    badge: "מדריך השוואה מהיר",
    directAnswerTitle: "תשובה מהירה",
    tableTitle: "טבלת השוואה ונתונים מדויקים",
    openCalc: "פתח במחשבון האינטראקטיבי עם הנתונים האלו",
    copyLink: "העתק קישור לשיתוף",
    copied: "הועתק!",
    shareWhatsapp: "שתף בוואטסאפ",
    faqHeading: "שאלות ותשובות נפוצות",
    moreGuidesHeading: "מדריכים קשורים נוספים",
    guidesBreadcrumb: "מדריכים",
  },
  es: {
    badge: "Guía de Referencia Rápida",
    directAnswerTitle: "Resumen Directo",
    tableTitle: "Tabla Comparativa Exacta",
    openCalc: "Abrir en Calculadora Interactiva",
    copyLink: "Copiar enlace",
    copied: "¡Copiado!",
    shareWhatsapp: "Compartir en WhatsApp",
    faqHeading: "Preguntas Frecuentes",
    moreGuidesHeading: "Otras guías relacionadas",
    guidesBreadcrumb: "Guías",
  },
  fr: {
    badge: "Guide de Référence Rapide",
    directAnswerTitle: "Réponse Directe",
    tableTitle: "Tableau Comparatif Détaillé",
    openCalc: "Ouvrir dans la Calculatrice Interactive",
    copyLink: "Copier le lien",
    copied: "Copié !",
    shareWhatsapp: "Partager sur WhatsApp",
    faqHeading: "Questions Fréquentes",
    moreGuidesHeading: "Autres guides associés",
    guidesBreadcrumb: "Guides",
  },
  ar: {
    badge: "دليل مرجعي سريع",
    directAnswerTitle: "الخلاصة السريعة",
    tableTitle: "جدول المقارنة الدقيق",
    openCalc: "فتح في الحاسبة التفاعلية بهذه القيم",
    copyLink: "نسخ رابط المشاركة",
    copied: "تم النسخ!",
    shareWhatsapp: "مشاركة عبر واتساب",
    faqHeading: "الأسئلة الشائعة",
    moreGuidesHeading: "أدلة مرجعية ذات صلة",
    guidesBreadcrumb: "أدلة",
  },
  ru: {
    badge: "Быстрый справочник",
    directAnswerTitle: "Краткий ответ",
    tableTitle: "Точная сравнительная таблица",
    openCalc: "Открыть в интерактивном калькуляторе",
    copyLink: "Копировать ссылку",
    copied: "Скопировано!",
    shareWhatsapp: "Поделиться в WhatsApp",
    faqHeading: "Частые вопросы",
    moreGuidesHeading: "Похожие справочники",
    guidesBreadcrumb: "Справочники",
  },
};

export default function NicheGuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useI18n();
  const [copied, setCopied] = useState(false);

  const entry = nichePages.find((p) => p.slug === slug);
  if (!entry) {
    return <NotFound />;
  }

  const isRtl = t.dir === "rtl";
  const ui = uiStrings[lang] || uiStrings.en;

  const title = entry.title[lang] || entry.title.en;
  const description = entry.description[lang] || entry.description.en;
  const directAnswer = entry.directAnswer[lang] || entry.directAnswer.en;
  const headers = entry.headers[lang] || entry.headers.en || [];
  const faqs = (entry.faq || []).map((f) => ({
    question: f.question[lang] || f.question.en,
    answer: f.answer[lang] || f.answer.en,
  }));

  const canonicalUrl = localizePath(`/guides/${entry.slug}`, lang);
  const fullShareUrl = `https://globalcalcpro.com${canonicalUrl}`;
  const interactiveTarget = `${localizePath(entry.parentCalcPath, lang)}${entry.preloadedQuery || ""}`;

  const categoryLabels: Record<string, string> = {
    finance: t.catFinance || "Finance",
    "real-estate": t.catRealEstate || "Real Estate",
    health: t.catHealth || "Health",
    math: t.catMath || "Math",
    tech: t.catTech || "Tech",
    lifestyle: t.catLifestyle || "Lifestyle",
  };
  const catLabel = categoryLabels[entry.category] || entry.category;

  const relatedGuides = nichePages
    .filter((p) => p.slug !== entry.slug && (p.parentCalcId === entry.parentCalcId || p.category === entry.category))
    .slice(0, 6);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n${fullShareUrl}`)}`;

  return (
    <div className="max-w-4xl mx-auto">
      <SEO
        title={title}
        description={description}
        canonicalUrl={canonicalUrl}
        keywords={[title, catLabel, entry.parentCalcId]}
        faq={faqs}
        breadcrumbs={[
          { name: catLabel, url: localizePath(`/category/${entry.category}`, lang) },
          { name: title, url: canonicalUrl },
        ]}
      />

      <Breadcrumbs
        items={[
          { label: catLabel, path: localizePath(`/category/${entry.category}`, lang) },
          { label: title },
        ]}
      />

      <article className="space-y-8">
        {/* Header Card */}
        <header className="bg-surface-container-lowest rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold bg-secondary/10 text-secondary border border-secondary/20 mb-4">
            <BookOpen className="w-4 h-4" />
            <span>{ui.badge}</span>
          </div>

          <h1 className="font-display-xl text-2xl sm:text-4xl font-extrabold text-primary-container tracking-tight leading-tight mb-4">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed mb-6">
            {description}
          </p>

          {/* Direct Answer Highlight Box */}
          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 p-4 sm:p-5 mb-6">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1.5">
              {ui.directAnswerTitle}
            </div>
            <p className="text-sm sm:text-base font-medium text-emerald-950 dark:text-emerald-100 leading-relaxed">
              {directAnswer}
            </p>
          </div>

          {/* Primary Interactive Calculator CTA + Share Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={interactiveTarget}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary text-on-secondary font-bold text-sm hover:bg-on-secondary-container transition-all shadow-sm active:scale-95"
            >
              <Calculator className="w-4 h-4" />
              <span>{ui.openCalc}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Link>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-surface border border-border-subtle text-on-surface text-sm font-semibold hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? ui.copied : ui.copyLink}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-surface border border-border-subtle text-on-surface text-sm font-semibold hover:border-emerald-500 hover:text-emerald-600 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>{ui.shareWhatsapp}</span>
            </a>
          </div>
        </header>

        {/* Exact Comparison Table */}
        {headers.length > 0 && entry.rows.length > 0 && (
          <section className="bg-surface-container-lowest rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-sm">
            <h2 className="font-headline-md text-xl font-extrabold text-primary-container mb-4">
              {ui.tableTitle}
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-border-subtle">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-border-subtle">
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        scope="col"
                        className="px-4 py-3 font-bold text-on-surface whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {entry.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-surface-container-low/50 transition-colors">
                      <th scope="row" className="px-4 py-3 font-semibold text-on-surface whitespace-nowrap">
                        {row.label}
                      </th>
                      <td className="px-4 py-3 text-on-surface-variant font-mono-num">{row.col1}</td>
                      <td className="px-4 py-3 text-on-surface-variant font-mono-num">{row.col2}</td>
                      <td className="px-4 py-3 font-bold text-secondary font-mono-num">{row.col3}</td>
                      {row.col4 ? (
                        <td className="px-4 py-3 text-on-surface-variant font-mono-num">{row.col4}</td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {faqs.length > 0 && (
          <section className="bg-surface-container-lowest rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-headline-md text-xl font-extrabold text-primary-container flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-secondary" />
              <span>{ui.faqHeading}</span>
            </h2>
            <div className="space-y-3">
              {faqs.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-surface border border-border-subtle/80"
                >
                  <h3 className="font-bold text-base text-on-surface mb-1.5">{item.question}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cross-Links to Related Niche Guides */}
        {relatedGuides.length > 0 && (
          <section className="bg-surface-container-lowest rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-sm">
            <h2 className="font-headline-md text-lg font-extrabold text-primary-container mb-4">
              {ui.moreGuidesHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedGuides.map((g) => (
                <Link
                  key={g.slug}
                  to={localizePath(`/guides/${g.slug}`, lang)}
                  className="group p-4 rounded-2xl bg-surface border border-border-subtle hover:border-secondary transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-on-surface group-hover:text-secondary transition-colors line-clamp-1">
                      {g.title[lang] || g.title.en}
                    </div>
                    <div className="text-xs text-text-muted mt-0.5 line-clamp-1">
                      {g.directAnswer[lang] || g.directAnswer.en}
                    </div>
                  </div>
                  <span className="shrink-0 text-text-muted group-hover:text-secondary transition-colors">
                    {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <RelatedCalculators currentId={entry.parentCalcId} />
    </div>
  );
}
