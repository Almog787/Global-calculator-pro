import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import katex from "katex";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, "../dist");

// Load all locales for meta tag, guides, FAQ & text injection
const locales = {
  en: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/en.json"), "utf8")),
  he: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/he.json"), "utf8")),
  es: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/es.json"), "utf8")),
  fr: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/fr.json"), "utf8")),
  ar: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/ar.json"), "utf8")),
  ru: JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/locales/ru.json"), "utf8")),
};

const calculatorCapabilities = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../src/data/calculatorCapabilities.json"), "utf8"),
);
const calculatorComparisons = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../src/data/calculatorComparisons.json"), "utf8"),
);
const eeatAttribution = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../src/data/eeatAttribution.json"), "utf8"),
);
const programmaticScenarios = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../src/data/programmaticScenarios.json"), "utf8"),
);
const nichePagesPath = path.resolve(__dirname, "../src/data/programmaticNichePages.json");
const programmaticNichePages = fs.existsSync(nichePagesPath)
  ? JSON.parse(fs.readFileSync(nichePagesPath, "utf8"))
  : [];
const nichePagesBySlug = new Map(programmaticNichePages.map((p) => [p.slug, p]));
const nichePaths = programmaticNichePages.map((p) => `/guides/${p.slug}`);
const seoFocusPath = path.resolve(__dirname, "../src/config/seoFocus.json");
const seoFocusConfig = fs.existsSync(seoFocusPath)
  ? JSON.parse(fs.readFileSync(seoFocusPath, "utf8"))
  : { manualLastUpdated: { default: "2026-04-30" } };
