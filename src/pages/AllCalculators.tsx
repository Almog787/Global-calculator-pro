import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { calculators, getCalculatorTitle, getCalculatorDescription, searchCalculators } from "../data/calculators";
import SEO from "../components/SEO";
import SearchBar from "../components/SearchBar";
import CountUp from "../components/CountUp";
import SpotlightCard from "../components/SpotlightCard";
import Magnet from "../components/Magnet";
import Squares from "../components/Squares";
import { useI18n } from "../contexts/i18n";
import { localizePath } from "../lib/seo/routesMetadata";
import Breadcrumbs from "../components/Breadcrumbs";
import { categoryHubsData } from "../data/categoryHubs";
import { getTier1ClustersForLang, type FocusClusterKey } from "../config/seoFocus";
import {
  ALGORITHMIC_FAMILIES,
  FEATURED_SUITE_COPY,
  type AlgorithmicFamilyId,
} from "../data/algorithmicFamilies";
import {
  AudioWaveform,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CalendarCheck2,
  Car,
  Database,
  FileSearch,
  Flame,
  KeyRound,
  Printer,
  QrCode,
  Route as RouteIcon,
  ShieldCheck,
  Snowflake,
  Terminal,
} from "lucide-react";
import programmaticNichePages from "../data/programmaticNichePages.json";

