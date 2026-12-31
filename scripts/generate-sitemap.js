import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const calculatorsPath = path.resolve("src/data/calculators.ts");
const content = fs.readFileSync(calculatorsPath, "utf8");

// Parse canonical calculator id -> path map directly from calculators.ts
const calcArrMatch = /export const calculators[^=]*=\s*(\[[\s\S]*?^\];)/m.exec(content);
if (!calcArrMatch) {
  throw new Error("[generate-sitemap] Could not locate calculators array in src/data/calculators.ts");
}
const calculatorsList = new Function(`return ${calcArrMatch[1].replace(/;$/, "")}`)();
const idToPath = new Map(calculatorsList.map((c) => [c.id, c.path]));
const dynamicPaths = calculatorsList.map((c) => c.path);

// Predefined general public-index paths (excluding /suggest and root redirects)
const staticPaths = [
  "/all",
  "/percentage-finder",
  "/compound-interest",
  "/mortgage-calculator",
  "/unit-converter",
  "/bmi-calculator",
  "/tip-calculator",
  "/salary-calculator",
  "/age-calculator",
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
  "/widgets",
];

const nichePagesPath = path.resolve("src/data/programmaticNichePages.json");
const nichePages = fs.existsSync(nichePagesPath)
  ? JSON.parse(fs.readFileSync(nichePagesPath, "utf8"))
  : [];
const nichePaths = nichePages.map((p) => `/guides/${p.slug}`);

const allLanguages = ["en", "he", "es", "fr", "ar", "ru"];
const baseUrl = "https://globalcalcpro.com";

// Load seoFocus.json (phased recovery mode, excludePaths, manual dates)
const seoFocusPath = path.resolve("src/config/seoFocus.json");
const seoFocus = fs.existsSync(seoFocusPath)
  ? JSON.parse(fs.readFileSync(seoFocusPath, "utf8"))
  : { manualLastUpdated: { default: "2026-04-30" } };
const manualDates = seoFocus.manualLastUpdated || {};
const FALLBACK_DATE = manualDates.default || "2026-04-30";
const excludePaths = new Set(seoFocus.sitemap?.excludePaths || ["/suggest"]);
const rawSitemapMode = (process.env.SITEMAP_MODE || seoFocus.sitemap?.mode || "focused").toLowerCase();
const sitemapMode = rawSitemapMode === "tier1" ? "focused" : rawSitemapMode;
const activeLanguages =
  sitemapMode === "full"
    ? allLanguages
    : (seoFocus.sitemap?.focusedLangs || ["en", "he"]).filter((l) => allLanguages.includes(l));

function collectTier1Paths(lang) {
  const clusters = seoFocus.tier1?.[lang] || {};
  const tierPaths = new Set(staticPaths);
  for (const ids of Object.values(clusters)) {
    if (!Array.isArray(ids)) continue;
    for (const id of ids) {
      const p = idToPath.get(id);
      if (p) tierPaths.add(p);
    }
  }
  return Array.from(tierPaths).filter((p) => !excludePaths.has(p));
}

const fullRawPaths = Array.from(new Set([...staticPaths, ...dynamicPaths, ...nichePaths])).filter(
  (p) => !excludePaths.has(p),
);

const gitDateCache = new Map();
function getGitLastMod(relFilePath, fallbackKey) {
  const cacheKey = `${relFilePath}::${fallbackKey || ""}`;
  if (gitDateCache.has(cacheKey)) return gitDateCache.get(cacheKey);
  let date = (fallbackKey && manualDates[fallbackKey]) || FALLBACK_DATE;
  if (fs.existsSync(".git") && fs.existsSync(relFilePath)) {
    try {
      const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", relFilePath], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(out)) {
        date = out;
      }
    } catch {
      // keep manual fallback date for CI/shallow clones
    }
  }
  gitDateCache.set(cacheKey, date);
  return date;
}

const staticFileMap = {
  "/all": { file: "src/pages/AllCalculators.tsx", key: "home" },
  "/widgets": { file: "src/pages/WidgetsHub.tsx", key: "widgets" },
  "/about": { file: "src/pages/AboutUs.tsx", key: "default" },
  "/contact": { file: "src/pages/ContactUs.tsx", key: "default" },
  "/privacy-policy": { file: "src/pages/PrivacyPolicy.tsx", key: "default" },
  "/terms-of-service": { file: "src/pages/TermsOfService.tsx", key: "default" },
};

const pathToFocusKey = {
  "/mortgage-calculator": "mortgage",
  "/salary-calculator": "salary",
  "/compound-interest": "compound",
  "/unit-converter": "unit",
};

function resolveLastModForPath(p) {
  if (staticFileMap[p]) {
    return getGitLastMod(staticFileMap[p].file, staticFileMap[p].key);
  }
  if (p.startsWith("/category/")) return getGitLastMod("src/data/categoryHubs.ts", "default");
  if (p.startsWith("/guides/")) return getGitLastMod("src/data/programmaticNichePages.json", "default");
  const slug = p.replace(/^\/calculators\//, "").replace(/^\//, "");
  const focusKey = pathToFocusKey[p] || slug;
  const pascal = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
  const calcFile = `src/pages/calculators/${pascal}.tsx`;
  if (fs.existsSync(calcFile)) return getGitLastMod(calcFile, focusKey);
  return getGitLastMod("src/data/calculators.ts", focusKey);
}

function buildLocalizedUrl(lang, p) {
  if (lang === "en") {
    return p === "/" || p === "/all" ? `${baseUrl}/` : `${baseUrl}${p}`;
  }
  return `${baseUrl}/${lang}${p}`;
}

const urlEntries = [];

for (const lang of activeLanguages) {
  const pathsForLang = sitemapMode === "full" ? fullRawPaths : collectTier1Paths(lang);
  for (const p of pathsForLang) {
    const loc = buildLocalizedUrl(lang, p);
    const lastmod = resolveLastModForPath(p);

    let hreflangLinks = "";
    for (const altLang of allLanguages) {
      hreflangLinks += `\n    <xhtml:link rel="alternate" hreflang="${altLang}" href="${buildLocalizedUrl(altLang, p)}"/>`;
    }
    const xDefaultUrl = buildLocalizedUrl("en", p);
    hreflangLinks += `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${xDefaultUrl}"/>`;

    urlEntries.push(`  <url>
    <loc>${loc}</loc>${hreflangLinks}
    <lastmod>${lastmod}</lastmod>
  </url>`);
  }
}

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;

fs.writeFileSync(path.resolve("public/sitemap.xml"), sitemapContent);
console.log(
  `Generated sitemap (mode=${sitemapMode}, langs=${activeLanguages.join(",")}) with ${urlEntries.length} canonical URLs.`,
);