const manualDatesMap = seoFocusConfig.manualLastUpdated || {};
function resolveDateModified(unlocalizedPath, calc) {
  if (unlocalizedPath === "/" || unlocalizedPath === "/all") return manualDatesMap.home || manualDatesMap.default || "2026-12-29";
  if (unlocalizedPath === "/widgets") return manualDatesMap.widgets || manualDatesMap.default || "2026-12-29";
  if (calc?.id && manualDatesMap[calc.id]) return manualDatesMap[calc.id];
  const slug = unlocalizedPath.replace(/^\/calculators\//, "").replace(/^\//, "");
  return manualDatesMap[slug] || manualDatesMap.default || "2026-04-30";
}
const formulaLatexPath = path.resolve(__dirname, "../src/lib/seo/formulaLatexMap.json");
const formulaLatexMap = fs.existsSync(formulaLatexPath)
  ? JSON.parse(fs.readFileSync(formulaLatexPath, "utf8"))
  : {};

function renderStaticFormulaHtml(key) {
  const tex = key ? formulaLatexMap[key] : null;
  if (!tex) return "";
  try {
    const rendered = katex.renderToString(tex, {
      displayMode: true,
      throwOnError: false,
      trust: false,
      strict: "ignore",
      output: "htmlAndMathml",
    });
    return `<div dir="ltr" style="margin:12px 0;padding:14px 16px;background:#1c1917;color:#6ee7b7;border:1px solid #292524;border-radius:12px;overflow-x:auto;text-align:center;">${rendered}</div>`;
  } catch {
    return "";
  }
}

const localeMap = {
  en: "en_US",
  he: "he_IL",
  es: "es_ES",
  fr: "fr_FR",
  ar: "ar_AR",
  ru: "ru_RU",
};

const homeLabels = {
  en: "Home",
  he: "ראשי",
  es: "Inicio",
  fr: "Accueil",
  ar: "الرئيسية",
  ru: "Главная",
};

const categoryLabels = {
  finance: {
    en: "Finance",
    he: "פיננסים",
    es: "Finanzas",
    fr: "Finances",
    ar: "المالية",
    ru: "Финансы",
  },
  "real-estate": {
    en: "Real Estate",
    he: 'נדל"ן ומשכנתאות',
    es: "Bienes Raíces",
    fr: "Immobilier",
    ar: "العقارات",
    ru: "Недвижимость",
  },
  health: {
    en: "Health",
    he: "בריאות",
    es: "Salud",
    fr: "Santé",
    ar: "الصحة",
    ru: "Здоровье",
  },
  math: {
    en: "Math",
    he: "מתמטיקה",
    es: "Matemáticas",
    fr: "Maths",
    ar: "الرياضيات",
    ru: "Математика",
  },
  tech: {
    en: "Tech",
    he: "טכנולוגיה ומחשבים",
    es: "Tecnología",
    fr: "Technologie",
    ar: "التكنولوجيا والتقنية",
    ru: "Технологии",
  },
  lifestyle: {
    en: "Lifestyle",
    he: "לייף סטייל",
    es: "Estilo de vida",
    fr: "Vie quotidienne",
    ar: "نمط الحياة",
    ru: "Повседневное",
  },
};

const categorySubMap = {
  finance: "FinancialCalculator",
  "real-estate": "RealEstateCalculator",
  health: "HealthAndFitnessCalculator",
  math: "ScientificCalculator",
  tech: "DeveloperApplication",
  lifestyle: "LifestyleApplication",
};

// Parse calculators registry, translations, category hubs, and benchmark tables
const calculatorsPath = path.resolve(__dirname, "../src/data/calculators.ts");
let calculatorsList = [];
let dynamicTranslations = {};

if (!fs.existsSync(calculatorsPath)) {
  throw new Error(`[Prerender] Missing required registry file: ${calculatorsPath}`);
}
const content = fs.readFileSync(calculatorsPath, "utf8");

const dtMatch = /export const dynamicTranslations[^=]*=\s*(\{[\s\S]*?^\};)/m.exec(content);
if (!dtMatch) {
  throw new Error("[Prerender] Could not locate dynamicTranslations in src/data/calculators.ts");
}
try {
  dynamicTranslations = new Function(`return ${dtMatch[1].replace(/;$/, "")}`)();
} catch (err) {
  throw new Error(`[Prerender] Failed to parse dynamicTranslations: ${err.message}`);
}

const calcArrMatch = /export const calculators[^=]*=\s*(\[[\s\S]*?^\];)/m.exec(content);
if (!calcArrMatch) {
  throw new Error("[Prerender] Could not locate calculators array in src/data/calculators.ts");
}
try {
  calculatorsList = new Function(`return ${calcArrMatch[1].replace(/;$/, "")}`)();
} catch (err) {
  throw new Error(`[Prerender] Failed to parse calculators array: ${err.message}`);
}
if (!Array.isArray(calculatorsList) || calculatorsList.length === 0) {
  throw new Error("[Prerender] Parsed calculators list is empty.");
}

const categoryHubsPath = path.resolve(__dirname, "../src/data/categoryHubs.ts");
let categoryHubsData = {};
if (!fs.existsSync(categoryHubsPath)) {
  throw new Error(`[Prerender] Missing required hubs file: ${categoryHubsPath}`);
}
const hubsContent = fs.readFileSync(categoryHubsPath, "utf8");
const hubsMatch = /export const categoryHubsData[^=]*=\s*(\{[\s\S]*?^\};)/m.exec(hubsContent);
if (!hubsMatch) {
  throw new Error("[Prerender] Could not locate categoryHubsData in src/data/categoryHubs.ts");
}
try {
  categoryHubsData = new Function(`return ${hubsMatch[1].replace(/;$/, "")}`)();
} catch (err) {
  throw new Error(`[Prerender] Failed to parse categoryHubsData: ${err.message}`);
}

const benchmarksPath = path.resolve(__dirname, "../src/data/benchmarks.json");
const benchmarkTables = fs.existsSync(benchmarksPath)
  ? JSON.parse(fs.readFileSync(benchmarksPath, "utf8"))
  : {};

const calculatorsByPath = new Map(calculatorsList.map((c) => [c.path, c]));
const calculatorsById = new Map(calculatorsList.map((c) => [c.id, c]));
const dynamicPaths = calculatorsList.map((c) => c.path);

const staticPaths = [
  "/",
  "/all",
  "/widgets",
  "/category/finance",
  "/category/real-estate",
  "/category/health",
  "/category/math",
  "/category/tech",
  "/category/lifestyle",
  "/contact",
  "/privacy-policy",
  "/terms-of-service",
  "/about",
  "/suggest",
];

const rawPaths = Array.from(new Set([...staticPaths, ...dynamicPaths, ...nichePaths]));
const languages = ["en", "he", "es", "fr", "ar", "ru"];
const DEFAULT_LANG = "en";

function localizePath(unlocalizedPath, lang) {
  const clean = unlocalizedPath.startsWith("/") ? unlocalizedPath : `/${unlocalizedPath}`;
  if (lang === DEFAULT_LANG) {
    return clean === "/all" ? "/" : clean;
  }
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

const allRoutes = [];
for (const lang of languages) {
  for (const p of rawPaths) {
    if (lang === DEFAULT_LANG && (p === "/" || p === "/all")) {
      continue;
    }
    allRoutes.push({
      lang,
      unlocalizedPath: p,
      route: localizePath(p, lang),
    });
  }
}

const baseHtmlPath = path.join(distPath, "index.html");
if (!fs.existsSync(baseHtmlPath)) {
  console.log("dist/index.html not found, skipping static route generation.");
  process.exit(0);
}

const baseHtml = fs.readFileSync(baseHtmlPath, "utf8");

console.log(
  `[Prerender] Generating static HTML entry points for ${allRoutes.length + 1} routes...`,
);

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getLocalizedCalcTitle(calc, lang) {
  const t = locales[lang]?.ui || locales.en.ui;
  if (calc.titleKey && t[calc.titleKey]) return t[calc.titleKey];
  if (dynamicTranslations[calc.id]?.[lang]?.title) return dynamicTranslations[calc.id][lang].title;
  return calc.fallbackTitle;
}

function getLocalizedCalcDesc(calc, lang) {
  const t = locales[lang]?.ui || locales.en.ui;
  if (calc.descKey && t[calc.descKey]) return t[calc.descKey];
  if (dynamicTranslations[calc.id]?.[lang]?.description) return dynamicTranslations[calc.id][lang].description;
  return calc.description;
}

// Guide key lookup (maps calculator id/path to locales[lang].guides key)
const guideKeyAliases = {
  "mortgage-calculator": "mortgage",
  "compound-interest": "compound",
  "percentage-finder": "percentage",
  "unit-converter": "unit",
  "bmi-calculator": "bmi",
  "tip-calculator": "tip",
  "salary-calculator": "salary",
  "age-calculator": "age",
  "pregnancy-calculator": "pregnancy",
};

function resolveGuideAndBenchmark(unlocalizedPath, calc) {
  const slug = unlocalizedPath.replace(/^\/calculators\//, "").replace(/^\//, "");
  const candidates = [
    calc?.id,
    slug,
    guideKeyAliases[slug],
    guideKeyAliases[calc?.id],
  ].filter(Boolean);

  let guide = null;
  let benchmark = null;
  for (const lang of Object.keys(locales)) {
    // checked per lang below
    void lang;
  }
  return { candidates, guide, benchmark };
}

// Route metadata resolver
function getRouteMetadata(route, lang) {
  const t = locales[lang]?.ui || locales.en.ui;
  const siteName = "GlobalCalc Pro";
  const unlocalizedPath =
    lang === DEFAULT_LANG
      ? route === "/en"
        ? "/"
        : route.replace(/^\/en(?=\/|$)/, "") || "/"
      : route.replace(new RegExp(`^\\/${lang}(?=\\/|$)`), "") || "/";
  const matchedCalc = calculatorsByPath.get(unlocalizedPath) || null;

  // Home / Language Root
  if (unlocalizedPath === "/") {
    const titles = {
      en: "GlobalCalc Pro – Free Online Smart Calculators [2026]",
      he: "GlobalCalc Pro – מחשבונים אונליין בחינם לכל מטרה [2026]",
      es: "GlobalCalc Pro – Calculadoras Online Gratuitas [2026]",
      fr: "GlobalCalc Pro – Calculatrices en Ligne Gratuites [2026]",
      ar: "GlobalCalc Pro – حاسبات مجانية ذكية عبر الإنترنت [2026]",
      ru: "GlobalCalc Pro – Бесплатные умные онлайн-калькуляторы [2026]",
    };
    const descs = {
      en: "Free online calculators for finance, mortgages, health, math, and daily life. Fast, accurate, and easy to use.",
      he: "מגוון מחשבונים חכמים בחינם: מחשבון משכנתא, ריבית דריבית, אחוזים, BMI, המרת מידות ועוד בדיוק מושלם.",
      es: "Calculadoras online gratuitas para finanzas, salud, matemáticas y vida cotidiana. Rápidas y precisas.",
      fr: "Calculatrices en ligne gratuites pour les finances, la santé, les maths et le quotidien. Rapide et précis.",
      ar: "حاسبات مجانية عبر الإنترنت للمال، الرهن العقاري، الصحة، الرياضيات والحياة اليومية.",
      ru: "Бесплатные онлайн-калькуляторы для финансов, ипотеки, здоровья, математики и повседневной жизни. Быстро, точно и удобно.",
    };
    return {
      title: titles[lang] || titles.en,
      description: descs[lang] || descs.en,
      keywords: [t.libraryTitle, t.catFinance, t.catRealEstate, t.catHealth, t.catMath, "online calculators", "GlobalCalc Pro"].filter(Boolean),
      schemaType: "CollectionPage",
      category: null,
      calc: null,
    };
  }

  // All Calculators Library
  if (unlocalizedPath === "/all") {
    const pageTitle = t.libraryTitle || "Calculator Library";
    const pageDesc = t.librarySubtitle || "Find the perfect tool for your calculations.";
    return {
      title: `${pageTitle} | ${siteName}`,
      description: pageDesc,
      keywords: [pageTitle, t.catFinance, t.catRealEstate, t.catHealth, t.catMath, t.catTech, t.catLifestyle, "GlobalCalc Pro"].filter(Boolean),
      schemaType: "CollectionPage",
      category: null,
      calc: null,
    };
  }

  // Widgets Hub
  if (unlocalizedPath === "/widgets") {
    const titles = {
      en: "Embeddable Calculator Widgets Hub | GlobalCalc Pro",
      he: "ווידג'טים של מחשבונים להטמעה באתרים | GlobalCalc Pro",
      es: "Widgets de Calculadoras Integrables | GlobalCalc Pro",
      fr: "Widgets de Calculatrices Intégrables | GlobalCalc Pro",
      ar: "أدوات حاسبة قابلة للتضمين في المواقع | GlobalCalc Pro",
      ru: "Виджеты калькуляторов для встраивания на сайт | GlobalCalc Pro",
    };
    const descs = {
      en: "Embed free, customizable financial, math, and health calculator widgets directly into your website or blog with clean iframe codes.",
      he: "הטמע מחשבוני משכנתא, פיננסים, בריאות ומתמטיקה באתר או בבלוג שלך בקלות עם קוד iframe נקי ומותאם אישית.",
      es: "Integra widgets de calculadoras financieras y de salud gratis en tu web o blog con código iframe responsivo.",
      fr: "Intégrez gratuitement des widgets de calculatrices financières et mathématiques sur votre site web avec du code iframe.",
      ar: "قم بتضمين أدوات حاسبة مالية وصحية مجانية ومخصصة مباشرة في موقعك الإلكتروني عبر كود iframe بسيط.",
      ru: "Встраивайте бесплатные настраиваемые виджеты финансовых, математических и медицинских калькуляторов на ваш сайт через iframe.",
    };
    return {
      title: titles[lang] || titles.en,
      description: descs[lang] || descs.en,
      keywords: ["embeddable calculator widgets", "iframe calculator", "WordPress calculator widget", "React calculator component", titles[lang]].filter(Boolean),
      schemaType: "SoftwareApplication",
      category: null,
      calc: null,
    };
  }

  // Static common calculators
  const staticCalcMap = {
    "/mortgage-calculator": { titleKey: "mortgageTitle", descKey: "mortgageDesc" },
    "/compound-interest": { titleKey: "compoundTitle", descKey: "compoundDesc" },
    "/percentage-finder": { titleKey: "percFinderTitle", descKey: "percFinderDesc" },
    "/unit-converter": { titleKey: "unitConvTitle", descKey: "unitConvDesc" },
    "/bmi-calculator": { titleKey: "bmiTitle", descKey: "bmiDesc" },
    "/tip-calculator": { titleKey: "tipTitle", descKey: "tipDesc" },
    "/salary-calculator": { titleKey: "salaryTitle", descKey: "salaryDesc" },
    "/age-calculator": { titleKey: "ageTitle", descKey: "ageDesc" },
  };

  if (staticCalcMap[unlocalizedPath]) {
    const map = staticCalcMap[unlocalizedPath];
    const pageTitle = t[map.titleKey] || map.titleKey;
    const pageDesc = t[map.descKey] || "";
    const cat = matchedCalc?.category || null;
    const catName = cat && categoryLabels[cat] ? categoryLabels[cat][lang] || categoryLabels[cat].en : "";
    const kws = Array.from(new Set([pageTitle, catName, ...(matchedCalc?.tags || [])].filter(Boolean)));
    return {
      title: `${pageTitle} | ${siteName}`,
      description: pageDesc,
      keywords: kws,
      schemaType: "WebApplication",
      category: cat,
      calc: matchedCalc,
    };
  }

  // Dynamic calculators: /calculators/:id
  const calcMatch = unlocalizedPath.match(/^\/calculators\/([a-zA-Z0-9-]+)/);
  if (calcMatch) {
    const calcId = calcMatch[1];
    const calcMeta = dynamicTranslations[calcId]?.[lang] || dynamicTranslations[calcId]?.en;
    const pageTitle = calcMeta?.title || matchedCalc?.fallbackTitle || calcId;
    const pageDesc = calcMeta?.description || matchedCalc?.description || "";
    const cat = matchedCalc?.category || null;
    const catName = cat && categoryLabels[cat] ? categoryLabels[cat][lang] || categoryLabels[cat].en : "";
    const kws = Array.from(new Set([pageTitle, catName, ...(matchedCalc?.tags || [])].filter(Boolean)));
    return {
      title: `${pageTitle} | ${siteName}`,
      description: pageDesc,
      keywords: kws,
      schemaType: "WebApplication",
      category: cat,
      calc: matchedCalc,
    };
  }

  // Root-level registry calculators (e.g. /car-tco-calculator)
  if (matchedCalc) {
    const calcMeta = dynamicTranslations[matchedCalc.id]?.[lang] || dynamicTranslations[matchedCalc.id]?.en;
    const pageH1 = calcMeta?.title || matchedCalc.fallbackTitle || matchedCalc.id;
    const rawTitle = (calcMeta?.seoTitle || pageH1)
      .replace(/\s*[-–|]\s*Calculator Library\s*(?:[-–|]\s*Global\s*Calc(?:ulator)?\s*Pro)?$/gi, "")
      .replace(/(?:\s*[-–|]\s*Global\s*Calc(?:ulator)?\s*Pro)+$/gi, "")
      .trim();
    const pageTitle = `${rawTitle} | ${siteName}`;
    const pageDesc = calcMeta?.description || matchedCalc.description || "";
    const cat = matchedCalc.category || null;
    const catName = cat && categoryLabels[cat] ? categoryLabels[cat][lang] || categoryLabels[cat].en : "";
    const kws = Array.from(new Set([pageH1, catName, ...(matchedCalc.tags || [])].filter(Boolean)));
    return {
      title: pageTitle,
      h1: pageH1,
      description: pageDesc,
      keywords: kws,
      schemaType: "WebApplication",
      category: cat,
      calc: matchedCalc,
    };
  }

  // Categories
  const catMatch = unlocalizedPath.match(/^\/category\/([a-zA-Z0-9-]+)/);
  if (catMatch) {
    const catKey = catMatch[1];
    const localizedCat = categoryLabels[catKey]?.[lang] || categoryLabels[catKey]?.en || catKey;
    const hub = categoryHubsData[catKey];
    const hubTitle = hub?.title?.[lang] || hub?.title?.en;
    const hubSub = hub?.subtitle?.[lang] || hub?.subtitle?.en;
    const catTemplates = {
      en: {
        title: `${hubTitle || localizedCat + " Calculators"} | ${siteName}`,
        desc: hubSub || `Explore all verified ${localizedCat.toLowerCase()} calculators and tools on GlobalCalc Pro. Free, fast, and accurate.`,
      },
      he: {
        title: `${hubTitle || "מחשבוני " + localizedCat} | ${siteName}`,
        desc: hubSub || `גלו את כל מחשבוני ה${localizedCat} המקצועיים ב-GlobalCalc Pro. חישוב מהיר, מדויק ובחינם.`,
      },
      es: {
        title: `${hubTitle || "Calculadoras de " + localizedCat} | ${siteName}`,
        desc: hubSub || `Explora todas las calculadoras y herramientas verificadas de ${localizedCat} en GlobalCalc Pro. Gratis y precisas.`,
      },
      fr: {
        title: `${hubTitle || "Calculatrices " + localizedCat} | ${siteName}`,
        desc: hubSub || `Découvrez toutes les calculatrices ${localizedCat} vérifiées sur GlobalCalc Pro. Gratuites, rapides et précises.`,
      },
      ar: {
        title: `${hubTitle || "حاسبات " + localizedCat} | ${siteName}`,
        desc: hubSub || `استكشف جميع حاسبات وأدوات ${localizedCat} المعتمدة على GlobalCalc Pro مجاناً وبدقة عالية.`,
      },
      ru: {
        title: `${hubTitle || `Калькуляторы: ${localizedCat}`} | ${siteName}`,
        desc: hubSub || `Все проверенные онлайн-калькуляторы категории «${localizedCat}» на GlobalCalc Pro. Бесплатно, быстро и точно.`,
      },
    };
    const tmpl = catTemplates[lang] || catTemplates.en;
    const catCalcs = calculatorsList.filter((c) => c.category === catKey);
    const catKws = Array.from(
      new Set([
        localizedCat,
        ...catCalcs.map((c) => getLocalizedCalcTitle(c, lang)),
        ...catCalcs.flatMap((c) => c.tags.slice(0, 2)),
      ].filter(Boolean))
    ).slice(0, 15);
    return {
      title: tmpl.title,
      description: tmpl.desc,
      keywords: catKws,
      schemaType: "CollectionPage",
      category: catKey,
      calc: null,
      isCategoryHub: true,
    };
  }

  // Programmatic Micro-Niche Guides: /guides/:slug
  const guideMatch = unlocalizedPath.match(/^\/guides\/([a-zA-Z0-9-]+)$/);
  if (guideMatch) {
    const niche = nichePagesBySlug.get(guideMatch[1]);
    if (niche) {
      const gTitle = niche.title?.[lang] || niche.title?.en || niche.slug;
      const gDesc = niche.description?.[lang] || niche.description?.en || "";
      const cat = niche.category || null;
      return {
        title: `${gTitle} | ${siteName}`,
        description: gDesc,
        keywords: [gTitle, cat, niche.parentCalcId].filter(Boolean),
        schemaType: "WebPage",
        category: cat,
        calc: null,
        nicheGuide: niche,
      };
    }
  }

  // Informational pages
  if (unlocalizedPath === "/about") {
    return {
      title: `${t.aboutTitle || "About Us"} | ${siteName}`,
      description:
        t.aboutDesc ||
        "Learn more about GlobalCalc Pro and our mission to provide accurate, accessible mathematical tools for everyone.",
      keywords: [t.aboutTitle, "GlobalCalc Pro", "Decimal.js", "client-side calculators"].filter(Boolean),
      schemaType: "AboutPage",
      category: null,
      calc: null,
    };
  }

  if (unlocalizedPath === "/contact") {
    return {
      title: `${t.contactTitle || "Contact Us"} | ${siteName}`,
      description:
        t.contactDesc ||
        "Get in touch with the GlobalCalc Pro engineering team for support, feedback, or custom calculator requests.",
      keywords: [t.contactTitle, "GlobalCalc Pro", "support", "feedback"].filter(Boolean),
      schemaType: "ContactPage",
      category: null,
      calc: null,
    };
  }

  if (unlocalizedPath === "/privacy-policy") {
    return {
      title: `${t.privacyTitle || "Privacy Policy"} | ${siteName}`,
      description:
        t.privacyDesc ||
        "GlobalCalc Pro privacy policy, client-side data security, and privacy commitments.",
      keywords: [t.privacyTitle, "privacy", "client-side", "GlobalCalc Pro"].filter(Boolean),
      schemaType: "WebPage",
      category: null,
      calc: null,
    };
  }

  if (unlocalizedPath === "/terms-of-service") {
    return {
      title: `${t.termsTitle || "Terms of Service"} | ${siteName}`,
      description:
        t.termsDesc ||
        "Terms of service and usage guidelines for GlobalCalc Pro online calculations.",
      keywords: [t.termsTitle, "terms of service", "GlobalCalc Pro"].filter(Boolean),
      schemaType: "WebPage",
      category: null,
      calc: null,
    };
  }

  if (unlocalizedPath === "/suggest") {
    return {
      title: `${t.suggestionsTitle || "Suggest a Calculator"} | ${siteName}`,
      description:
        t.suggestionsDesc ||
        "Suggest a new calculator, feature, or improvement for GlobalCalc Pro.",
      keywords: [t.suggestionsTitle, "suggest calculator"].filter(Boolean),
      schemaType: "WebPage",
      category: null,
      calc: null,
      noindex: true,
    };
  }

  return {
    title: `${t.libraryTitle || siteName} | ${siteName}`,
    description: t.librarySubtitle || "Free, instant online tools and calculators for everyday decisions.",
    keywords: ["calculators", "GlobalCalc Pro"],
    schemaType: "WebPage",
    category: null,
    calc: null,
  };
}

// Generate Unified JSON-LD Schema Graph (mirrors SEO.tsx to prevent duplicate/conflicting schemas)
function createSchemaJsonLd(
  title,
  description,
  canonicalUrl,
  lang,
  schemaType,
  unlocalizedPath = "/",
  category = null,
  keywords = [],
  faqs = [],
  featureList = [],
  dateModified = null,
) {
  const isApp = schemaType === "WebApplication" || schemaType === "SoftwareApplication";
  const siteName = "GlobalCalc Pro";
  const baseUrl = "https://globalcalcpro.com";
  const cleanTitle = title.replace(/ \| Global ?Calc ?Pro/gi, "").replace(/ – GlobalCalc ?Pro.*/g, "").trim();

  const breadcrumbList = [
    {
      "@type": "ListItem",
      position: 1,
      name: homeLabels[lang] || homeLabels.en,
      item: `${baseUrl}${localizePath("/all", lang)}`,
    },
  ];

  if (category && categoryLabels[category] && !unlocalizedPath.startsWith("/category/")) {
    breadcrumbList.push({
      "@type": "ListItem",
      position: 2,
      name: categoryLabels[category][lang] || categoryLabels[category].en,
      item: `${baseUrl}${localizePath(`/category/${category}`, lang)}`,
    });
  }

  if (unlocalizedPath && unlocalizedPath !== "/" && unlocalizedPath !== "/all") {
    breadcrumbList.push({
      "@type": "ListItem",
      position: breadcrumbList.length + 1,
      name: cleanTitle,
      item: canonicalUrl,
    });
  }

  const graph = [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: siteName,
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/icon-512.jpg`,
        width: 512,
        height: 512,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: siteName,
      inLanguage: ["en", "he", "es", "fr", "ar", "ru"],
      publisher: { "@id": `${baseUrl}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description: description,
      inLanguage: lang,
      ...(dateModified ? { dateModified } : {}),
      isPartOf: {
        "@id": `${baseUrl}/#website`,
      },
      breadcrumb: {
        "@id": `${canonicalUrl}#breadcrumb`,
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbList,
    },
  ];

  const googleAppCategoryMap = {
    finance: "FinanceApplication",
    "real-estate": "FinanceApplication",
    health: "HealthApplication",
    math: "EducationalApplication",
    tech: "DeveloperApplication",
    lifestyle: "LifestyleApplication",
  };

  if (isApp) {
    graph.push({
      "@type": "WebApplication",
      "@id": `${canonicalUrl}#software`,
      name: cleanTitle,
      description: description,
      url: canonicalUrl,
      applicationCategory: (category && googleAppCategoryMap[category]) || "UtilitiesApplication",
      applicationSubCategory: (category && categorySubMap[category]) || "UtilitiesApplication",
      operatingSystem: "All",
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      isAccessibleForFree: true,
      license: `${baseUrl}${localizePath("/terms-of-service", lang)}`,
      inLanguage: lang,
      softwareVersion: "2.0.0",
      ...(keywords.length > 0 ? { keywords: keywords.join(", ") } : {}),
      ...(Array.isArray(featureList) && featureList.length > 0 ? { featureList } : {}),
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    });
  }

  if (Array.isArray(faqs) && faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph,
    },
    null,
    2,
  );
}

function buildCalculatorFallbackFaqs(meta, lang, cleanTitle) {
  if (meta.schemaType !== "WebApplication" || !meta.calc) return [];
  const catName =
    meta.category && categoryLabels[meta.category]
      ? categoryLabels[meta.category][lang] || categoryLabels[meta.category].en
      : "";
  const kwSummary = (meta.keywords || []).slice(0, 6).join(", ");
  const desc = meta.description || cleanTitle;

  const templates = {
    en: [
      {
        question: `What does the ${cleanTitle} calculate?`,
        answer: `${desc} It belongs to the ${catName || "online tools"} category and supports key terms such as ${kwSummary || cleanTitle}.`,
      },
      {
        question: `Is the ${cleanTitle} accurate and private?`,
        answer: `Yes. All formulas run locally in your browser using high-precision Decimal.js arithmetic with zero server data storage.`,
      },
      {
        question: `Can I export or share results from the ${cleanTitle}?`,
        answer: `Yes. You can copy shareable result links with URL parameters, export data, or embed the calculator directly on your website.`,
      },
    ],
    he: [
      {
        question: `מה מחשב ${cleanTitle}?`,
        answer: `${desc} הכלי שייך לקטגוריית ${catName || "המחשבונים"} ונותן מענה מדויק לחיפושים ומונחים כגון ${kwSummary || cleanTitle}.`,
      },
      {
        question: `האם החישוב ב-${cleanTitle} מדויק ושומר על פרטיות?`,
        answer: `כן. כל הנוסחאות מבוצעות מקומית בדפדפן ברמת דיוק גבוהה (Decimal.js) ללא שמירת מידע אישי בשרת.`,
      },
      {
        question: `האם ניתן לשתף או לייצא את תוצאות ה-${cleanTitle}?`,
        answer: `כן. ניתן להעתיק קישור שיתוף עם הערכים שהזנת, לשמור למועדפים או להטמיע את המחשבון באתר אחר.`,
      },
    ],
    es: [
      {
        question: `¿Qué calcula la herramienta ${cleanTitle}?`,
        answer: `${desc} Pertenece a la categoría de ${catName || "calculadoras"} y cubre consultas clave como ${kwSummary || cleanTitle}.`,
      },
      {
        question: `¿Es precisa y privada la calculadora ${cleanTitle}?`,
        answer: `Sí. Todos los cálculos se ejecutan en tu navegador con aritmética Decimal.js de alta precisión sin almacenar datos personales.`,
      },
      {
        question: `¿Puedo exportar o compartir resultados de ${cleanTitle}?`,
        answer: `Sí. Puedes compartir enlaces con parámetros URL o integrar la herramienta gratuitamente en tu sitio web.`,
      },
    ],
    fr: [
      {
        question: `Que permet de calculer l'outil ${cleanTitle} ?`,
        answer: `${desc} Il fait partie de la catégorie ${catName || "Calculatrices"} et répond aux recherches liées à ${kwSummary || cleanTitle}.`,
      },
      {
        question: `La calculatrice ${cleanTitle} est-elle fiable et confidentielle ?`,
        answer: `Oui. Tous les calculs s'effectuent localement dans votre navigateur avec Decimal.js, sans envoi de données sur serveur.`,
      },
      {
        question: `Puis-je partager ou exporter les résultats de ${cleanTitle} ?`,
        answer: `Oui. Vous pouvez partager l'URL avec vos paramètres ou intégrer l'outil sur votre site web.`,
      },
    ],
    ar: [
      {
        question: `ماذا تحسب أداة ${cleanTitle}؟`,
        answer: `${desc} تندرج هذه الأداة ضمن قسم ${catName || "الحاسبات"} وتغطي مفاهيم ومصطلحات مثل ${kwSummary || cleanTitle}.`,
      },
      {
        question: `هل الحسابات في ${cleanTitle} دقيقة وآمنة؟`,
        answer: `نعم، يتم تنفيذ جميع المعادلات محلياً داخل المتصفح بدقة عالية (Decimal.js) دون تخزين أي بيانات شخصية على الخادم.`,
      },
      {
        question: `هل يمكنني مشاركة أو تصدير نتائج ${cleanTitle}؟`,
        answer: `نعم، يمكنك نسخ رابط النتائج المباشر مع القيم المدخلة أو تضمين الأداة مجاناً في موقعك الإلكتروني.`,
      },
    ],
    ru: [
      {
        question: `Что рассчитывает ${cleanTitle}?`,
        answer: `${desc} Инструмент относится к разделу «${catName || "Калькуляторы"}» и охватывает ключевые запросы: ${kwSummary || cleanTitle}.`,
      },
      {
        question: `Насколько точны и безопасны расчеты в ${cleanTitle}?`,
        answer: `Все вычисления выполняются локально в браузере с высокой точностью (Decimal.js) без передачи персональных данных на сервер.`,
      },
      {
        question: `Можно ли поделиться результатами или встроить ${cleanTitle}?`,
        answer: `Да, вы можете скопировать ссылку с параметрами расчета, экспортировать данные или встроить виджет на свой сайт.`,
      },
    ],
  };

  return templates[lang] || templates.en;
}

const capabilityHeadings = {
  en: { title: "What This Calculator Can Do & Ideal Use Cases", bestFor: "Best for" },
  he: { title: "מה המחשבון הזה יודע לעשות ולמי הוא מתאים", bestFor: "מתאים במיוחד עבור" },
  es: { title: "Qué Puede Hacer Esta Calculadora y Cuándo Usarla", bestFor: "Ideal para" },
  fr: { title: "Capacités de Cette Calculatrice et Cas d’Usage Idéaux", bestFor: "Idéal pour" },
  ar: { title: "ماذا تقدم هذه الحاسبة ومتى يُنصح باستخدامها", bestFor: "الأنسب لـ" },
  ru: { title: "Возможности калькулятора и сценарии применения", bestFor: "Лучше всего подходит" },
};

const comparisonHeadings = {
  en: { heading: "When to Use This Calculator vs. Alternatives", current: "Best when using this tool", alt: "Choose this alternative instead when" },
  he: { heading: "מתי לבחור במחשבון זה לעומת כלים משלימים", current: "מתאים ביותר לכלי הנוכחי", alt: "בחרו בכלי החלופי כאשר" },
  es: { heading: "Cuándo Elegir Esta Calculadora vs. Alternativas", current: "Ideal para esta herramienta", alt: "Elige esta alternativa cuando" },
  fr: { heading: "Quand Choisir Cette Calculatrice vs. Alternatives", current: "Idéal avec cet outil", alt: "Choisissez plutôt cette alternative si" },
  ar: { heading: "متى تختار هذه الحاسبة مقارنةً بالبدائل الأخرى", current: "الأنسب لهذه الأداة", alt: "اختر الأداة البديلة عندما" },
  ru: { heading: "Когда выбрать этот калькулятор вместо альтернатив", current: "Лучше всего для этого инструмента", alt: "Выберите альтернативный инструмент, если" },
};

const scenarioHeadings = {
  en: { heading: "Popular Ready-to-Load Scenarios", tip: "Expert Tip", caseStudy: "Realistic Worked Case Study", takeaway: "Practical Takeaway" },
  he: { heading: "תרחישים פופולריים מוכנים לטעינה", tip: "תובנות מומחה וכללי אצבע", caseStudy: "דוגמה מוחשית מהחיים", takeaway: "מסקנה מעשית" },
  es: { heading: "Escenarios Populares Listos para Cargar", tip: "Consejo de Expertos", caseStudy: "Caso Práctico Real", takeaway: "Conclusión Práctica" },
  fr: { heading: "Scénarios Populaires Prêts à Charger", tip: "Conseil d'Expert", caseStudy: "Étude de Cas Réelle", takeaway: "Conseil Pratique" },
  ar: { heading: "سيناريوهات شائعة جاهزة للتحميل", tip: "نصيحة الخبراء", caseStudy: "دراسة حالة واقعية", takeaway: "الخلاصة العملية" },
  ru: { heading: "Популярные готовые сценарии расчета", tip: "Совет эксперта", caseStudy: "Практический пример", takeaway: "Практический вывод" },
};

// Build rich semantic HTML shell inside #root so Googlebot sees full content & internal links before hydration
function buildSemanticShell(route, lang, meta, guide, benchmark, resolvedFaqs = [], calcCaps = null, guideCandidates = []) {
  const t = locales[lang]?.ui || locales.en.ui;
  const unlocalizedPath =
    lang === DEFAULT_LANG
      ? route === "/en"
        ? "/"
        : route.replace(/^\/en(?=\/|$)/, "") || "/"
      : route.replace(new RegExp(`^\\/${lang}(?=\\/|$)`), "") || "/";
  const cleanTitle = meta.h1 || meta.title.replace(/ \| Global ?Calc ?Pro/gi, "").trim();
  const isRtl = lang === "he" || lang === "ar";

  const relatedCalcs = meta.isCategoryHub
    ? calculatorsList.filter((c) => c.category === meta.category)
    : unlocalizedPath === "/" || unlocalizedPath === "/all"
      ? calculatorsList
      : calculatorsList
          .filter((c) => c.path !== unlocalizedPath && (!meta.category || c.category === meta.category))
          .slice(0, 8);

  const navCategories = Object.keys(categoryLabels)
    .map(
      (catId) =>
        `<a href="${localizePath(`/category/${catId}`, lang)}" style="margin-inline-end:12px;color:#0f766e;text-decoration:none;font-weight:600;">${escapeHtml(categoryLabels[catId][lang] || categoryLabels[catId].en)}</a>`,
    )
    .join("");

  const hub = meta.category && meta.isCategoryHub ? categoryHubsData[meta.category] : null;
  const hubIntro = hub?.introText?.[lang] || hub?.introText?.en || "";
  const hubBenefits = hub?.keyBenefits?.[lang] || hub?.keyBenefits?.en || [];

  const directAnswer =
    meta.nicheGuide?.directAnswer?.[lang] ||
    meta.nicheGuide?.directAnswer?.en ||
    benchmark?.directAnswer?.[lang] ||
    benchmark?.directAnswer?.en ||
    "";
  const formulaLines = guide?.formulaLines || benchmark?.formulaBreakdown?.variables?.[lang] || benchmark?.formulaBreakdown?.variables?.en || [];
  const matchedCalcForFormula = calculatorsList.find((c) => c.path === unlocalizedPath);
  const staticFormulaHtml = renderStaticFormulaHtml(meta.guideKey || matchedCalcForFormula?.guideKey || matchedCalcForFormula?.id);
  const faqs = Array.isArray(resolvedFaqs) ? resolvedFaqs : [];
  const nicheHeaders = meta.nicheGuide?.headers?.[lang] || meta.nicheGuide?.headers?.en || [];
  const nicheRows = Array.isArray(meta.nicheGuide?.rows) ? meta.nicheGuide.rows : [];
  const openCalcLabels = {
    en: "Open in Interactive Calculator",
    he: "פתח במחשבון האינטראקטיבי עם הנתונים",
    es: "Abrir en Calculadora Interactiva",
    fr: "Ouvrir dans la Calculatrice Interactive",
    ar: "فتح في الحاسبة التفاعلية",
    ru: "Открыть в интерактивном калькуляторе",
  };
  const nicheSectionHtml =
    meta.nicheGuide
      ? `<div style="margin:14px 0;"><a href="${localizePath(escapeHtml(meta.nicheGuide.parentCalcPath), lang)}" style="display:inline-block;padding:10px 16px;background:#0f766e;color:#fff;font-weight:700;border-radius:10px;text-decoration:none;">${escapeHtml(openCalcLabels[lang] || openCalcLabels.en)}</a></div>` +
        (nicheHeaders.length > 0 && nicheRows.length > 0
          ? `<section data-section="niche-table" style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">
              <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:0.875rem;text-align:${isRtl ? "right" : "left"};">
                  <thead>
                    <tr style="background:#f5f5f4;border-bottom:1px solid #d6d3d1;">
                      ${nicheHeaders.map((h) => `<th scope="col" style="padding:8px 10px;font-weight:700;color:#292524;">${escapeHtml(h)}</th>`).join("")}
                    </tr>
                  </thead>
                  <tbody>
                    ${nicheRows
                      .map(
                        (r) => `<tr style="border-bottom:1px solid #e7e5e4;">
                          <th scope="row" style="padding:8px 10px;font-weight:600;color:#1c1917;">${escapeHtml(r.label)}</th>
                          <td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col1)}</td>
                          <td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col2)}</td>
                          <td style="padding:8px 10px;font-weight:700;color:#0f766e;">${escapeHtml(r.col3)}</td>
                          ${r.col4 ? `<td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col4)}</td>` : ""}
                        </tr>`,
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </section>`
          : "")
      : "";
  const nicheGuideListForPage =
    unlocalizedPath === "/" || unlocalizedPath === "/all"
      ? programmaticNichePages
      : meta.isCategoryHub && meta.category
        ? programmaticNichePages.filter((ng) => ng.category === meta.category)
        : [];
  const featuredGuidesHtml =
    nicheGuideListForPage.length > 0
      ? `<section data-section="niche-guides-hub" style="margin-top:24px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">
          <h2 style="font-size:1.15rem;font-weight:700;margin:0 0 10px 0;">${escapeHtml(lang === "he" ? "מדריכים והשוואות מהירות" : "Reference Charts, Benchmarks & Comparisons")}</h2>
          <ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;list-style:none;padding:0;margin:0;">
            ${nicheGuideListForPage
              .map(
                (ng) => `<li style="padding:8px 10px;background:#fafaf9;border:1px solid #e7e5e4;border-radius:8px;">
                  <a href="${localizePath(`/guides/${escapeHtml(ng.slug)}`, lang)}" style="font-weight:700;color:#0f766e;text-decoration:none;display:block;">${escapeHtml(ng.title?.[lang] || ng.title?.en || ng.slug)}</a>
                </li>`,
              )
              .join("")}
          </ul>
        </section>`
      : "";
  const capLabels = capabilityHeadings[lang] || capabilityHeadings.en;
  const capBestFor = calcCaps?.bestFor?.[lang] || calcCaps?.bestFor?.en || "";
  const capFeatures = calcCaps?.features?.[lang] || calcCaps?.features?.en || [];
  const capsHtml =
    capBestFor || capFeatures.length > 0
      ? `<section style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">
          <h2 style="font-size:1.15rem;font-weight:700;margin:0 0 10px 0;">${escapeHtml(capLabels.title)}</h2>
          ${capBestFor ? `<p style="margin:0 0 10px 0;padding:10px 12px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;color:#134e4a;line-height:1.55;"><strong>${escapeHtml(capLabels.bestFor)}:</strong> ${escapeHtml(capBestFor)}</p>` : ""}
          ${capFeatures.length > 0 ? `<ul style="margin:0;padding-inline-start:20px;color:#292524;line-height:1.6;">${capFeatures.map((feat) => `<li style="margin-bottom:4px;">${escapeHtml(feat)}</li>`).join("")}</ul>` : ""}
        </section>`
      : "";

  // Benchmark Reference Table HTML (semantic <table> for Google Featured Snippets)
  const benchHeaders = benchmark?.headers?.[lang] || benchmark?.headers?.en || [];
  const benchRows = Array.isArray(benchmark?.rows) ? benchmark.rows : [];
  const scenLabels = scenarioHeadings[lang] || scenarioHeadings.en;
  const benchTitle = benchmark?.title?.[lang] || benchmark?.title?.en || "";
  const benchDesc = benchmark?.description?.[lang] || benchmark?.description?.en || "";
  const benchTip = benchmark?.expertTip?.[lang] || benchmark?.expertTip?.en || "";
  const benchCase = benchmark?.caseStudy;
  const benchCaseTitle = benchCase?.title?.[lang] || benchCase?.title?.en || "";
  const benchCaseScenario = benchCase?.scenario?.[lang] || benchCase?.scenario?.en || "";
  const benchCaseCalcs = benchCase?.calculations?.[lang] || benchCase?.calculations?.en || [];
  const benchCaseTakeaway = benchCase?.takeaway?.[lang] || benchCase?.takeaway?.en || "";

  const benchmarkTableHtml =
    benchHeaders.length > 0 && benchRows.length > 0
      ? `<section data-section="benchmark-table" style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">
          ${benchTitle ? `<h2 style="font-size:1.15rem;font-weight:700;margin:0 0 6px 0;">${escapeHtml(benchTitle)}</h2>` : ""}
          ${benchDesc ? `<p style="margin:0 0 12px 0;color:#57534e;font-size:0.9rem;">${escapeHtml(benchDesc)}</p>` : ""}
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:0.875rem;text-align:${isRtl ? "right" : "left"};">
              <thead>
                <tr style="background:#f5f5f4;border-bottom:1px solid #d6d3d1;">
                  ${benchHeaders.map((h) => `<th scope="col" style="padding:8px 10px;font-weight:700;color:#292524;">${escapeHtml(h)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${benchRows
                  .map(
                    (r) => `<tr style="border-bottom:1px solid #e7e5e4;">
                      <th scope="row" style="padding:8px 10px;font-weight:600;color:#1c1917;">${escapeHtml(r.localizedLabel?.[lang] || r.label)}</th>
                      <td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col1)}</td>
                      <td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col2)}</td>
                      ${r.col3 ? `<td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col3)}</td>` : ""}
                      ${r.col4 ? `<td style="padding:8px 10px;color:#44403c;">${escapeHtml(r.col4)}</td>` : ""}
                    </tr>`,
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          ${benchCaseScenario ? `<div style="margin-top:14px;padding:12px;background:#fafaf9;border:1px solid #e7e5e4;border-radius:8px;"><strong>${escapeHtml(scenLabels.caseStudy)}${benchCaseTitle ? `: ${escapeHtml(benchCaseTitle)}` : ""}</strong><p style="margin:6px 0;color:#44403c;">${escapeHtml(benchCaseScenario)}</p>${benchCaseCalcs.length > 0 ? `<ul style="margin:6px 0;padding-inline-start:18px;color:#292524;">${benchCaseCalcs.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>` : ""}${benchCaseTakeaway ? `<p style="margin:6px 0 0 0;color:#065f46;"><strong>${escapeHtml(scenLabels.takeaway)}:</strong> ${escapeHtml(benchCaseTakeaway)}</p>` : ""}</div>` : ""}
          ${benchTip ? `<p style="margin:12px 0 0 0;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;color:#78350f;font-size:0.875rem;"><strong>${escapeHtml(scenLabels.tip)}:</strong> ${escapeHtml(benchTip)}</p>` : ""}
        </section>`
      : "";

  // Programmatic Scenarios Links Section
  const scenarioKey = guideCandidates.find((k) => Array.isArray(programmaticScenarios[k]));
  const scenariosList = scenarioKey ? programmaticScenarios[scenarioKey] : [];
  const scenariosHtml =
    scenariosList.length > 0
      ? `<section data-section="programmatic-scenarios" style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">
          <h2 style="font-size:1.15rem;font-weight:700;margin:0 0 10px 0;">${escapeHtml(scenLabels.heading)}</h2>
          <ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;list-style:none;padding:0;margin:0;">
            ${scenariosList
              .map((sc) => {
                const scTitle = sc.title?.[lang] || sc.title?.en || "";
                const scDesc = sc.description?.[lang] || sc.description?.en || "";
                const scKeyMetric = sc.computedResult?.keyMetric?.[lang] || sc.computedResult?.keyMetric?.en || "";
                const scSecondary = sc.computedResult?.secondaryMetric?.[lang] || sc.computedResult?.secondaryMetric?.en || "";
                return `<li style="padding:10px 12px;background:#fafaf9;border:1px solid #e7e5e4;border-radius:8px;">
                  <a href="${localizePath(escapeHtml(sc.path), lang)}" rel="nofollow" style="font-weight:700;color:#1d4ed8;text-decoration:none;display:block;margin-bottom:4px;">${escapeHtml(scTitle)}</a>
                  <p style="margin:0 0 6px 0;font-size:0.85rem;color:#57534e;line-height:1.45;">${escapeHtml(scDesc)}</p>
                  ${scKeyMetric ? `<div style="font-size:0.8rem;font-weight:700;color:#0f766e;">${escapeHtml(scKeyMetric)}${scSecondary ? ` · ${escapeHtml(scSecondary)}` : ""}</div>` : ""}
                </li>`;
              })
              .join("")}
          </ul>
        </section>`
      : "";

  // Cross-Calculator Workflow Comparison Matrix
  const compLabels = comparisonHeadings[lang] || comparisonHeadings.en;
  const compEntry = meta.calc?.id ? calculatorComparisons[meta.calc.id] : null;
  const compRole = compEntry?.currentRole?.[lang] || compEntry?.currentRole?.en || "";
  const compAlts = (compEntry?.alternatives || [])
    .map((alt) => {
      const target = calculatorsById.get(alt.targetId);
      const reason = alt.whenToUse?.[lang] || alt.whenToUse?.en || "";
      if (!target || !reason) return null;
      return { target, title: getLocalizedCalcTitle(target, lang), reason };
    })
    .filter(Boolean);
  const comparisonHtml =
    compEntry && (compRole || compAlts.length > 0)
      ? `<section data-section="comparison" aria-label="${escapeHtml(compLabels.heading)}" style="margin-top:20px;padding:16px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;">
          <h2 style="font-size:1.15rem;font-weight:700;margin:0 0 10px 0;color:#1e1b4b;">${escapeHtml(compLabels.heading)}</h2>
          ${compRole ? `<p style="margin:0 0 12px 0;padding:10px 12px;background:#fff;border:1px solid #c7d2fe;border-radius:8px;color:#1c1917;line-height:1.55;"><strong>${escapeHtml(compLabels.current)}:</strong> ${escapeHtml(compRole)}</p>` : ""}
          ${compAlts.length > 0 ? `<ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;list-style:none;padding:0;margin:0;">${compAlts.map((alt) => `<li style="padding:10px 12px;background:#fff;border:1px solid #c7d2fe;border-radius:8px;"><span style="display:block;font-size:0.75rem;color:#57534e;font-weight:700;">${escapeHtml(compLabels.alt)}</span><a href="${localizePath(escapeHtml(alt.target.path), lang)}" style="font-weight:700;color:#4338ca;text-decoration:none;display:block;margin:2px 0 4px 0;">${escapeHtml(alt.title)}</a><span style="font-size:0.85rem;color:#44403c;line-height:1.45;">${escapeHtml(alt.reason)}</span></li>`).join("")}</ul>` : ""}
        </section>`
      : "";

  // YMYL E-E-A-T Attribution & Methodology Seal
  let eeatHtml = "";
  if (meta.schemaType === "WebApplication" && meta.category) {
    const eLabels = eeatAttribution.labels?.[lang] || eeatAttribution.labels?.en;
    const rev =
      eeatAttribution.categoryReviewers?.[meta.category]?.[lang] ||
      eeatAttribution.categoryReviewers?.[meta.category]?.en ||
      eeatAttribution.categoryReviewers?.finance?.en;
    const calcSpecificMethodology = meta.calc?.id
      ? eeatAttribution.calculatorMethodologies?.[meta.calc.id]?.[lang] ||
        eeatAttribution.calculatorMethodologies?.[meta.calc.id]?.en
      : null;
    const methodologyText = calcSpecificMethodology || rev?.methodology || "";
    const resolvedIsoDate = resolveDateModified(unlocalizedPath, meta.calc);
    const dateParts = /^(\d{4})-(\d{2})-\d{2}$/.exec(resolvedIsoDate);
    const mNames = eeatAttribution.monthNames?.[lang] || eeatAttribution.monthNames?.en;
    const updatedLabel = dateParts
      ? `${mNames[Math.max(0, Math.min(11, Number(dateParts[2]) - 1))]} ${dateParts[1]}`
      : resolvedIsoDate;
    if (eLabels && rev) {
      eeatHtml = `<section data-section="eeat-seal" aria-label="${escapeHtml(eLabels.editorialTitle)}" style="margin-top:20px;padding:16px;background:#0f172a;color:#f1f5f9;border:1px solid #1e293b;border-radius:12px;">
        <div style="font-size:0.85rem;color:#94a3b8;font-weight:700;">${escapeHtml(eLabels.verifiedBy)} <strong style="color:#fff;">${escapeHtml(rev.role)}</strong> (${escapeHtml(rev.cert)})</div>
        <div style="font-size:0.82rem;color:#cbd5e1;margin-top:6px;"><strong>${escapeHtml(eLabels.lastUpdated)}</strong> ${escapeHtml(updatedLabel)}</div>
        <p style="font-size:0.85rem;color:#cbd5e1;margin:8px 0 0 0;line-height:1.55;"><strong>${escapeHtml(eLabels.methodology)}</strong> ${escapeHtml(methodologyText)}</p>
        ${rev.ymylNotice ? `<p style="font-size:0.8rem;color:#94a3b8;margin:8px 0 0 0;padding-top:8px;border-top:1px solid #1e293b;line-height:1.5;">${escapeHtml(rev.ymylNotice)}</p>` : ""}
      </section>`;
    }
  }

  const faqHtml =
    faqs.length > 0
      ? `<section style="margin-top:24px;">
          <h2 style="font-size:1.25rem;font-weight:700;margin-bottom:12px;">${escapeHtml(t.faqTitle || "FAQ")}</h2>
          ${faqs
            .map(
              (f) => `<article style="margin-bottom:12px;padding:12px;background:#fff;border:1px solid #e7e5e4;border-radius:10px;">
                <h3 style="font-size:1rem;font-weight:700;margin:0 0 6px 0;">${escapeHtml(f.question)}</h3>
                <p style="margin:0;color:#44403c;line-height:1.6;">${escapeHtml(f.answer)}</p>
              </article>`,
            )
            .join("")}
        </section>`
      : "";

  const linksHeading =
    lang === "he"
      ? "מחשבונים קשורים וכלים מומלצים"
      : lang === "ar"
        ? "حاسبات وأدوات ذات صلة"
        : lang === "ru"
          ? "Похожие калькуляторы и инструменты"
          : lang === "es"
            ? "Calculadoras y herramientas relacionadas"
            : lang === "fr"
              ? "Calculatrices et outils associés"
              : "Related Calculators & Tools";

  const relatedHtml =
    relatedCalcs.length > 0
      ? `<section style="margin-top:24px;">
          <h2 style="font-size:1.15rem;font-weight:700;margin-bottom:12px;">${escapeHtml(linksHeading)}</h2>
          <ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;list-style:none;padding:0;margin:0;">
            ${relatedCalcs
              .map(
                (c) => `<li style="padding:10px 12px;background:#fff;border:1px solid #e7e5e4;border-radius:10px;">
                  <a href="${localizePath(c.path, lang)}" style="font-weight:700;color:#0f766e;text-decoration:none;display:block;margin-bottom:4px;">${escapeHtml(getLocalizedCalcTitle(c, lang))}</a>
                  <span style="font-size:0.85rem;color:#57534e;line-height:1.4;">${escapeHtml(getLocalizedCalcDesc(c, lang))}</span>
                </li>`,
              )
              .join("")}
          </ul>
        </section>`
      : "";

  const catCrumb =
    meta.category && categoryLabels[meta.category] && !meta.isCategoryHub
      ? ` &rsaquo; <a href="${localizePath(`/category/${meta.category}`, lang)}" style="color:#57534e;text-decoration:none;">${escapeHtml(categoryLabels[meta.category][lang] || categoryLabels[meta.category].en)}</a>`
      : "";

  const homeHref = localizePath("/all", lang);

  return `<div dir="${isRtl ? "rtl" : "ltr"}" style="min-height:100vh;background:#fafaf9;color:#1c1917;font-family:system-ui,-apple-system,sans-serif;">
      <header style="background:#fff;border-bottom:1px solid #e7e5e4;padding:14px 20px;">
        <div style="max-width:64rem;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <a href="${homeHref}" style="font-weight:800;font-size:1.15rem;color:#1c1917;text-decoration:none;">GlobalCalc Pro</a>
          <nav aria-label="Main navigation">${navCategories}<a href="${homeHref}" style="color:#0f766e;text-decoration:none;font-weight:600;">${escapeHtml(t.allTools || "All Calculators")}</a></nav>
        </div>
      </header>
      <main style="max-width:64rem;margin:0 auto;padding:24px 20px;">
        <nav aria-label="Breadcrumb" style="font-size:0.85rem;color:#57534e;margin-bottom:14px;">
          <a href="${homeHref}" style="color:#57534e;text-decoration:none;">${escapeHtml(homeLabels[lang] || homeLabels.en)}</a>${catCrumb}${unlocalizedPath !== "/" && unlocalizedPath !== "/all" ? ` &rsaquo; <span>${escapeHtml(cleanTitle)}</span>` : ""}
        </nav>
        <h1 style="font-size:1.9rem;font-weight:800;margin:0 0 10px 0;line-height:1.25;">${escapeHtml(cleanTitle)}</h1>
        <p style="font-size:1.05rem;color:#44403c;line-height:1.65;margin:0 0 16px 0;">${escapeHtml(meta.description)}</p>
        ${directAnswer ? `<p style="padding:12px 14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;color:#1e3a8a;line-height:1.6;">${escapeHtml(directAnswer)}</p>` : ""}
        ${hubIntro ? `<p style="color:#44403c;line-height:1.7;margin:14px 0;">${escapeHtml(hubIntro)}</p>` : ""}
        ${hubBenefits.length > 0 ? `<ul style="margin:12px 0;padding-inline-start:20px;color:#44403c;">${hubBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
        ${nicheSectionHtml}
        ${capsHtml}
        ${benchmarkTableHtml}
        ${scenariosHtml}
        ${guide?.guideTitle ? `<section style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;"><h2 style="font-size:1.25rem;font-weight:700;margin:0 0 8px 0;">${escapeHtml(guide.guideTitle)}</h2><p style="margin:0;color:#44403c;line-height:1.65;">${escapeHtml(guide.guideDesc || "")}</p>${guide.formulaHeading ? `<h3 style="font-size:1.05rem;font-weight:700;margin:12px 0 6px 0;color:#1c1917;">${escapeHtml(guide.formulaHeading)}</h3>` : ""}${staticFormulaHtml}${formulaLines.length > 0 ? `<ul style="margin:8px 0 0 0;padding-inline-start:20px;color:#292524;">${formulaLines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>` : ""}</section>` : staticFormulaHtml ? `<section style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;">${staticFormulaHtml}</section>` : ""}
        ${comparisonHtml}
        ${eeatHtml}
        ${faqHtml}
        ${featuredGuidesHtml}
        ${relatedHtml}
      </main>
    </div>`;
}

function buildRedirectHtml(targetPath, lang = "en") {
  const cleanTarget = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  const targetUrl = `https://globalcalcpro.com${cleanTarget}`;
  const isRtl = lang === "he" || lang === "ar";
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, follow">
  <meta name="googlebot" content="noindex, follow">
  <meta name="bingbot" content="noindex, follow">
  <link rel="canonical" href="${targetUrl}" />
  <title>Redirecting to ${escapeHtml(targetUrl)}...</title>
  <meta http-equiv="refresh" content="0; url=${targetUrl}">
  <script>window.location.replace('${targetUrl}');</script>
</head>
<body style="font-family: sans-serif; text-align: center; padding: 50px;">
  <p>Redirecting to <a href="${targetUrl}">${targetUrl}</a>...</p>
</body>
</html>`;
}

// Process and write prerendered files
const canonicalOutFiles = new Set([path.resolve(baseHtmlPath)]);
for (const { lang, unlocalizedPath, route } of allRoutes) {
  const isRtl = lang === "he" || lang === "ar";
  const canonicalUrl = `https://globalcalcpro.com${route}`;
  const hreflangSubPath = unlocalizedPath === "/" ? "/all" : unlocalizedPath;

  const meta = getRouteMetadata(route, lang);
  const { candidates } = resolveGuideAndBenchmark(unlocalizedPath, meta.calc);
  const langGuides = locales[lang]?.guides || {};
  let guide = null;
  let benchmark = null;
  if (!meta.nicheGuide) {
    for (const key of candidates) {
      if (!guide && langGuides[key]) guide = langGuides[key];
      if (!benchmark && benchmarkTables[key]) benchmark = benchmarkTables[key];
    }
  }

  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeKeywords = escapeHtml((meta.keywords || []).join(", "));
  const ogLocale = localeMap[lang] || "en_US";
  const cleanTitleForFaq = meta.h1 || meta.title.replace(/ \| Global ?Calc ?Pro/gi, "").trim();
  const nicheFaqs = Array.isArray(meta.nicheGuide?.faq)
    ? meta.nicheGuide.faq
        .map((f) => ({
          question: f.question?.[lang] || f.question?.en || "",
          answer: f.answer?.[lang] || f.answer?.en || "",
        }))
        .filter((f) => f.question && f.answer)
    : [];
  const guideFaqs = Array.isArray(guide?.faq) ? guide.faq : [];
  const faqs =
    nicheFaqs.length > 0
      ? nicheFaqs
      : guideFaqs.length > 0
        ? guideFaqs
        : buildCalculatorFallbackFaqs(meta, lang, cleanTitleForFaq);

  let customHtml = baseHtml;

  // 1. Update html lang and dir attribute
  customHtml = customHtml.replace(
    /<html[^>]*>/i,
    `<html lang="${lang}" dir="${isRtl ? "rtl" : "ltr"}">`,
  );

  // 2. Update title tag
  customHtml = customHtml.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${safeTitle}</title>`,
  );

  // 3. Update or inject meta description & page-specific localized keywords
  if (customHtml.includes('<meta name="description"')) {
    customHtml = customHtml.replace(
      /<meta name="description" content="[^"]*"/i,
      `<meta name="description" content="${safeDesc}"`,
    );
  } else {
    customHtml = customHtml.replace(
      "</head>",
      `  <meta name="description" content="${safeDesc}" />\n</head>`,
    );
  }

  // Deprecated meta name="keywords" intentionally omitted (ignored by modern search engines)

  // Handle noindex pages (like /suggest -> strictly noindex, nofollow)
  if (meta.noindex) {
    customHtml = customHtml.replace(
      /<meta name="(robots|googlebot|bingbot)" content="[^"]*"/gi,
      `<meta name="$1" content="noindex, nofollow"`,
    );
  }

  // 4. Update OpenGraph tags
  customHtml = customHtml.replace(
    /<meta property="og:title" content="[^"]*"/i,
    `<meta property="og:title" content="${safeTitle}"`,
  );
  customHtml = customHtml.replace(
    /<meta property="og:description" content="[^"]*"/i,
    `<meta property="og:description" content="${safeDesc}"`,
  );
  customHtml = customHtml.replace(
    /<meta property="og:url" content="[^"]*"/i,
    `<meta property="og:url" content="${canonicalUrl}"`,
  );
  if (customHtml.includes('property="og:locale"')) {
    customHtml = customHtml.replace(
      /<meta property="og:locale" content="[^"]*"/i,
      `<meta property="og:locale" content="${ogLocale}"`,
    );
  } else {
    customHtml = customHtml.replace(
      "</head>",
      `  <meta property="og:locale" content="${ogLocale}" />\n</head>`,
    );
  }

  // 5. Update Twitter tags
  customHtml = customHtml.replace(
    /<meta name="twitter:url" content="[^"]*"/i,
    `<meta name="twitter:url" content="${canonicalUrl}"`,
  );
  customHtml = customHtml.replace(
    /<meta name="twitter:title" content="[^"]*"/i,
    `<meta name="twitter:title" content="${safeTitle}"`,
  );
  customHtml = customHtml.replace(
    /<meta name="twitter:description" content="[^"]*"/i,
    `<meta name="twitter:description" content="${safeDesc}"`,
  );

  // 6. Inject or Replace Canonical and Hreflang tags
  const xDefaultUrl = `https://globalcalcpro.com${localizePath(hreflangSubPath, DEFAULT_LANG)}`;
  const hreflangTags = languages
    .map(
      (l) =>
        `  <link rel="alternate" hreflang="${l}" href="https://globalcalcpro.com${localizePath(hreflangSubPath, l)}" />`,
    )
    .concat(
      `  <link rel="alternate" hreflang="x-default" href="${xDefaultUrl}" />`,
    )
    .join("\n");

  const canonicalAndHreflang = `  <link rel="canonical" href="${canonicalUrl}" />\n${hreflangTags}`;

  if (customHtml.includes('rel="canonical"')) {
    customHtml = customHtml.replace(/<link rel="canonical"[^>]*>\s*/i, "");
    customHtml = customHtml.replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>\s*/gi, "");
    customHtml = customHtml.replace("</head>", `${canonicalAndHreflang}\n</head>`);
  } else {
    customHtml = customHtml.replace("</head>", `${canonicalAndHreflang}\n</head>`);
  }

  // 7. Inject or Replace Schema.org JSON-LD Structured Data
  const calcCaps = meta.calc?.id ? calculatorCapabilities[meta.calc.id] : null;
  const calcFeatures = calcCaps?.features?.[lang] || calcCaps?.features?.en || [];
  const pageDateModified = resolveDateModified(unlocalizedPath, meta.calc);
  const jsonLdContent = createSchemaJsonLd(
    meta.title,
    meta.description,
    canonicalUrl,
    lang,
    meta.schemaType,
    unlocalizedPath,
    meta.category,
    meta.keywords,
    faqs,
    calcFeatures,
    pageDateModified,
  );
  const jsonLdScript = `  <script id="prerender-ld-json" type="application/ld+json">\n${jsonLdContent}\n  </script>`;

  if (customHtml.includes("application/ld+json")) {
    customHtml = customHtml.replace(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,
      jsonLdScript,
    );
  } else {
    customHtml = customHtml.replace("</head>", `${jsonLdScript}\n</head>`);
  }

  // 8. Replace #root inner shell with rich, crawlable semantic HTML (no sr-only hiding penalty)
  const localizedHeader = buildSemanticShell(route, lang, meta, guide, benchmark, faqs, calcCaps, candidates);
  customHtml = customHtml.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<script\b[^>]*type="module"|<\/body>)/i,
    `<div id="root">\n      ${localizedHeader}\n    </div>\n    `,
  );

  // Write extensionless .html files for subpaths so GitHub Pages / Vercel / Cloudflare serve HTTP 200 without 301 trailing-slash redirects
  if (unlocalizedPath === "/") {
    const langDir = path.join(distPath, lang);
    if (!fs.existsSync(langDir)) fs.mkdirSync(langDir, { recursive: true });
    fs.writeFileSync(path.join(langDir, "index.html"), buildRedirectHtml(localizePath("/all", lang), lang));
  } else {
    const relHtmlFile = `${route.replace(/^\//, "")}.html`;
    const outFile = path.join(distPath, relHtmlFile);
    const outDir = path.dirname(outFile);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(outFile, customHtml);
    canonicalOutFiles.add(path.resolve(outFile));

    // Emit /suggest/index.html twin as well (strictly noindex, nofollow) so trailing-slash crawls never 404 or index
    if (meta.noindex && unlocalizedPath === "/suggest") {
      const suggestIndexDir = path.join(distPath, route.replace(/^\//, ""));
      if (!fs.existsSync(suggestIndexDir)) fs.mkdirSync(suggestIndexDir, { recursive: true });
      fs.writeFileSync(path.join(suggestIndexDir, "index.html"), customHtml);
    }

    // Emit noindex redirect shells (both .html and /index.html) for legacy /en/<subpath> URLs so GitHub Pages always guides crawlers to the clean canonical
    if (lang === DEFAULT_LANG) {
      const relEnSub = unlocalizedPath.replace(/^\//, "");
      const legacyHtml = buildRedirectHtml(route, "en");
      const legacyEnHtmlFile = path.join(distPath, "en", `${relEnSub}.html`);
      const legacyEnIndexFile = path.join(distPath, "en", relEnSub, "index.html");
      const legacyEnDir = path.dirname(legacyEnHtmlFile);
      if (!fs.existsSync(legacyEnDir)) fs.mkdirSync(legacyEnDir, { recursive: true });
      fs.writeFileSync(legacyEnHtmlFile, legacyHtml);
      if (!fs.existsSync(path.dirname(legacyEnIndexFile))) fs.mkdirSync(path.dirname(legacyEnIndexFile), { recursive: true });
      fs.writeFileSync(legacyEnIndexFile, legacyHtml);
    }
  }
}

// Emit noindex redirects (both .html and /index.html) for legacy English hub routes (/en, /en/, /en/all, /all -> /)
{
  const rootRedirectHtml = buildRedirectHtml("/", "en");
  for (const target of [
    path.join(distPath, "en", "index.html"),
    path.join(distPath, "en", "all.html"),
    path.join(distPath, "en", "all", "index.html"),
    path.join(distPath, "all.html"),
    path.join(distPath, "all", "index.html"),
  ]) {
    if (!fs.existsSync(path.dirname(target))) fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, rootRedirectHtml);
  }
}

// Ensure the root dist/index.html is self-canonical at https://globalcalcpro.com/ with full crawlable HTML
const rootTitle = "GlobalCalc Pro – Free Financial, Mortgage & Math Suite";
const rootDesc =
  "Free online mortgage, compound interest, salary, VAT, BMI, and unit converter calculators with high-precision Decimal.js math — 100% private in your browser.";
const rootJsonLd = createSchemaJsonLd(
  rootTitle,
  rootDesc,
  "https://globalcalcpro.com/",
  "en",
  "CollectionPage",
  "/all",
  null,
  ["mortgage calculator", "compound interest", "salary calculator", "vat calculator", "bmi calculator", "unit converter", "financial calculators"],
  [],
  [],
  resolveDateModified("/all", null),
);

const rootShellMeta = {
  title: rootTitle,
  description: rootDesc,
  keywords: ["Mortgage Calculator", "Compound Interest", "Salary Calculator", "VAT Calculator", "BMI Calculator", "Unit Converter", "Decimal.js"],
  schemaType: "CollectionPage",
  category: null,
  calc: null,
};
const rootSemanticShell = buildSemanticShell("/", "en", rootShellMeta, null, null, [], null, []);

let rootHtml = baseHtml;
rootHtml = rootHtml.replace(/<html[^>]*>/i, `<html lang="en" dir="ltr">`);
rootHtml = rootHtml.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(rootTitle)}</title>`);
rootHtml = rootHtml.replace(/<meta name="description" content="[^"]*"/i, `<meta name="description" content="${escapeHtml(rootDesc)}"`);
rootHtml = rootHtml.replace(/<meta property="og:title" content="[^"]*"/i, `<meta property="og:title" content="${escapeHtml(rootTitle)}"`);
rootHtml = rootHtml.replace(/<meta property="og:description" content="[^"]*"/i, `<meta property="og:description" content="${escapeHtml(rootDesc)}"`);
rootHtml = rootHtml.replace(/<meta property="og:url" content="[^"]*"/i, `<meta property="og:url" content="https://globalcalcpro.com/"`);
rootHtml = rootHtml.replace(/<meta name="twitter:url" content="[^"]*"/i, `<meta name="twitter:url" content="https://globalcalcpro.com/"`);
rootHtml = rootHtml.replace(/<meta name="twitter:title" content="[^"]*"/i, `<meta name="twitter:title" content="${escapeHtml(rootTitle)}"`);
rootHtml = rootHtml.replace(/<meta name="twitter:description" content="[^"]*"/i, `<meta name="twitter:description" content="${escapeHtml(rootDesc)}"`);
rootHtml = rootHtml.replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="https://globalcalcpro.com/" />`);
rootHtml = rootHtml.replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>\s*/gi, "");
const rootHreflangs = languages
  .map((l) => `  <link rel="alternate" hreflang="${l}" href="https://globalcalcpro.com${localizePath("/all", l)}" />`)
  .concat(`  <link rel="alternate" hreflang="x-default" href="https://globalcalcpro.com/" />`)
  .join("\n");