export default function AllCalculators() {
  const { t, lang } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const { categoryId } = useParams<{ categoryId: string }>();
  const [activeCategory, setActiveCategory] = useState<string>(() => {
    if (categoryId) return categoryId;
    return new URLSearchParams(location.search).get("category") || "all";
  });
  const [activeFamilyFilter, setActiveFamilyFilter] = useState<AlgorithmicFamilyId | "all">("all");

  // Interactive Mortgage Mini-Card State in Bento Grid (localized defaults; local state avoids polluting canonical URLs)
  const currencyConfig =
    lang === 'he'
      ? { symbol: '₪', defaultLoan: 1200000 }
      : lang === 'es' || lang === 'fr'
        ? { symbol: '€', defaultLoan: 300000 }
        : { symbol: '$', defaultLoan: 350000 };
  const [mortgageAmount, setMortgageAmount] = useState<number>(currencyConfig.defaultLoan);
  const [mortgageRate, setMortgageRate] = useState<number>(4.5);
  const mortgageYears = 25;

  useEffect(() => {
    setMortgageAmount(
      lang === 'he' ? 1200000 : lang === 'es' || lang === 'fr' ? 300000 : 350000
    );
  }, [lang]);

  // Interactive 3D Glassmorphism Parallax Motion Values (Proposal 1)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const mouseXSpring = useSpring(mouseX, springConfig);
  const mouseYSpring = useSpring(mouseY, springConfig);

  const card1X = useTransform(mouseXSpring, [-0.5, 0.5], [-22, 22]);
  const card1Y = useTransform(mouseYSpring, [-0.5, 0.5], [-16, 16]);

  const card2X = useTransform(mouseXSpring, [-0.5, 0.5], [24, -24]);
  const card2Y = useTransform(mouseYSpring, [-0.5, 0.5], [18, -18]);

  const card3X = useTransform(mouseXSpring, [-0.5, 0.5], [-14, 14]);
  const card3Y = useTransform(mouseYSpring, [-0.5, 0.5], [15, -15]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Compute live monthly payment estimate
  const monthlyRate = mortgageRate / 100 / 12;
  const totalMonths = mortgageYears * 12;
  const estimatedMonthly = Math.round(
    monthlyRate > 0
      ? (mortgageAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
          (Math.pow(1 + monthlyRate, totalMonths) - 1)
      : mortgageAmount / totalMonths
  );

  // PWA Promo State (local state prevents ?isPwaPromoCollapsed=true URL pollution)
  const [isPwaPromoCollapsed, setIsPwaPromoCollapsed] = useState(false);

  useEffect(() => {
    const hiddenUntil = localStorage.getItem("pwaPromoHiddenUntil");
    if (hiddenUntil && parseInt(hiddenUntil, 10) > Date.now()) {
      setIsPwaPromoCollapsed(true);
    }
  }, []);

  const handleCollapsePwa = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPwaPromoCollapsed(true);
    localStorage.setItem("pwaPromoHiddenUntil", (Date.now() + 24 * 60 * 60 * 1000).toString());
  };

  const handleExpandPwa = () => {
    setIsPwaPromoCollapsed(false);
    localStorage.setItem("pwaPromoHiddenUntil", "0");
  };

  useEffect(() => {
    if (categoryId) {
      setActiveCategory(categoryId);
    } else {
      const params = new URLSearchParams(location.search);
      const queryCategory = params.get("category");
      if (queryCategory) {
        setActiveCategory(queryCategory);
      } else {
        setActiveCategory("all");
      }
    }
  }, [categoryId, location.search]);

  const categories = [
    { id: "all", label: t.catAll },
    { id: "finance", label: t.catFinance },
    { id: "real-estate", label: t.catRealEstate },
    { id: "health", label: t.catHealth },
    { id: "math", label: t.catMath },
    { id: "tech", label: t.catTech },
    { id: "lifestyle", label: t.catLifestyle },
  ];

  const categoryLabels: Record<string, string> = {
    finance: t.catFinance,
    'real-estate': t.catRealEstate,
    health: t.catHealth,
    math: t.catMath,
    tech: t.catTech,
    lifestyle: t.catLifestyle,
  };

  const urlParams = new URLSearchParams(location.search);
  const urlSearchQuery = (urlParams.get("q") || urlParams.get("search") || "").trim();

  const categoryFiltered =
    activeCategory === "all"
      ? calculators
      : calculators.filter((c) => c.category === activeCategory);

  const filtered = urlSearchQuery
    ? searchCalculators(urlSearchQuery, t, lang).filter(
        (c) => activeCategory === "all" || c.category === activeCategory,
      )
    : categoryFiltered;

  const isRtl = t.dir === 'rtl';

  const categoryStyles: Record<string, {
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    icon: string;
    accentBar: string;
  }> = {
    finance: {
      badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      badgeText: 'text-emerald-700 dark:text-emerald-300',
      badgeBorder: 'border-emerald-500/30',
      icon: 'account_balance',
      accentBar: 'bg-emerald-500',
    },
    'real-estate': {
      badgeBg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
      badgeText: 'text-indigo-700 dark:text-indigo-300',
      badgeBorder: 'border-indigo-500/30',
      icon: 'real_estate_agent',
      accentBar: 'bg-indigo-500',
    },
    health: {
      badgeBg: 'bg-rose-500/10 dark:bg-rose-500/20',
      badgeText: 'text-rose-700 dark:text-rose-300',
      badgeBorder: 'border-rose-500/30',
      icon: 'favorite',
      accentBar: 'bg-rose-500',
    },
    math: {
      badgeBg: 'bg-amber-500/10 dark:bg-amber-500/20',
      badgeText: 'text-amber-700 dark:text-amber-300',
      badgeBorder: 'border-amber-500/30',
      icon: 'functions',
      accentBar: 'bg-amber-500',
    },
    tech: {
      badgeBg: 'bg-sky-500/10 dark:bg-sky-500/20',
      badgeText: 'text-sky-700 dark:text-sky-300',
      badgeBorder: 'border-sky-500/30',
      icon: 'devices',
      accentBar: 'bg-sky-500',
    },
    lifestyle: {
      badgeBg: 'bg-purple-500/10 dark:bg-purple-500/20',
      badgeText: 'text-purple-700 dark:text-purple-300',
      badgeBorder: 'border-purple-500/30',
      icon: 'mood',
      accentBar: 'bg-purple-500',
    },
  };

  // Localized texts for Bento Showcase
  const bentoTexts = {
    he: {
      heroTitle: 'כל מחשבון שתצטרך, במקום אחד',
      heroSubtitle: 'כלי חישוב מקצועיים, מדויקים ואמינים לכל מטרה. מפיננסים ועד בריאות - התשובות שלך מחכות כאן.',
      heroSearchPlaceholder: 'איזה חישוב תרצה לבצע היום?',
      finBadge: 'פיננסים ומשכנתאות',
      finTitle: 'מחשבון משכנתא מתקדם',
      loanAmountLabel: 'סכום הלוואה',
      interestLabel: 'ריבית שנתית (%)',
      monthlyEstLabel: 'החזר חודשי משוער',
      healthBadge: 'בריאות',
      healthTitle: 'מדד BMI',
      healthStatus: 'תקין',
      bmiBtn: 'חשב מדד BMI',
      realEstateBadge: 'נדל"ן',
      realEstateTitle: 'תשואת שכר דירה',
      realEstateDesc: 'חשב במהירות את התשואה השנתית על הנכס שלך בהתבסס על מחיר הקנייה והשכירות החודשית.',
      realEstateBtn: 'חשב תשואה',
      mathBadge: 'מתמטיקה והמרות',
      mathTitle: 'המרת יחידות מהירה',
      weight: 'משקל',
      distance: 'מרחק',
      temp: 'טמפרטורה',
      moreConversions: 'עוד המרות...'
    },
    en: {
      heroTitle: 'Every Calculator You Need, In One Place',
      heroSubtitle: 'High-performance, accurate, and reliable calculation tools for any purpose. From finance to health — your answers are here.',
      heroSearchPlaceholder: 'What calculation would you like to perform today?',
      finBadge: 'Finance & Mortgages',
      finTitle: 'Advanced Mortgage Calculator',
      loanAmountLabel: 'Loan Amount',
      interestLabel: 'Annual Interest (%)',
      monthlyEstLabel: 'Est. Monthly Payment',
      healthBadge: 'Health',
      healthTitle: 'BMI Index',
      healthStatus: 'Normal',
      bmiBtn: 'Calculate BMI',
      realEstateBadge: 'Real Estate',
      realEstateTitle: 'Rental Yield',
      realEstateDesc: 'Quickly calculate the annual return on your investment property based on purchase price and monthly rent.',
      realEstateBtn: 'Calculate Yield',
      mathBadge: 'Math & Conversions',
      mathTitle: 'Quick Unit Converter',
      weight: 'Weight',
      distance: 'Distance',
      temp: 'Temperature',
      moreConversions: 'More Conversions...'
    },
    es: {
      heroTitle: 'Cada calculadora que necesites, en un solo lugar',
      heroSubtitle: 'Herramientas de cálculo profesionales, precisas y confiables para cualquier propósito.',
      heroSearchPlaceholder: '¿Qué cálculo deseas realizar hoy?',
      finBadge: 'Finanzas e Hipotecas',
      finTitle: 'Calculadora de Hipoteca Avanzada',
      loanAmountLabel: 'Monto del Préstamo',
      interestLabel: 'Interés Anual (%)',
      monthlyEstLabel: 'Pago Mensual Estimado',
      healthBadge: 'Salud',
      healthTitle: 'Índice BMI',
      healthStatus: 'Normal',
      bmiBtn: 'Calcular BMI',
      realEstateBadge: 'Bienes Raíces',
      realEstateTitle: 'Rendimiento de Alquiler',
      realEstateDesc: 'Calcula rápidamente la rentabilidad anual de tu propiedad de inversión.',
      realEstateBtn: 'Calcular Rendimiento',
      mathBadge: 'Matemáticas y Conversiones',
      mathTitle: 'Convertidor de Unidades',
      weight: 'Peso',
      distance: 'Distancia',
      temp: 'Temperatura',
      moreConversions: 'Más conversiones...'
    },
    fr: {
      heroTitle: 'Chaque calculateur dont vous avez besoin, au même endroit',
      heroSubtitle: 'Des outils de calcul performants, précis et fiables pour tous vos besoins.',
      heroSearchPlaceholder: 'Quel calcul souhaitez-vous effectuer aujourd\'hui ?',
      finBadge: 'Finance & Prêts',
      finTitle: 'Calculateur d\'Hypothèque Avancé',
      loanAmountLabel: 'Montant du Prêt',
      interestLabel: 'Taux Annuel (%)',
      monthlyEstLabel: 'Paiement Mensuel Estimé',
      healthBadge: 'Santé',
      healthTitle: 'Indice IMC / BMI',
      healthStatus: 'Normal',
      bmiBtn: 'Calculer l\'IMC',
      realEstateBadge: 'Immobilier',
      realEstateTitle: 'Rendement Locatif',
      realEstateDesc: 'Calculez rapidement le rendement annuel de votre bien immobilier.',
      realEstateBtn: 'Calculer le Rendement',
      mathBadge: 'Maths & Conversions',
      mathTitle: 'Convertisseur d\'Unités',
      weight: 'Poids',
      distance: 'Distance',
      temp: 'Température',
      moreConversions: 'Plus de conversions...'
    },
    ar: {
      heroTitle: 'كل حاسبة تحتاجها، في مكان واحد',
      heroSubtitle: 'أدوات حسابية احترافية ودقيقة وموثوقة لجميع الأغراض. من المالية إلى الصحة - إجاباتك هنا.',
      heroSearchPlaceholder: 'ما الحساب الذي تريد إجراءه اليوم؟',
      finBadge: 'التمويل والرهن العقاري',
      finTitle: 'حاسبة الرهن العقاري المتقدمة',
      loanAmountLabel: 'مبلغ القرض',
      interestLabel: 'الفائدة السنوية (%)',
      monthlyEstLabel: 'القسط الشهر المتوقع',
      healthBadge: 'الصحة',
      healthTitle: 'مؤشر كتلة الجسم BMI',
      healthStatus: 'طبيعي',
      bmiBtn: 'احسب مؤشر BMI',
      realEstateBadge: 'العقارات',
      realEstateTitle: 'العائد الإيجاري',
      realEstateDesc: 'احسب بسرعة العائد السنوي لملكية الاستثمار الخاصة بك.',
      realEstateBtn: 'احسب العائد',
      mathBadge: 'الرياضيات والتحويلات',
      mathTitle: 'محول الوحدات السريع',
      weight: 'الوزن',
      distance: 'المسافة',
      temp: 'الحرارة',
      moreConversions: 'المزيد من التحويلات...'
    },
    ru: {
      heroTitle: 'Все нужные калькуляторы в одном месте',
      heroSubtitle: 'Профессиональные, точные и надежные инструменты расчета для любых задач — от финансов и ипотеки до здоровья и математики.',
      heroSearchPlaceholder: 'Какой расчет вы хотите выполнить сегодня?',
      finBadge: 'Финансы и ипотека',
      finTitle: 'Продвинутый ипотечный калькулятор',
      loanAmountLabel: 'Сумма кредита',
      interestLabel: 'Годовая ставка (%)',
      monthlyEstLabel: 'Ожидаемый платеж в месяц',
      healthBadge: 'Здоровье',
      healthTitle: 'Индекс массы тела (ИМТ)',
      healthStatus: 'Норма',
      bmiBtn: 'Рассчитать ИМТ',
      realEstateBadge: 'Недвижимость',
      realEstateTitle: 'Доходность аренды',
      realEstateDesc: 'Быстро рассчитайте годовую доходность недвижимости на основе стоимости покупки и арендной платы.',
      realEstateBtn: 'Рассчитать доходность',
      mathBadge: 'Математика и конвертация',
      mathTitle: 'Быстрый конвертер величин',
      weight: 'Вес',
      distance: 'Расстояние',
      temp: 'Температура',
      moreConversions: 'Другие конвертеры...'
    }
  };

  const currText = bentoTexts[lang as keyof typeof bentoTexts] || bentoTexts.en;
  const activeHub = activeCategory !== 'all' ? categoryHubsData[activeCategory] : null;
  const seoTitle = activeHub
    ? (activeHub.title[lang] || activeHub.title.en || t.libraryTitle)
    : t.libraryTitle;
  const seoDesc = activeHub
    ? (activeHub.subtitle[lang] || activeHub.subtitle.en || t.librarySubtitle)
    : t.librarySubtitle;
  const isRootHome = lang === 'en' && !activeHub;
  const seoCanonical = activeHub
    ? localizePath(`/category/${activeCategory}`, lang)
    : localizePath('/all', lang);
  const seoKeywords = activeHub
    ? Array.from(new Set([seoTitle, ...filtered.map((c) => getCalculatorTitle(c, t, lang))].filter(Boolean))).slice(0, 12)
    : ['mortgage calculator', 'compound interest', 'salary calculator', 'vat calculator', 'bmi calculator', 'unit converter', 'financial calculators'];

  const hubUiLabels: Record<string, { workflow: string; insight: string; toolsCount: string }> = {
    en: { workflow: 'Recommended Calculation Workflow:', insight: 'Expert Insight:', toolsCount: 'Tools in this category' },
    he: { workflow: 'זרימת עבודה מומלצת:', insight: 'ציטוט מומחה:', toolsCount: 'כלים בקטגוריה זו' },
    es: { workflow: 'Flujo de trabajo recomendado:', insight: 'Consejo de experto:', toolsCount: 'Herramientas en esta categoría' },
    fr: { workflow: 'Parcours recommandé :', insight: 'Avis d’expert :', toolsCount: 'Outils dans cette catégorie' },
    ar: { workflow: 'مسار العمل الموصى به:', insight: 'رأي الخبراء:', toolsCount: 'أداة في هذا القسم' },
    ru: { workflow: 'Рекомендуемый порядок расчетов:', insight: 'Мнение эксперта:', toolsCount: 'Инструментов в разделе' },
  };
  const currHubUi = hubUiLabels[lang] || hubUiLabels.en;

  return (
    <div className="w-full">
      <SEO
        title={isRootHome ? 'GlobalCalc Pro – Free Financial, Mortgage & Math Suite' : seoTitle}
        description={seoDesc}
        keywords={seoKeywords}
        canonicalUrl={seoCanonical}
        breadcrumbs={activeHub ? [{ name: seoTitle, url: seoCanonical }] : undefined}
      />

      {/* Category Hub View (Unique H1 & Topic Hub Content above the fold for /category/:id routes) */}
      {activeHub ? (
        <div className="mb-8 space-y-6">
          <Breadcrumbs
            items={[
              {
                label: activeHub.title[lang] || activeHub.title.en || activeCategory,
                path: localizePath(`/category/${activeCategory}`, lang)
              }
            ]}
          />

          <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 md:p-10 border border-border-subtle shadow-sm space-y-6">
            <div className="border-b border-border-subtle/80 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-secondary/10 text-secondary border border-secondary/20">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true" translate="no">hub</span>
                  <span>{activeHub.title[lang] || activeHub.title.en}</span>
                </div>
                <span className="text-xs font-bold text-text-muted">
                  {filtered.length} {currHubUi.toolsCount}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display-xl font-extrabold text-primary-container tracking-tight mb-3">
                {activeHub.title[lang] || activeHub.title.en}
              </h1>
              <p className="text-on-surface-variant text-base sm:text-lg leading-relaxed max-w-3xl">
                {activeHub.subtitle[lang] || activeHub.subtitle.en}
              </p>
            </div>

            <div className="text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed space-y-4">
              <p>
                {activeHub.introText[lang] || activeHub.introText.en}
              </p>
            </div>

            {(activeHub.keyBenefits[lang] || activeHub.keyBenefits.en) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(activeHub.keyBenefits[lang] || activeHub.keyBenefits.en).map((benefit: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-low/70 border border-border-subtle text-xs sm:text-sm text-on-surface">
                    <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5" aria-hidden="true" translate="no">check_circle</span>
                    <span className="font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              {(activeHub.recommendedWorkflow?.[lang] || activeHub.recommendedWorkflow?.en) && (
                <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/70 text-xs sm:text-sm text-blue-950 dark:text-blue-200 flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 text-[22px] shrink-0 mt-0.5" aria-hidden="true" translate="no">route</span>
                  <div>
                    <span className="font-bold block mb-1 text-blue-900 dark:text-blue-300">
                      {currHubUi.workflow}
                    </span>
                    <p className="leading-relaxed text-stone-700 dark:text-stone-300">
                      {activeHub.recommendedWorkflow[lang] || activeHub.recommendedWorkflow.en}
                    </p>
                  </div>
                </div>
              )}

              {(activeHub.expertQuote?.[lang] || activeHub.expertQuote?.en) && (
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex items-start gap-3">
                  <span className="material-symbols-outlined text-amber-600 text-[22px] shrink-0 mt-0.5" aria-hidden="true" translate="no">format_quote</span>
                  <div>
                    <span className="font-bold block mb-1 text-amber-900 dark:text-amber-300">
                      {currHubUi.insight}
                    </span>
                    <p className="leading-relaxed text-stone-700 dark:text-stone-300 italic font-serif">
                      {activeHub.expertQuote[lang] || activeHub.expertQuote.en}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        /* Proposal 1: 3D Glassmorphism & Parallax Mesh Hero Section (Main Library /all view) */
        <section 
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="mb-12 sm:mb-16 relative overflow-hidden rounded-3xl bg-surface-container-lowest border border-border-subtle/80 p-6 sm:p-10 lg:p-12 shadow-xl transition-all"
        >
          {/* Interactive Background Mesh Grid */}
          <Squares 
            direction="diagonal"
            speed={0.4}
            borderColor="rgba(0, 107, 91, 0.07)"
            hoverFillColor="rgba(0, 107, 91, 0.15)"
            squareSize={48}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Text & Search Column (7 Cols on LG) */}
            <div className="lg:col-span-7 text-center ltr:lg:text-left rtl:lg:text-right flex flex-col items-center ltr:lg:items-start rtl:lg:items-start">
              <h1 className="font-display-xl text-3xl sm:text-4xl md:text-5xl text-primary-container mb-4 font-extrabold tracking-tight leading-tight pt-2">
                {currText.heroTitle}
              </h1>
              <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed font-normal">
                {currText.heroSubtitle}
              </p>

            {/* Search Hero Box with Enhanced Glass Shell */}
            <div className="w-full max-w-xl mb-6">
              <div className="w-full bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-white/80 dark:border-neutral-700/80 p-2 sm:p-2.5 rounded-2xl shadow-2xl transition-all hover:shadow-teal-500/15">
                <SearchBar isHero placeholder={currText.heroSearchPlaceholder} />
              </div>
              
              {/* Dynamic Interactive Search Suggestion Chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center ltr:lg:justify-start rtl:lg:justify-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-text-muted">
                <span className="font-bold text-secondary text-xs me-1">{isRtl ? 'חיפושים נפוצים:' : 'Popular:'}</span>
                {[
                  {
                    label: isRtl ? 'משכנתא' : 'Mortgage',
                    path: localizePath('/mortgage-calculator', lang),
                    featured: true,
                  },
                  {
                    label: isRtl ? 'ריבית דריבית' : 'Compound Interest',
                    path: localizePath('/compound-interest', lang),
                    featured: true,
                  },
                  {
                    label: isRtl ? 'שכר נטו' : 'Net Salary',
                    path: localizePath('/salary-calculator', lang),
                  },
                  {
                    label: isRtl ? 'מע״מ' : 'VAT Calculator',
                    path: localizePath('/calculators/vat', lang),
                  },
                  {
                    label: isRtl ? 'BMI ומשקל' : 'BMI Calculator',
                    path: localizePath('/bmi-calculator', lang),
                  },
                  {
                    label: isRtl ? 'המרת יחידות' : 'Unit Converter',
                    path: localizePath('/unit-converter', lang),
                  },
                ].map((chip) => (
                  <Link
                    key={chip.path}
                    to={chip.path}
                    className={`inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg border text-xs transition-all duration-200 active:scale-95 ${
                      chip.featured
                        ? 'bg-teal-500/15 border-teal-500/40 text-teal-700 dark:text-teal-300 hover:bg-teal-500/25 hover:border-teal-500/60 shadow-xs'
                        : 'bg-surface-container-low border-border-subtle/70 text-on-surface-variant hover:text-primary hover:border-primary/40 hover:bg-primary/5'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span className="material-symbols-outlined text-[12px] opacity-70" aria-hidden="true" translate="no">north_west</span>
                  </Link>
                ))}
              </div>

            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center ltr:lg:justify-start rtl:lg:justify-start gap-4 sm:gap-6 text-xs text-on-surface-variant font-medium">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-emerald-500 text-sm" aria-hidden="true" translate="no">verified</span>
                {isRtl ? `${calculators.length}+ מחשבונים וכלים מקצועיים` : `${calculators.length}+ Professional Calculators & Tools`}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-teal-500 text-sm" aria-hidden="true" translate="no">bolt</span>
                {isRtl ? 'חישוב בריאל-טיים' : 'Real-time Calculations'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-blue-500 text-sm" aria-hidden="true" translate="no">lock</span>
                {isRtl ? 'ללא שמירת נתונים אישיים' : '100% Private & Anonymous'}
              </span>
            </div>
          </div>

          {/* 3D Glassmorphism Showcase Card Column (5 Cols on LG) */}
          <div className="lg:col-span-5 relative flex justify-center items-center mt-6 lg:mt-0">
            {/* Outer Glowing Atmosphere */}
            <div className="absolute -inset-2 bg-gradient-to-r from-teal-500/20 via-emerald-500/20 to-primary/20 rounded-3xl blur-xl opacity-75 animate-pulse pointer-events-none" />

            {/* Main 3D Glass Card Container */}
            <motion.div 
              style={{ x: card1X, y: card1Y }}
              className="relative w-full max-w-md bg-white/80 dark:bg-neutral-900/80 backdrop-blur-2xl border border-white dark:border-neutral-700 rounded-2xl p-3 shadow-2xl overflow-visible group"
            >
              {/* High-Res 3D Glassmorphism Generated Image */}
              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-border-subtle/50 shadow-inner">
                <img 
                  src="/images/hero-proposal-1.jpg" 
                  alt="GlobalCalc Pro Smart Calculators" 
                  className="w-full h-full object-cover rounded-xl transition-transform duration-700 group-hover:scale-105" 
                />
                
                {/* Glossy Glass Reflection Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-white/20 pointer-events-none" />
              </div>

              {/* Floating 3D Parallax Badge 1 - Live Counter */}
              <motion.div 
                style={{ x: card2X, y: card2Y }}
                className="absolute -bottom-4 ltr:-left-4 rtl:-right-4 z-30 flex items-center gap-3 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border border-white dark:border-neutral-700 p-3 px-4 rounded-xl shadow-2xl pointer-events-none"
              >
                <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400 font-bold text-lg shadow-inner">
                  {currencyConfig.symbol}
                </div>
                <div>
                  <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">{isRtl ? 'חישובים שבוצעו' : 'Total Calculated'}</div>
                  <div className="text-sm font-extrabold text-primary-container font-mono-num flex items-center gap-1.5">
                    <CountUp from={1000000} to={2540890} separator="," duration={2} />
                    <span className="text-[10px] text-emerald-600 bg-emerald-500/15 px-1.5 py-0.5 rounded font-bold">+24%</span>
                  </div>
                </div>
              </motion.div>

              {/* Floating 3D Parallax Badge 2 - Precision */}
              <motion.div 
                style={{ x: card3X, y: card3Y }}
                className="absolute -top-4 ltr:-right-4 rtl:-left-4 z-30 flex items-center gap-2 bg-emerald-600 text-white backdrop-blur-xl p-2.5 px-3.5 rounded-xl shadow-2xl text-xs font-extrabold pointer-events-none border border-emerald-400/40"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true" translate="no">verified</span>
                <span>{isRtl ? '100% דיוק מתמטי' : '100% Precision'}</span>
              </motion.div>
            </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Language-Focused Tier 1 Topical Authority Clusters (Crawlable internal links, separate Finance vs Pro/Dev clusters) */}
      {activeCategory === "all" && !activeHub && (() => {
        const clusters = getTier1ClustersForLang(lang);
        const clusterUiCopy: Record<string, {
          ariaLabel: string;
          embedsNote: string;
          widgetsLink: string;
          labels: Record<FocusClusterKey, { title: string; subtitle: string; badge: string }>;
        }> = {
          he: {
            ariaLabel: 'אשכולות ליבה מובילים',
            embedsNote: 'הטמעות חינמיות בצד הלקוח',
            widgetsLink: 'ספריית הווידג׳טים',
            labels: {
              mortgageRealEstate: {
                title: 'משכנתאות ונדל"ן בישראל',
                subtitle: 'חישובי החזר, מס רכישה/שבח, מחזור וקנייה מול שכירות',
                badge: 'מוקד מרכזי · 2026',
              },
              salaryEquityTax: {
                title: 'שכר, מסים, פיצויים ואופציות',
                subtitle: 'נטו משכר, עלות מעסיק, פיצויי פיטורים, RSU ורווחי הון',
                badge: 'מותאם לישראל',
              },
              businessVatCar: {
                title: 'עסקים, מע"מ ועלות רכב',
                subtitle: 'מע"מ עולמי ואירופי, הכנסת עצמאי ו-TCO לרכב',
                badge: 'עסקים וצרכנות',
              },
              financeVat: {
                title: 'פיננסים, השקעות ומע"מ אירופי',
                subtitle: 'שיעורי מע"מ ב-27 מדינות האיחוד, NPV/IRR/XIRR ותשואה',
                badge: 'אשכול פיננסים',
              },
              proDevTools: {
                title: 'כלי פיתוח ודיזיין מתקדמים',
                subtitle: 'ניגודיות OKLCH/WCAG/APCA, SQLite WASM ושלטי QR',
                badge: 'אשכול כלים',
              },
            },
          },
          en: {
            ariaLabel: 'Core Topical Clusters',
            embedsNote: 'Free client-side embeds',
            widgetsLink: 'Widgets Hub',
            labels: {
              mortgageRealEstate: {
                title: 'Mortgages & Real Estate',
                subtitle: 'Repayment, affordability, rent vs buy, refinance & tax',
                badge: 'Core · 2026',
              },
              salaryEquityTax: {
                title: 'Salary, Tax & Equity',
                subtitle: 'Net pay, employer cost, severance, RSU & capital gains',
                badge: 'Tax Suite',
              },
              businessVatCar: {
                title: 'Business, VAT & Vehicles',
                subtitle: 'Global & EU VAT, freelance net income & car TCO',
                badge: 'Business',
              },
              financeVat: {
                title: 'Finance, Investments & EU VAT',
                subtitle: 'EU-27 VAT rates, NPV/IRR/XIRR metrics, compounding & ROI',
                badge: 'Finance Cluster',
              },
              proDevTools: {
                title: 'Pro & Developer Utilities',
                subtitle: 'OKLCH/WCAG/APCA color lab, SQLite WASM, QR posters & scientific tools',
                badge: 'Tools Cluster',
              },
            },
          },
          es: {
            ariaLabel: 'Grupos Temáticos Principales',
            embedsNote: 'Widgets gratuitos en el navegador',
            widgetsLink: 'Centro de Widgets',
            labels: {
              mortgageRealEstate: {
                title: 'Hipotecas e Inmobiliaria',
                subtitle: 'Cuotas, alquiler vs compra, refinanciación e impuestos',
                badge: 'Clave · 2026',
              },
              salaryEquityTax: {
                title: 'Salario, Impuestos y Equidad',
                subtitle: 'Sueldo neto, indemnización, RSU y plusvalías',
                badge: 'Fiscal',
              },
              businessVatCar: {
                title: 'Negocios, IVA y Vehículos',
                subtitle: 'IVA europeo, ingresos autónomos y coste TCO',
                badge: 'Negocios',
              },
              financeVat: {
                title: 'Finanzas, Inversiones e IVA UE',
                subtitle: 'Tipos de IVA UE-27, VAN/TIR/XIRR, interés compuesto y ROI',
                badge: 'Finanzas',
              },
              proDevTools: {
                title: 'Herramientas Pro y Desarrollo',
                subtitle: 'Laboratorio OKLCH/WCAG/APCA, SQLite WASM y carteles QR',
                badge: 'Herramientas',
              },
            },
          },
          fr: {
            ariaLabel: 'Pôles Thématiques Principaux',
            embedsNote: 'Widgets gratuits côté client',
            widgetsLink: 'Centre des Widgets',
            labels: {
              mortgageRealEstate: {
                title: 'Hypothèques et Immobilier',
                subtitle: 'Mensualités, louer vs acheter, refinancement et fiscalité',
                badge: 'Clé · 2026',
              },
              salaryEquityTax: {
                title: 'Salaire, Fiscalité et Équité',
                subtitle: 'Salaire net, indemnités, RSU et plus-values',
                badge: 'Fiscalité',
              },
              businessVatCar: {
                title: 'Entreprise, TVA et Véhicules',
                subtitle: 'TVA européenne, indépendant et coût TCO',
                badge: 'Business',
              },
              financeVat: {
                title: 'Finance, Investissement et TVA UE',
                subtitle: 'Taux TVA UE-27, VAN/TRI/XIRR, intérêts composés et ROI',
                badge: 'Pôle Finance',
              },
              proDevTools: {
                title: 'Outils Pro et Développeurs',
                subtitle: 'Contraste OKLCH/WCAG/APCA, SQLite WASM et affiches QR',
                badge: 'Pôle Outils',
              },
            },
          },
          ar: {
            ariaLabel: 'المجموعات الموضوعية الأساسية',
            embedsNote: 'أدوات تضمين مجانية في المتصفح',
            widgetsLink: 'مركز الأدوات القابلة للتضمين',
            labels: {
              mortgageRealEstate: {
                title: 'الرهن العقاري والعقارات',
                subtitle: 'الأقساط، الإيجار مقابل الشراء، إعادة التمويل والضرائب',
                badge: 'أساسي · 2026',
              },
              salaryEquityTax: {
                title: 'الرواتب والضرائب والأسهم',
                subtitle: 'صافي الراتب، مكافأة نهاية الخدمة وأرباح رأس المال',
                badge: 'الضرائب',
              },
              businessVatCar: {
                title: 'الأعمال والضريبة والسيارات',
                subtitle: 'ضريبة القيمة المضافة الأوروبية ودخل العمل الحر وتكلفة السيارة',
                badge: 'أعمال',
              },
              financeVat: {
                title: 'المالية والاستثمار وضريبة القيمة المضافة',
                subtitle: 'نسب ضريبة EU-27، صافي القيمة الحالية ومعدل العائد الداخلي',
                badge: 'قسم المالية',
              },
              proDevTools: {
                title: 'أدوات المطورين والمحترفين',
                subtitle: 'مختبر ألوان OKLCH/WCAG/APCA وSQLite WASM وملصقات QR',
                badge: 'قسم الأدوات',
              },
            },
          },
          ru: {
            ariaLabel: 'Основные тематические разделы',
            embedsNote: 'Бесплатные виджеты на стороне клиента',
            widgetsLink: 'Каталог виджетов',
            labels: {
              mortgageRealEstate: {
                title: 'Ипотека и недвижимость',
                subtitle: 'Платежи, аренда или покупка, рефинансирование и налоги',
                badge: 'Фокус · 2026',
              },
              salaryEquityTax: {
                title: 'Зарплата, налоги и опционы',
                subtitle: 'Чистая зарплата, выходные пособия, RSU и прирост капитала',
                badge: 'Налоги',
              },
              businessVatCar: {
                title: 'Бизнес, НДС и авто',
                subtitle: 'НДС в ЕС, доход фрилансера и стоимость владения авто',
                badge: 'Бизнес',
              },
              financeVat: {
                title: 'Финансы, инвестиции и НДС ЕС',
                subtitle: 'Ставки НДС 27 стран ЕС, NPV/IRR/XIRR, сложный процент и ROI',
                badge: 'Финансы',
              },
              proDevTools: {
                title: 'Инструменты для разработчиков',
                subtitle: 'Лаборатория цветов OKLCH/WCAG/APCA, SQLite WASM и QR-постеры',
                badge: 'Инструменты',
              },
            },
          },
        };
        const currClusterUi = clusterUiCopy[lang] || clusterUiCopy.en;

        return (
          <section
            aria-label={currClusterUi.ariaLabel}
            data-section="tier1-clusters"
            className="mb-10 sm:mb-12"
          >
            <div className={`grid grid-cols-1 ${clusters.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4`}>
              {clusters.map((cluster) => {
                const meta = currClusterUi.labels[cluster.key];
                const clusterCalcs = cluster.ids
                  .map((id) => calculators.find((c) => c.id === id))
                  .filter((c): c is NonNullable<typeof c> => Boolean(c));

                return (
                  <div
                    key={cluster.key}
                    className="rounded-2xl bg-surface-container-lowest border border-border-subtle p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h2 className="text-base sm:text-lg font-extrabold text-primary-container tracking-tight">
                          {meta.title}
                        </h2>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-secondary/10 text-secondary border border-secondary/20 shrink-0">
                          {meta.badge}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed mb-3.5">
                        {meta.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {clusterCalcs.map((calcObj) => (
                          <Link
                            key={calcObj.id}
                            to={localizePath(calcObj.path, lang)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface-container-low hover:bg-secondary/10 text-on-surface hover:text-secondary border border-border-subtle/80 hover:border-secondary/40 transition-colors"
                          >
                            <span>{getCalculatorTitle(calcObj, t, lang)}</span>
                            {isRtl ? <ArrowLeft className="w-3 h-3 opacity-60" /> : <ArrowRight className="w-3 h-3 opacity-60" />}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {cluster.key === 'proDevTools' && (
                      <div className="pt-3 border-t border-border-subtle/70 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-text-muted">{currClusterUi.embedsNote}</span>
                        <Link
                          to={localizePath('/widgets', lang)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-secondary hover:underline"
                        >
                          <span>{currClusterUi.widgetsLink}</span>
                          {isRtl ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Layer 0: Visual Print, QR & Everyday Micro-Niche Spotlight */}
      {activeCategory === "all" && !activeHub && (() => {
        const spotlightCopy: Record<string, { eyebrow: string; heading: string; subheading: string; guidesHeading: string }> = {
          en: {
            eyebrow: "Instant Visual & Utility Tools · 100% Client-Side",
            heading: "Print, QR & Everyday Micro-Tools",
            subheading: "Zero-AI, instant browser utilities built to save money, eliminate guesswork, and export shareable links or print-ready posters.",
            guidesHeading: "Popular Quick-Reference Comparisons & Charts",
          },
          he: {
            eyebrow: "כלים ויזואליים להדפסה ושיתוף · 100% בדפדפן",
            heading: "שלטי QR, תוויות A4 וכלים יומיומיים מדויקים",
            subheading: "כלי חישוב וייצוא מהירים ללא הרשמה וללא AI — להדפסה ביתית, רכב, מטבח ותשתיות, עם קישורים לשיתוף מיידי.",
            guidesHeading: "טבלאות והשוואות מוכנות (ללא חיפוש)",
          },
          es: {
            eyebrow: "Herramientas Visuales y Cotidianas · 100% Local",
            heading: "Carteles QR, Impresión y Micro-Herramientas",
            subheading: "Utilidades instantáneas sin IA ni registro: códigos QR imprimibles, comparador de neumáticos, freidora de aire y cálculo BTU.",
            guidesHeading: "Tablas y Comparativas Rápidas",
          },
          fr: {
            eyebrow: "Outils Visuels & Quotidiens · 100% Client-Side",
            heading: "Affiches QR, Impression & Micro-Outils",
            subheading: "Utilitaires instantanés sans IA ni inscription : codes QR prêts à imprimer, comparateur de pneus, Air Fryer et climatisation BTU.",
            guidesHeading: "Tableaux et Comparatifs Rapides",
          },
          ar: {
            eyebrow: "أدوات بصرية وطباعة فورية · 100% محلياً",
            heading: "استوديو ملصقات QR وأدوات الحياة اليومية",
            subheading: "أدوات فورية بدون ذكاء اصطناعي أو تسجيل: رموز QR للطباعة، مقارنة الإطارات، القلاية الهوائية، وحساب تكييف BTU.",
            guidesHeading: "جداول ومقارنات مرجعية جاهزة",
          },
          ru: {
            eyebrow: "Визуальные инструменты и микро-сервисы · 100% в браузере",
            heading: "QR-постеры, печать и точные бытовые расчеты",
            subheading: "Мгновенные утилиты без ИИ и регистрации: QR-плакаты, шинный калькулятор, аэрогриль и подбор кондиционера BTU.",
            guidesHeading: "Готовые справочные таблицы и сравнения",
          },
        };
        const sc = spotlightCopy[lang] || spotlightCopy.en;
        const spotlightTools = [
          { id: "qr-poster-studio", icon: <QrCode className="w-5 h-5" />, badge: "A4 / SVG / PNG" },
          { id: "tire-size-comparator", icon: <Car className="w-5 h-5" />, badge: "±3% Fitment" },
          { id: "air-fryer-converter", icon: <Flame className="w-5 h-5" />, badge: "Oven ↔ AF" },
          { id: "ac-btu-estimator", icon: <Snowflake className="w-5 h-5" />, badge: "BTU / kW / Tons" },
          { id: "print-label-layout", icon: <Printer className="w-5 h-5" />, badge: "A4 / PDF" },
          { id: "material-cutting-optimizer", icon: <Box className="w-5 h-5" />, badge: "2D Cut" },
        ];
        const featuredGuides = (programmaticNichePages as Array<{
          slug: string;
          title: Record<string, string>;
          directAnswer: Record<string, string>;
        }>).filter((_, idx) => idx % 4 === 0 || idx === 1).slice(0, 6);

        return (
          <section
            aria-labelledby="micro-tools-spotlight-heading"
            className="mb-12 sm:mb-16 rounded-3xl bg-gradient-to-br from-surface-container-lowest via-surface-container-lowest to-secondary/5 border border-secondary/25 p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <div className="mb-6 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-1.5">{sc.eyebrow}</p>
              <h2 id="micro-tools-spotlight-heading" className="font-display-xl text-2xl sm:text-3xl font-extrabold text-primary-container tracking-tight mb-2">
                {sc.heading}
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">{sc.subheading}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {spotlightTools.map((item) => {
                const calcObj = calculators.find((c) => c.id === item.id);
                if (!calcObj) return null;
                return (
                  <Link
                    key={calcObj.id}
                    to={localizePath(calcObj.path, lang)}
                    className="group rounded-2xl bg-surface border border-border-subtle hover:border-secondary p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary border border-secondary/20 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-surface-container-low text-text-muted border border-border-subtle/60">
                        {item.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-on-surface group-hover:text-secondary transition-colors mb-1">
                        {getCalculatorTitle(calcObj, t, lang)}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                        {getCalculatorDescription(calcObj, t, lang)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-5 border-t border-border-subtle/70">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-text-muted mb-3">
                <BookOpen className="w-4 h-4 text-secondary" />
                <span>{sc.guidesHeading}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {featuredGuides.map((g) => (
                  <Link
                    key={g.slug}
                    to={localizePath(`/guides/${g.slug}`, lang)}
                    className="group px-3.5 py-2.5 rounded-xl bg-surface-container-low/70 hover:bg-surface border border-border-subtle/70 hover:border-secondary/50 transition-all flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-bold text-on-surface group-hover:text-secondary truncate">
                      {g.title[lang] || g.title.en}
                    </span>
                    <span className="shrink-0 text-text-muted group-hover:text-secondary">
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Layer 0.5: Data & Cyber Labs (sql.js SQLite + 39-Op Recipe Pipeline) */}
      {activeCategory === "all" && !activeHub && (() => {
        const labCopy: Record<string, { eyebrow: string; heading: string; subheading: string; guidesHeading: string }> = {
          en: {
            eyebrow: "SQLite WebAssembly & 39-Op Recipe Pipeline · 100% Local",
            heading: "Data, SQL & Cyber Encoding Labs",
            subheading: "Query CSV, Excel, JSON, and SQLite databases directly in browser RAM, decode JWTs, inspect SHA-256/HMAC hashes, and chain 39 reversible transforms with zero uploads.",
            guidesHeading: "SQL, JWT, Base64 & Hash Cheat Sheets",
          },
          he: {
            eyebrow: "מנוע SQLite WebAssembly וצינור 39 המרות · 100% מקומי",
            heading: "מעבדות SQLite, SQL, JWT וקידוד מידע",
            subheading: "הריצו שאילתות SQL על קבצי CSV, אקסל, JSON ו-SQLite בזיכרון הדפדפן, פענחו טוקני JWT, חשבו SHA-256/HMAC ובנו שרשרת המרות מ-39 פעולות ללא העלאה לשרת.",
            guidesHeading: "מדריכים ושליפים: SQL, JWT, Base64 ו-Hash",
          },
          es: {
            eyebrow: "SQLite WebAssembly y 39 Operaciones · 100% Local",
            heading: "Laboratorios de Datos, SQL y Codificación",
            subheading: "Consulta archivos CSV, Excel, JSON y SQLite localmente, decodifica JWTs, calcula SHA-256/HMAC y encadena 39 transformaciones sin subir archivos.",
            guidesHeading: "Guías Rápidas de SQL, JWT, Base64 y Hash",
          },
          fr: {
            eyebrow: "SQLite WebAssembly & 39 Opérations · 100% Local",
            heading: "Laboratoires Données, SQL & Encodage",
            subheading: "Interrogez CSV, Excel, JSON et SQLite en mémoire locale, décodez des JWT, calculez SHA-256/HMAC et enchaînez 39 transformations sans serveur.",
            guidesHeading: "Aide-Mémoires SQL, JWT, Base64 & Hash",
          },
          ar: {
            eyebrow: "SQLite WebAssembly و39 عملية تحويل · 100% محلياً",
            heading: "مختبرات البيانات وSQL وJWT والترميز",
            subheading: "استعلم عن ملفات CSV وExcel وJSON وSQLite في ذاكرة المتصفح، فك رموز JWT، احسب SHA-256 وHMAC واربط 39 تحويلاً بدون رفع الملفات.",
            guidesHeading: "مراجع سريعة: SQL وJWT وBase64 وHash",
          },
          ru: {
            eyebrow: "SQLite WebAssembly и 39 операций · 100% локально",
            heading: "Лаборатории данных, SQL и кодирования",
            subheading: "Анализируйте CSV, Excel, JSON и SQLite в памяти браузера, декодируйте JWT, считайте SHA-256/HMAC и комбинируйте 39 операций без отправки файлов.",
            guidesHeading: "Шпаргалки по SQL, JWT, Base64 и Hash",
          },
        };
        const lc = labCopy[lang] || labCopy.en;
        const labTools = [
          { id: "sqlite-csv-explorer", icon: <Database className="w-5 h-5" />, badge: "sql.js WASM" },
          { id: "data-recipe-studio", icon: <Terminal className="w-5 h-5" />, badge: "39 Ops" },
          { id: "jwt-decoder", icon: <KeyRound className="w-5 h-5" />, badge: "RFC 7519" },
          { id: "hash-encoding-lab", icon: <ShieldCheck className="w-5 h-5" />, badge: "SHA / HMAC" },
        ];
        const featuredLabSlugs = [
          "base64-vs-base64url-guide",
          "sha256-vs-sha512-vs-md5-crc32",
          "jwt-claims-iat-nbf-exp-reference",
          "sqlite-group-by-having-cheat-sheet",
          "sqlite-join-types-explained",
          "utf8-bom-excel-csv-guide",
        ];
        const featuredLabGuides = (programmaticNichePages as Array<{
          slug: string;
          title: Record<string, string>;
        }>).filter((g) => featuredLabSlugs.includes(g.slug));

        return (
          <section
            aria-labelledby="data-cyber-labs-heading"
            className="mb-12 sm:mb-16 rounded-3xl bg-surface-container-lowest border border-border-subtle p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <div className="mb-6 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-1.5">{lc.eyebrow}</p>
              <h2 id="data-cyber-labs-heading" className="font-display-xl text-2xl sm:text-3xl font-extrabold text-primary-container tracking-tight mb-2">
                {lc.heading}
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">{lc.subheading}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {labTools.map((item) => {
                const calcObj = calculators.find((c) => c.id === item.id);
                if (!calcObj) return null;
                return (
                  <Link
                    key={calcObj.id}
                    to={localizePath(calcObj.path, lang)}
                    className="group rounded-2xl bg-surface border border-border-subtle hover:border-secondary p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-container/10 text-primary-container border border-primary-container/20 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-surface-container-low text-text-muted border border-border-subtle/60">
                        {item.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-on-surface group-hover:text-secondary transition-colors mb-1">
                        {getCalculatorTitle(calcObj, t, lang)}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                        {getCalculatorDescription(calcObj, t, lang)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-5 border-t border-border-subtle/70">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-text-muted mb-3">
                <BookOpen className="w-4 h-4 text-secondary" />
                <span>{lc.guidesHeading}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {featuredLabGuides.map((g) => (
                  <Link
                    key={g.slug}
                    to={localizePath(`/guides/${g.slug}`, lang)}
                    className="group px-3.5 py-2.5 rounded-xl bg-surface-container-low/70 hover:bg-surface border border-border-subtle/70 hover:border-secondary/50 transition-all flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-bold text-on-surface group-hover:text-secondary truncate">
                      {g.title[lang] || g.title.en}
                    </span>
                    <span className="shrink-0 text-text-muted group-hover:text-secondary">
                      {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Layer 1: Featured Algorithmic Suite (5 Engine Families, 13 Client-Side Tools) */}
      {activeCategory === "all" && (() => {
        const suiteCopy = FEATURED_SUITE_COPY[lang] || FEATURED_SUITE_COPY.en;
        const visibleFamilies =
          activeFamilyFilter === "all"
            ? ALGORITHMIC_FAMILIES
            : ALGORITHMIC_FAMILIES.filter((f) => f.id === activeFamilyFilter);

        const renderFamilyIcon = (name: string) => {
          const cls = "w-5 h-5";
          switch (name) {
            case "box":
              return <Box className={cls} />;
            case "file-search":
              return <FileSearch className={cls} />;
            case "route":
              return <RouteIcon className={cls} />;
            case "audio-waveform":
              return <AudioWaveform className={cls} />;
            case "calendar-check":
            default:
              return <CalendarCheck2 className={cls} />;
          }
        };

        return (
          <section
            aria-labelledby="featured-algorithmic-suite-heading"
            className="mb-12 sm:mb-16 rounded-3xl bg-surface-container-lowest border border-border-subtle/80 p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-border-subtle/70">
              <div className="space-y-2 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                  {suiteCopy.eyebrow}
                </p>
                <h2
                  id="featured-algorithmic-suite-heading"
                  className="font-display-xl text-2xl sm:text-3xl font-extrabold text-primary-container tracking-tight"
                >
                  {suiteCopy.heading}
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                  {suiteCopy.subheading}
                </p>
                <p className="text-xs font-medium text-text-muted pt-1">
                  {suiteCopy.specsLine}
                </p>
              </div>

              {/* Interactive Family Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveFamilyFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    activeFamilyFilter === "all"
                      ? "bg-secondary text-on-secondary border-secondary"
                      : "bg-surface border-border-subtle text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {suiteCopy.allFamiliesLabel}
                </button>
                {ALGORITHMIC_FAMILIES.map((fam) => (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={() => setActiveFamilyFilter(fam.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      activeFamilyFilter === fam.id
                        ? "bg-secondary text-on-secondary border-secondary"
                        : "bg-surface border-border-subtle text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {fam.title[lang] || fam.title.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6">
              {visibleFamilies.map((fam) => (
                <article
                  key={fam.id}
                  className={`rounded-2xl bg-surface border border-border-subtle/80 ${fam.borderHoverClass} p-5 flex flex-col justify-between transition-all`}
                >
                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${fam.accentClass} ${fam.badgeTextClass}`}
                      >
                        {renderFamilyIcon(fam.iconName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-headline-md text-base sm:text-lg font-extrabold text-primary-container leading-snug">
                          {fam.title[lang] || fam.title.en}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                          {fam.subtitle[lang] || fam.subtitle.en}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 pt-3 border-t border-border-subtle/60">
                    {fam.tools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={localizePath(tool.path, lang)}
                        className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low border border-border-subtle/60 hover:border-secondary/50 transition-all"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-on-surface group-hover:text-secondary transition-colors truncate">
                            {tool.title[lang] || tool.title.en}
                          </div>
                          <div className="text-[11px] font-medium text-text-muted tabular-nums">
                            {tool.metricBadge[lang] || tool.metricBadge.en}
                          </div>
                        </div>
                        <span className="shrink-0 text-text-muted group-hover:text-secondary transition-colors" aria-label={suiteCopy.openTool}>
                          {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                        </span>
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Layer 2: Interactive Bento Grid Showcase */}
      {activeCategory === "all" && (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-bento-gap mb-12 sm:mb-16">
          {/* Finance & Mortgages (Large Card - 8 Cols) */}
          <div 
            onClick={() => navigate(localizePath('/mortgage-calculator', lang))}
            className="md:col-span-8 group cursor-pointer"
          >
            <SpotlightCard
              className="p-6 sm:p-8 ambient-shadow flex flex-col h-full hover:border-secondary transition-all"
              spotlightColor="rgba(0, 107, 91, 0.12)"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-secondary opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 text-secondary mb-1">
                    <span className="material-symbols-outlined filled text-xl" aria-hidden="true" translate="no">account_balance</span>
                    <span className="font-label-bold text-label-bold">{currText.finBadge}</span>
                  </div>
                  <h2 className="font-headline-md text-xl sm:text-headline-md text-primary-container group-hover:text-secondary transition-colors">
                    {currText.finTitle}
                  </h2>
                </div>
                <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 transition-all text-2xl" aria-hidden="true" translate="no">
                  {isRtl ? 'arrow_back' : 'arrow_forward'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow items-center">
                {/* Controls */}
                <form onSubmit={(e) => e.preventDefault()} className="space-y-4" onClick={(e) => e.stopPropagation()}>
                  <div>
                    <label htmlFor="quick-mortgage-amount" className="font-label-sm text-label-sm text-on-surface-variant block mb-1">
                      {currText.loanAmountLabel}
                    </label>
                    <div className="input-focus-ring flex items-center border border-border-subtle rounded-lg bg-surface py-2 px-3">
                      <span className="text-text-muted font-bold ml-1.5 ltr:mr-1.5 ltr:ml-0">{currencyConfig.symbol}</span>
                      <input
                        id="quick-mortgage-amount"
                        aria-label={currText.loanAmountLabel}
                        type="number"
                        value={mortgageAmount}
                        onChange={(e) => setMortgageAmount(Number(e.target.value) || 0)}
                        className="bg-transparent border-none p-0 w-full font-mono-num text-mono-num text-primary-container focus:ring-0 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="quick-mortgage-rate" className="font-label-sm text-label-sm text-on-surface-variant">
                        {currText.interestLabel}
                      </label>
                      <span className="font-mono-num text-sm text-primary-container font-bold">{mortgageRate}%</span>
                    </div>
                    <input
                      id="quick-mortgage-rate"
                      aria-label={currText.interestLabel}
                      type="range"
                      min="1"
                      max="10"
                      step="0.1"
                      value={mortgageRate}
                      onChange={(e) => setMortgageRate(Number(e.target.value))}
                      className="w-full accent-secondary cursor-pointer h-2 bg-surface-variant rounded-lg"
                    />
                  </div>
                </form>

                {/* Result Preview */}
                <div className="bg-primary-container rounded-xl p-5 flex flex-col justify-center items-center text-center shadow-inner relative overflow-hidden">
                  <img src="/images/cat-finance.webp" alt="Finance" className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-overlay pointer-events-none" />
                  <div className="relative z-10">
                    <span className="font-label-sm text-label-sm text-primary-fixed-dim mb-1">
                      {currText.monthlyEstLabel}
                    </span>
                    <div className="font-display-xl text-3xl sm:text-display-xl text-secondary-fixed font-extrabold tracking-tight">
                      <CountUp to={estimatedMonthly} prefix={currencyConfig.symbol} duration={0.6} />
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Health & BMI (Small Card - 4 Cols) */}
          <div 
            onClick={() => navigate(localizePath('/bmi-calculator', lang))}
            className="md:col-span-4 group cursor-pointer"
          >
            <SpotlightCard
              className="p-6 sm:p-8 ambient-shadow flex flex-col h-full hover:border-secondary transition-all"
              spotlightColor="rgba(0, 107, 91, 0.12)"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 text-secondary mb-1">
                    <span className="material-symbols-outlined filled text-xl" aria-hidden="true" translate="no">favorite</span>
                    <span className="font-label-bold text-label-bold">{currText.healthBadge}</span>
                  </div>
                  <h2 className="font-headline-md text-xl text-primary-container group-hover:text-secondary transition-colors">
                    {currText.healthTitle}
                  </h2>
                </div>
                <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary transition-colors" aria-hidden="true" translate="no">
                  {isRtl ? 'arrow_back' : 'arrow_forward'}
                </span>
              </div>

              <div className="flex-grow flex flex-col items-center justify-center py-2 relative">
                <img src="/images/cat-health.webp" alt="Health" className="absolute inset-0 w-full h-full object-cover opacity-[0.03] pointer-events-none rounded-xl" />
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-surface-variant flex items-center justify-center relative shadow-xs bg-surface/50 backdrop-blur-sm">
                  <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      className="opacity-90 transition-all duration-500"
                      cx="50"
                      cy="50"
                      fill="none"
                      r="45"
                      stroke="#006b5b"
                      strokeDasharray="180 288"
                      strokeWidth="8"
                      strokeLinecap="round"
                    ></circle>
                  </svg>
                  <div className="text-center z-10">
                    <div className="font-display-xl text-2xl sm:text-display-xl text-primary-container font-extrabold leading-none">
                      23.5
                    </div>
                    <div className="font-label-bold text-xs sm:text-label-sm text-secondary mt-1 font-bold">
                      {currText.healthStatus}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-3">
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(localizePath('/bmi-calculator', lang));
                  }}
                  className="w-full bg-surface text-primary-container border border-primary-container font-label-bold text-label-bold py-2.5 rounded-xl hover:bg-primary-container hover:text-on-primary transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>{currText.bmiBtn}</span>
                  <span className="material-symbols-outlined text-base" aria-hidden="true" translate="no">calculate</span>
                </button>
              </div>
            </SpotlightCard>
          </div>

          {/* Real Estate (Medium Card - 6 Cols) */}
          <div 
            onClick={() => navigate(localizePath('/calculators/cap-rate', lang))}
            className="md:col-span-6 group cursor-pointer"
          >
            <SpotlightCard
              className="p-6 sm:p-8 ambient-shadow flex flex-col h-full hover:border-secondary transition-all relative overflow-hidden"
              spotlightColor="rgba(0, 107, 91, 0.12)"
            >
              <img src="/images/cat-real-estate.webp" alt="Real Estate" className="absolute top-0 rtl:left-0 ltr:right-0 w-48 h-48 object-cover opacity-[0.04] pointer-events-none mix-blend-multiply rounded-bl-3xl rtl:rounded-br-3xl rtl:rounded-bl-none z-0" />
              
              <div className="flex justify-between items-start mb-3 relative z-10">
                <div>
                  <div className="flex items-center gap-2 text-secondary mb-1">
                    <span className="material-symbols-outlined filled text-xl" aria-hidden="true" translate="no">real_estate_agent</span>
                    <span className="font-label-bold text-label-bold">{currText.realEstateBadge}</span>
                  </div>
                  <h2 className="font-headline-md text-xl text-primary-container group-hover:text-secondary transition-colors">
                    {currText.realEstateTitle}
                  </h2>
                </div>
                <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary transition-colors" aria-hidden="true" translate="no">
                  {isRtl ? 'arrow_back' : 'arrow_forward'}
                </span>
              </div>
              
              <p className="font-body-md text-sm text-on-surface-variant mb-6 leading-relaxed relative z-10">
                {currText.realEstateDesc}
              </p>

              <div className="mt-auto relative z-10">
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(localizePath('/calculators/cap-rate', lang));
                  }}
                  className="w-full bg-surface text-primary-container border border-primary-container font-label-bold text-label-bold py-3 rounded-xl hover:bg-primary-container hover:text-on-primary transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>{currText.realEstateBtn}</span>
                  <span className="material-symbols-outlined text-base" aria-hidden="true" translate="no">calculate</span>
                </button>
              </div>
            </SpotlightCard>
          </div>

          {/* Math & Conversions (Medium Card - 6 Cols) */}
          <div 
            onClick={() => navigate(localizePath('/unit-converter', lang))}
            className="md:col-span-6 group cursor-pointer"
          >
            <SpotlightCard
              className="p-6 sm:p-8 ambient-shadow flex flex-col h-full hover:border-secondary transition-all"
              spotlightColor="rgba(0, 107, 91, 0.12)"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 text-secondary mb-1">
                    <span className="material-symbols-outlined filled text-xl" aria-hidden="true" translate="no">functions</span>
                    <span className="font-label-bold text-label-bold">{currText.mathBadge}</span>
                  </div>
                  <h2 className="font-headline-md text-xl text-primary-container group-hover:text-secondary transition-colors">
                    {currText.mathTitle}
                  </h2>
                </div>
                <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary transition-colors" aria-hidden="true" translate="no">
                  {isRtl ? 'arrow_back' : 'arrow_forward'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-auto">
                <div className="bg-surface border border-border-subtle rounded-xl p-3 text-center hover:border-secondary hover:bg-surface-container-low transition-colors cursor-pointer">
                  <div className="font-label-bold text-label-bold text-primary-container">Kg ↔ Lb</div>
                  <div className="font-label-sm text-xs text-text-muted mt-0.5">{currText.weight}</div>
                </div>
                <div className="bg-surface border border-border-subtle rounded-xl p-3 text-center hover:border-secondary hover:bg-surface-container-low transition-colors cursor-pointer">
                  <div className="font-label-bold text-label-bold text-primary-container">Km ↔ Mi</div>
                  <div className="font-label-sm text-xs text-text-muted mt-0.5">{currText.distance}</div>
                </div>
                <div className="bg-surface border border-border-subtle rounded-xl p-3 text-center hover:border-secondary hover:bg-surface-container-low transition-colors cursor-pointer">
                  <div className="font-label-bold text-label-bold text-primary-container">°C ↔ °F</div>
                  <div className="font-label-sm text-xs text-text-muted mt-0.5">{currText.temp}</div>
                </div>
                <div className="bg-surface border border-border-subtle rounded-xl p-3 text-center flex items-center justify-center hover:border-secondary hover:bg-secondary/10 transition-colors cursor-pointer text-secondary">
                  <span className="font-label-bold text-xs">{currText.moreConversions}</span>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </section>
      )}

      {/* PWA Promotion Banner (shown on main /all hub) */}
      {!activeHub && (
        isPwaPromoCollapsed ? (
          <section 
            className="mb-8 bg-surface-container-lowest text-on-surface rounded-2xl p-4 flex items-center justify-between shadow-xs border border-border-subtle hover:border-secondary transition-colors cursor-pointer" 
            onClick={handleExpandPwa}
            title={isRtl ? 'הרחב' : 'Expand'}
          >
             <div className="flex items-center gap-3">
               <span className="material-symbols-outlined text-secondary text-2xl" aria-hidden="true" translate="no">apps</span>
               <h2 className="font-headline-md text-primary m-0 text-sm md:text-base font-bold">{t.pwaPromoTitle}</h2>
             </div>
             <span className="material-symbols-outlined text-on-surface-variant" aria-hidden="true" translate="no">expand_more</span>
          </section>
        ) : (
          <section className="mb-10 bg-surface-container-lowest text-on-surface rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm border border-border-subtle hover:border-secondary/50 transition-colors relative overflow-hidden">
            <button 
              onClick={handleCollapsePwa}
              className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-surface hover:bg-surface-container text-on-surface-variant transition-colors border border-border-subtle shadow-xs cursor-pointer"
              title={isRtl ? 'צמצם' : 'Collapse'}
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true" translate="no">close</span>
            </button>

            <div className="flex-grow z-10 text-center md:text-left rtl:md:text-right">
              <h2 className="font-headline-lg-mobile sm:font-headline-lg mb-2 text-primary-container font-extrabold">{t.pwaPromoTitle}</h2>
              <p className="font-body-md text-on-surface-variant mb-4 max-w-xl text-sm sm:text-base">{t.pwaPromoDesc}</p>
              
              <ul className="flex flex-col md:flex-row gap-3 md:gap-6 font-label-bold text-sm text-on-surface-variant mb-6">
                <li className="flex items-center justify-center md:justify-start gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg" aria-hidden="true" translate="no">bolt</span>
                  {(t as any).pwaPromoBen1 || 'Fast loading & offline'}
                </li>
                <li className="flex items-center justify-center md:justify-start gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg" aria-hidden="true" translate="no">no_sim</span>
                  {(t as any).pwaPromoBen2 || 'No app store needed'}
                </li>
                <li className="flex items-center justify-center md:justify-start gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg" aria-hidden="true" translate="no">sd_storage</span>
                  {(t as any).pwaPromoBen3 || 'Minimal storage'}
                </li>
              </ul>
              
              <div className="bg-secondary/5 border border-secondary/15 rounded-xl p-4 md:inline-block text-right rtl:text-right ltr:text-left">
                <p className="font-label-bold text-secondary text-sm mb-1.5 flex items-center justify-center md:justify-start gap-1.5 font-bold">
                  <span className="material-symbols-outlined text-base" aria-hidden="true" translate="no">download</span>
                  {isRtl ? 'איך מתקינים?' : 'How to install?'}
                </p>
                <ol className="font-body-md text-xs sm:text-sm list-decimal list-inside text-on-surface-variant space-y-1">
                  <li>{(t as any).pwaPromoStep1 || 'Tap browser menu (⋮)'}</li>
                  <li>{(t as any).pwaPromoStep2 || 'Select "Add to Home Screen"'}</li>
                </ol>
              </div>
            </div>
          </section>
        )
      )}

      {/* Category Filter Pills */}
      <section id="category-filters" className="mb-8 overflow-x-auto pb-3 scrollbar-hide">
        <div className="flex gap-3 min-w-max">
          {categories.map((cat) => {
            const path = cat.id === "all" ? localizePath('/all', lang) : localizePath(`/category/${cat.id}`, lang);
            return (
              <Magnet key={cat.id} padding={20} magnetStrength={4}>
                <Link
                  to={path}
                  className={`inline-block px-5 py-2 rounded-full font-label-bold text-label-bold transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-secondary text-on-secondary shadow-sm hover:shadow-md hover:-translate-y-0.5"
                      : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface border border-border-subtle"
                  }`}
                >
                  {cat.label}
                </Link>
              </Magnet>
            );
          })}
        </div>
      </section>

      {/* Category Results Heading (ensures H1 -> H2 -> H3 hierarchy when filtered) */}
      {activeCategory !== "all" && (
        <h2 className="font-display-xl text-xl sm:text-2xl font-extrabold text-primary-container tracking-tight mb-5">
          {categoryLabels[activeCategory] || activeCategory} ({filtered.length})
        </h2>
      )}

      {/* Complete Calculator Cards Grid with Category Visual Separation */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {filtered.map((calc) => {
          const title = getCalculatorTitle(calc, t, lang);
          const description = getCalculatorDescription(calc, t, lang);
          const style = categoryStyles[calc.category] || categoryStyles.finance;
          
          return (
            <Link
              key={calc.id}
              to={localizePath(calc.path, lang)}
              className="block group h-full"
            >
              <SpotlightCard
                className="bg-surface-container-lowest border border-border-subtle/80 rounded-2xl p-6 flex flex-col h-full shadow-xs hover:border-secondary hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                spotlightColor="rgba(0, 107, 91, 0.12)"
              >
                {/* Colored Top Accent Bar for Category Distinction */}
                <div className={`absolute top-0 inset-x-0 h-1.5 ${style.accentBar} opacity-80 group-hover:opacity-100 transition-opacity`} />

                <div className="flex justify-between items-start mb-4 gap-3 pt-1">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${style.badgeBg} ${style.badgeBorder}`}>
                    <span className={`material-symbols-outlined text-sm ${style.badgeText}`} aria-hidden="true" translate="no">
                      {style.icon}
                    </span>
                    <span className={`text-[11px] font-label-bold uppercase tracking-wider ${style.badgeText} whitespace-nowrap`}>
                      {categoryLabels[calc.category] || calc.category}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-outline-variant group-hover:text-secondary rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 transition-transform duration-300 shrink-0" aria-hidden="true" translate="no">
                    {isRtl ? 'arrow_back' : 'arrow_forward'}
                  </span>
                </div>
                
                <h3 className="font-headline-md text-lg sm:text-xl font-extrabold text-on-surface group-hover:text-primary transition-colors leading-snug mb-2.5">
                  {title}
                </h3>
                
                <p className="font-body-md text-sm text-on-surface-variant leading-relaxed line-clamp-3 mb-5 flex-grow font-normal">
                  {description}
                </p>

                <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 mt-auto pt-3.5 border-t border-border-subtle/60">
                  {calc.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="font-label-sm text-[11px] font-semibold text-text-muted bg-surface-container-low px-2 py-0.5 rounded-md border border-border-subtle/40 before:content-['#'] before:opacity-40 before:mr-0.5 rtl:before:ml-0.5 rtl:before:mr-0 whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