rootHtml = rootHtml.replace("</head>", `${rootHreflangs}\n</head>`);
if (rootHtml.includes("application/ld+json")) {
  rootHtml = rootHtml.replace(
    /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,
    `  <script id="prerender-ld-json" type="application/ld+json">\n${rootJsonLd}\n  </script>`,
  );
} else {
  rootHtml = rootHtml.replace("</head>", `  <script id="prerender-ld-json" type="application/ld+json">\n${rootJsonLd}\n  </script>\n</head>`);
}
rootHtml = rootHtml.replace(
  /<div id="root">[\s\S]*?<\/div>\s*(?=<script\b[^>]*type="module"|<\/body>)/i,
  `<div id="root">\n      ${rootSemanticShell}\n    </div>\n    `,
);
fs.writeFileSync(baseHtmlPath, rootHtml);

// Generate clean dist/404.html (strictly noindex, nofollow, no canonical/hreflang/og homepage leaks) for GitHub Pages SPA fallback
let notFoundHtml = baseHtml;
notFoundHtml = notFoundHtml.replace(
  /<meta name="(robots|googlebot|bingbot)" content="[^"]*"/gi,
  `<meta name="$1" content="noindex, nofollow"`,
);
notFoundHtml = notFoundHtml.replace(/<title>[^<]*<\/title>/i, `<title>Page Not Found | GlobalCalc Pro</title>`);
notFoundHtml = notFoundHtml.replace(/<meta name="description" content="[^"]*"/i, `<meta name="description" content="The requested page could not be found on GlobalCalc Pro."`);
notFoundHtml = notFoundHtml.replace(/<link rel="canonical"[^>]*>\s*/gi, "");
notFoundHtml = notFoundHtml.replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>\s*/gi, "");
notFoundHtml = notFoundHtml.replace(/<meta property="og:[^"]*"[^>]*>\s*/gi, "");
notFoundHtml = notFoundHtml.replace(/<meta name="twitter:[^"]*"[^>]*>\s*/gi, "");
notFoundHtml = notFoundHtml.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, "");
notFoundHtml = notFoundHtml.replace(
  /<div id="root">[\s\S]*?<\/div>\s*(?=<script\b[^>]*type="module"|<\/body>)/i,
  `<div id="root">\n      <main style="max-width:42rem;margin:80px auto;padding:24px;font-family:system-ui,-apple-system,sans-serif;text-align:center;">\n        <h1 style="font-size:2rem;font-weight:800;margin-bottom:12px;">404 – Page Not Found</h1>\n        <p style="color:#57534e;margin-bottom:20px;">The page you requested does not exist or has moved.</p>\n        <a href="/" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#fff;font-weight:700;border-radius:10px;text-decoration:none;">Return to GlobalCalc Pro</a>\n      </main>\n    </div>\n    `,
);
fs.writeFileSync(path.join(distPath, "404.html"), notFoundHtml);

// Generate static redirect entry points for legacy URLs (.html, trailing slashes, old blog posts)
const legacyRedirectMap = {
  "/percentage": "/percentage-finder",
  "/percentage/": "/percentage-finder",
  "/percentage.html": "/percentage-finder",
  "/percentage-calculator": "/percentage-finder",
  "/percent": "/percentage-finder",
  "/percent/": "/percentage-finder",
  "/percent-finder": "/percentage-finder",
  "/percentages": "/percentage-finder",
  "/mortgage": "/mortgage-calculator",
  "/mortgage/": "/mortgage-calculator",
  "/compound": "/compound-interest",
  "/unit": "/unit-converter",
  "/bmi": "/bmi-calculator",
  "/tip": "/tip-calculator",
  "/salary": "/salary-calculator",
  "/age": "/age-calculator",
  "/pension": "/calculators/retirement-planner",
  "/pension/": "/calculators/retirement-planner",
  "/pension-calculator": "/calculators/retirement-planner",
  "/retirement-planner": "/calculators/retirement-planner",
  "/capital-gains": "/calculators/capital-gains-tax",
  "/capital-gains/": "/calculators/capital-gains-tax",
  "/capital-gains-tax": "/calculators/capital-gains-tax",
  "/privacy": "/privacy-policy",
  "/privacy/": "/privacy-policy",
  "/privacy.html": "/privacy-policy",
  "/terms": "/terms-of-service",
  "/terms/": "/terms-of-service",
  "/terms.html": "/terms-of-service",
  "/about-us": "/about",
  "/about/": "/about",
  "/contact-us": "/contact",
  "/contact/": "/contact",
  "/suggest-feature": "/suggest",
  "/2026/04/12/tech-as-your-personal-time-machine": "/calculators/download-time",
  "/2026/04/18/iran-negotiations-global-economy-impact": "/calculators/inflation",
  "/2026/04/10/happiness-roi-the-1-percent-rule": "/percentage-finder",
  "/2026/04/06/high-yield-savings-illusion": "/compound-interest",
  "/2026/03/30/mastering-mental-math-tricks": "/percentage-finder",
  "/2026/04/09/shrinkflation-hidden-price-hikes": "/calculators/inflation",
  "/2026/04/07/iran-conflict-strait-of-hormuz-economic-impact-on-global-markets-gas-prices-today": "/calculators/fuel-split",
  "/2026/04/08/hormuz-strait-iran-global-economy": "/calculators/fuel-split",
  "/2026/03/28/4-Simple-Ways-to-Calculate-Percentages-in-Your-Head-(No-Math-Degree-Required.html": "/percentage-finder",
  "/2026/03/28/4-simple-ways-to-calculate-percentages-in-your-head-no-math-degree-required": "/percentage-finder",
  "/2026/03/28/the-magic-of-compound-interest": "/compound-interest",
  "/2026/04/01/why-your-wallet-feels-the-squeeze-navigating-global-tensions-and-your-finances": "/category/finance",
  "/2026/04/16/the-silver-tax-demographic-economic-impact": "/calculators/severance-pay",
};

for (const [legacyPath, targetCanonical] of Object.entries(legacyRedirectMap)) {
  const redirectHtml = buildRedirectHtml(targetCanonical, "en");

  let filePath;
  if (legacyPath.endsWith(".html")) {
    filePath = path.join(distPath, legacyPath.replace(/^\//, ""));
  } else if (legacyPath.endsWith("/")) {
    filePath = path.join(distPath, legacyPath.replace(/^\//, ""), "index.html");
  } else {
    filePath = path.join(distPath, `${legacyPath.replace(/^\//, "")}.html`);
  }

  if (canonicalOutFiles.has(path.resolve(filePath))) {
    continue;
  }
  if (legacyPath.endsWith("/")) {
    const extensionlessTwin = path.join(distPath, `${legacyPath.replace(/^\/|\/$/g, "")}.html`);
    if (canonicalOutFiles.has(path.resolve(extensionlessTwin))) {
      continue;
    }
  }

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, redirectHtml);
}

console.log(
  `[Prerender] Complete! Generated ${allRoutes.length + 1} static HTML pages with full SEO metadata, keywords, semantic HTML shells, FAQs, and JSON-LD schemas.`,
);
