import fs from "fs";
import path from "path";

const distDir = path.resolve("dist");
const sitemapPath = path.resolve("public/sitemap.xml");
const seoFocusPath = path.resolve("src/config/seoFocus.json");

if (!fs.existsSync(distDir) || !fs.existsSync(sitemapPath)) {
  console.error("Error: dist/ or public/sitemap.xml not found. Run npm run build first.");
  process.exit(1);
}

const sitemap = fs.readFileSync(sitemapPath, "utf8");
const locMatches = [...sitemap.matchAll(/<loc>(https:\/\/globalcalcpro\.com([^<]*))<\/loc>/g)];
const seoFocus = fs.existsSync(seoFocusPath)
  ? JSON.parse(fs.readFileSync(seoFocusPath, "utf8"))
  : {};
const sitemapMode = (process.env.SITEMAP_MODE || seoFocus.sitemap?.mode || "focused").toLowerCase();

const errors = [];
const resolvedPaths = new Set();

function distPathExists(href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean || !clean.startsWith("/")) return true;
  if (resolvedPaths.has(clean)) return true;

  const rel = clean.replace(/^\//, "");
  const candidates = [
    path.join(distDir, rel),
    path.join(distDir, `${rel}.html`),
    path.join(distDir, rel, "index.html"),
  ];
  const exists = candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
  if (exists) resolvedPaths.add(clean);
  return exists;
}

function urlToDistFile(fullUrl) {
  const relPath = fullUrl.replace("https://globalcalcpro.com", "").replace(/^\//, "");
  return relPath === "" ? path.join(distDir, "index.html") : path.join(distDir, `${relPath}.html`);
}

function extractVisibleTextLength(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const source = bodyMatch ? bodyMatch[1] : html;
  const stripped = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return stripped.length;
}

function findDuplicateIds(html) {
  const seen = new Set();
  const dups = [];
  for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
    const id = m[1];
    if (seen.has(id)) dups.push(id);
    seen.add(id);
  }
  return dups;
}

function walkHtmlFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtmlFiles(full, acc);
    else if (entry.name.endsWith(".html")) acc.push(full);
  }
  return acc;
}

const seenTitles = new Map();
const seenDescs = new Map();
const seenFeatureLists = new Map();
const expectedHreflangs = ["en", "he", "es", "fr", "ar", "ru", "x-default"];
const sitemapLocSet = new Set(locMatches.map((m) => m[1]));
const pageHreflangMap = new Map();

// Guard against invalid URLs inside sitemap.xml itself
for (const m of locMatches) {
  const fullUrl = m[1];
  const rel = m[2];
  if (rel === "/en" || rel === "/en/" || rel.startsWith("/en/")) {
    errors.push(`Sitemap contains /en/ URL: ${fullUrl}`);
  }
  if (rel.includes("/index.html") || rel.includes("?")) {
    errors.push(`Sitemap contains index.html or query param: ${fullUrl}`);
  }
  if (rel !== "/" && rel.endsWith("/")) {
    errors.push(`Sitemap contains trailing-slash URL: ${fullUrl}`);
  }
}

for (const m of locMatches) {
  const fullUrl = m[1];
  const relPath = m[2].replace(/^\//, "");
  const isRootHome = relPath === "";
  const langMatch = relPath.match(/^(he|es|fr|ar|ru)(\/|$)/);
  const lang = langMatch ? langMatch[1] : "en";
  const unlocalizedRelPath = relPath.replace(/^(he|es|fr|ar|ru)\//, "");
  const expectedDir = lang === "he" || lang === "ar" ? "rtl" : "ltr";
  const htmlFile = isRootHome ? path.join(distDir, "index.html") : path.join(distDir, `${relPath}.html`);
  const indexFile = isRootHome ? null : path.join(distDir, relPath, "index.html");

  if (!fs.existsSync(htmlFile)) {
    errors.push(`Missing prerendered HTML for sitemap URL: ${htmlFile}`);
    continue;
  }
  if (indexFile && fs.existsSync(indexFile)) {
    errors.push(`Trailing-slash directory conflict exists for sitemap URL: ${relPath}/index.html`);
  }

  const html = fs.readFileSync(htmlFile, "utf8");

  // 1. Check html lang and dir
  const htmlTagMatch = html.match(/<html\s+lang="([^"]*)"\s+dir="([^"]*)"/i);
  if (!htmlTagMatch || htmlTagMatch[1] !== lang || htmlTagMatch[2] !== expectedDir) {
    errors.push(`HTML lang/dir mismatch on ${relPath}: got lang="${htmlTagMatch?.[1]}" dir="${htmlTagMatch?.[2]}", expected lang="${lang}" dir="${expectedDir}"`);
  }

  // 2. Duplicate DOM ids
  const dupIds = findDuplicateIds(html);
  if (dupIds.length > 0) {
    errors.push(`Duplicate HTML id attribute(s) on ${relPath || "/"}: ${[...new Set(dupIds)].join(", ")}`);
  }

  // 3. No PCB & SPICE links / off-topic footer clutter
  if (/PCB &amp; SPICE|PCB & SPICE|tracespace\.io|kicanvas\.org|qucs-s-web|repath-sim|pcb-retrace/i.test(html)) {
    errors.push(`Off-topic PCB/SPICE reference found on ${relPath || "/"}`);
  }

  // 4. English homepage must never leak ILS shekel symbol
  if (isRootHome && html.includes("₪")) {
    errors.push(`English homepage dist/index.html contains Israeli Shekel symbol (₪)`);
  }

  // 5. Check exactly 1 canonical matching fullUrl and zero query params / /en/ / /index.html
  const canonicalMatches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/gi)];
  if (canonicalMatches.length !== 1 || canonicalMatches[0][1] !== fullUrl) {
    errors.push(`Canonical issue on ${relPath}: count=${canonicalMatches.length}, href="${canonicalMatches[0]?.[1]}", expected="${fullUrl}"`);
  }
  const canonicalVal = canonicalMatches[0]?.[1] || "";
  if (canonicalVal.includes("?") || canonicalVal.includes("/en/") || canonicalVal.includes("/index.html")) {
    errors.push(`Invalid canonical URL on ${relPath}: "${canonicalVal}"`);
  }
  const ogUrlMatch = html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i);
  if (ogUrlMatch?.[1]?.includes("?")) {
    errors.push(`og:url contains query params on ${relPath}: "${ogUrlMatch[1]}"`);
  }
  if (ogUrlMatch?.[1] && ogUrlMatch[1] !== fullUrl) {
    errors.push(`og:url mismatch on ${relPath}: got "${ogUrlMatch[1]}", expected "${fullUrl}"`);
  }
  if (/http-equiv="refresh"|window\.location\.replace/i.test(html)) {
    errors.push(`Sitemap URL ${relPath} contains redirect directive (meta refresh or location.replace)!`);
  }

  // 6. Check all 7 hreflang tags (en, he, es, fr, ar, ru, x-default) with no duplicates & valid prerendered targets
  const hreflangMatches = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"/gi)];
  const foundLangs = hreflangMatches.map((x) => x[1]);
  const alternateUrls = new Map();
  for (const x of hreflangMatches) {
    const targetUrl = x[2];
    alternateUrls.set(x[1], targetUrl);
    if (targetUrl.includes("/en/") || targetUrl.includes("/index.html") || targetUrl.includes("?") || (targetUrl !== "https://globalcalcpro.com/" && targetUrl.endsWith("/"))) {
      errors.push(`Hreflang "${x[1]}" on ${relPath} contains invalid URL format: "${targetUrl}"`);
    }
    if (sitemapMode === "full" && !sitemapLocSet.has(targetUrl)) {
      errors.push(`Hreflang "${x[1]}" on ${relPath} targets non-sitemap URL: "${targetUrl}"`);
    } else if (!fs.existsSync(urlToDistFile(targetUrl))) {
      errors.push(`Hreflang "${x[1]}" on ${relPath} targets missing prerendered HTML: "${targetUrl}"`);
    }
  }
  pageHreflangMap.set(fullUrl, alternateUrls);

  for (const reqLang of expectedHreflangs) {
    const occurrences = foundLangs.filter((l) => l === reqLang).length;
    if (occurrences !== 1) {
      errors.push(`Hreflang "${reqLang}" count=${occurrences} on ${relPath} (expected 1)`);
    }
  }
  const xDefaultMatch = hreflangMatches.find((x) => x[1] === "x-default");
  if ((isRootHome || unlocalizedRelPath === "all") && xDefaultMatch?.[2] !== "https://globalcalcpro.com/") {
    errors.push(`Inconsistent x-default on ${relPath}: got "${xDefaultMatch?.[2]}", expected "https://globalcalcpro.com/"`);
  }

  // 7. Check unique non-empty title (no double brand!) & non-generic meta description >= 50 chars
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].trim() : "";
  if (!titleText || titleText.length < 10) {
    errors.push(`Missing or too short <title> on ${relPath}: "${titleText}"`);
  } else if (seenTitles.has(titleText)) {
    errors.push(`Duplicate <title> "${titleText}" on ${relPath} (also on ${seenTitles.get(titleText)})`);
  } else {
    seenTitles.set(titleText, relPath);
  }
  const brandMatches = titleText.match(/Global\s*Calc(?:ulator)?\s*Pro/gi) || [];
  if (brandMatches.length > 1) {
    errors.push(`Duplicate brand name in <title> (${brandMatches.length}x) on ${relPath || "/"}: "${titleText}"`);
  }
  if (brandMatches.some((b) => b !== "GlobalCalc Pro")) {
    errors.push(`Non-standard brand variant in <title> on ${relPath || "/"}: "${titleText}"`);
  }
  if (/Calculator Library\s*[-–|]\s*Global/i.test(titleText) && unlocalizedRelPath !== "all" && !isRootHome) {
    errors.push(`Unexpected "Calculator Library" brand suffix in <title> on ${relPath}: "${titleText}"`);
  }

  const descMatches = [...html.matchAll(/<meta\s+name="description"\s+content="([^"]*)"/gi)];
  if (descMatches.length !== 1) {
    errors.push(`Expected 1 meta description on ${relPath}, found ${descMatches.length}`);
  } else {
    const descText = descMatches[0][1].trim();
    if (descText.length < 50) {
      errors.push(`Meta description too short (${descText.length} chars) on ${relPath}: "${descText}"`);
    } else if (/Free online .+ for precise calculations/i.test(descText)) {
      errors.push(`Generic placeholder meta description on ${relPath}: "${descText}"`);
    } else if (seenDescs.has(descText)) {
      errors.push(`Duplicate meta description on ${relPath} (also on ${seenDescs.get(descText)})`);
    } else {
      seenDescs.set(descText, relPath);
    }
  }

  // 8. Ensure indexable sitemap pages are NOT noindex / noarchive / nocache / nosnippet
  if (/content="[^"]*(noindex|noarchive|nocache|nosnippet)/i.test(html)) {
    errors.push(`Sitemap URL ${relPath} contains restrictive directive (noindex/noarchive/nocache/nosnippet)!`);
  }

  // 9. Check visible <h1>, prerendered body text (>= 200 chars), and crawlable <a href> before JS
  if (!/<h1\b[^>]*>[\s\S]+?<\/h1>/i.test(html)) {
    errors.push(`Missing visible <h1> in prerendered HTML: ${relPath}`);
  }
  const visibleLen = extractVisibleTextLength(html);
  if (visibleLen < 200) {
    errors.push(`Prerendered HTML body text too thin (${visibleLen} chars < 200) on ${relPath}`);
  }
  const anchorMatches = [...html.matchAll(/<a\s+[^>]*href="([^"]+)"/gi)];
  if (anchorMatches.length < 1) {
    errors.push(`Missing crawlable <a href> links in prerendered HTML: ${relPath}`);
  }

  // 10. Check JSON-LD schemas
  const ldMatches = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length !== 1) {
    errors.push(`Expected 1 JSON-LD script on ${relPath}, found ${ldMatches.length}`);
  } else {
    try {
      const json = JSON.parse(ldMatches[0][1]);
      const graph = json["@graph"] || [];
      const types = graph.map((x) => x["@type"]);
      const isGuide = unlocalizedRelPath.startsWith("guides/");
      const isCalc =
        !isRootHome &&
        !isGuide &&
        unlocalizedRelPath !== "all" &&
        !unlocalizedRelPath.startsWith("category/") &&
        unlocalizedRelPath !== "widgets" &&
        unlocalizedRelPath !== "about" &&
        unlocalizedRelPath !== "contact" &&
        unlocalizedRelPath !== "privacy-policy" &&
        unlocalizedRelPath !== "terms-of-service" &&
        unlocalizedRelPath !== "suggest";
      if ((isCalc || isGuide) && !types.includes("FAQPage")) {
        errors.push(`Route missing FAQPage JSON-LD: ${relPath}`);
      }
      if ((unlocalizedRelPath === "privacy-policy" || unlocalizedRelPath === "terms-of-service") && types.includes("WebApplication")) {
        errors.push(`Legal page should not emit WebApplication schema: ${relPath}`);
      }
      const breadcrumbNode = graph.find((x) => x["@type"] === "BreadcrumbList");
      for (const item of breadcrumbNode?.itemListElement || []) {
        if (
          typeof item.item === "string" &&
          (item.item.includes("/en/") ||
            item.item.includes("/index.html") ||
            item.item.includes("?") ||
            (item.item !== "https://globalcalcpro.com/" && item.item.endsWith("/")))
        ) {
          errors.push(`BreadcrumbList item contains invalid URL on ${relPath || "/"}: "${item.item}"`);
        }
      }
      const webApp = graph.find((x) => x["@type"] === "WebApplication");
      if (webApp) {
        if (!webApp.license || !webApp.license.endsWith("/terms-of-service")) {
          errors.push(`WebApplication missing valid license URL on ${relPath}`);
        }
        if (webApp.applicationCategory === "CalculatorApplication" || webApp.applicationCategory === "UtilityApplication") {
          errors.push(`WebApplication uses unsupported applicationCategory "${webApp.applicationCategory}" on ${relPath}`);
        }
        if (isCalc) {
          if (!Array.isArray(webApp.featureList) || webApp.featureList.length < 3) {
            errors.push(`WebApplication missing calculator-specific featureList (>=3 items) on ${relPath}`);
          } else {
            const featureKey = `${lang}:${webApp.featureList.join("|")}`;
            if (seenFeatureLists.has(featureKey)) {
              errors.push(`Duplicate featureList between ${relPath} and ${seenFeatureLists.get(featureKey)}`);
            } else {
              seenFeatureLists.set(featureKey, relPath);
            }
          }
        }
      }
      if (isCalc) {
        if (/Is the .+ accurate and private\?/i.test(html) || /האם החישוב ב-.+ מדויק ושומר על פרטיות/.test(html)) {
          errors.push(`Calculator route still contains generic fallback FAQ on ${relPath}`);
        }
        if (!html.includes('data-section="eeat-seal"')) {
          errors.push(`Calculator route missing static E-E-A-T attribution seal on ${relPath}`);
        } else {
          const eeatMatch = html.match(/<section[^>]*data-section="eeat-seal"[^>]*>([\s\S]*?)<\/section>/i);
          const eeatText = eeatMatch ? eeatMatch[1] : "";
          const isMortgageLike = /mortgage|auto-loan|refinance/i.test(unlocalizedRelPath);
          const isTipLike = /tip-calculator/i.test(unlocalizedRelPath);
          const isAgeOrDateLike = /age-calculator|date-difference/i.test(unlocalizedRelPath);
          const isPregnancyLike = /pregnancy-calculator/i.test(unlocalizedRelPath);
          const isBmrLike = /\/bmr$|fitness-macros/i.test(unlocalizedRelPath);
          const isPeltierLike = /peltier/i.test(unlocalizedRelPath);
          if (!isMortgageLike && /Spitzer|amortization models|לוחות סילוקין תקניים \(שפיצר/i.test(eeatText)) {
            errors.push(`Mismatched mortgage/Spitzer methodology leaked into eeat-seal on ${relPath}`);
          }
          if (!isTipLike && /hospitality benchmarks|תקני אירוח/i.test(eeatText)) {
            errors.push(`Mismatched hospitality methodology leaked into eeat-seal on ${relPath}`);
          }
          if (!isAgeOrDateLike && /date-time delta/i.test(eeatText)) {
            errors.push(`Mismatched date-time delta methodology leaked into eeat-seal on ${relPath}`);
          }
          if (!isPregnancyLike && /Naegele|כלל נייגלה/i.test(eeatText)) {
            errors.push(`Mismatched pregnancy/Naegele methodology leaked into eeat-seal on ${relPath}`);
          }
          if (!isBmrLike && /Mifflin-St Jeor/i.test(eeatText)) {
            errors.push(`Mismatched BMR/Mifflin-St Jeor methodology leaked into eeat-seal on ${relPath}`);
          }
          if (!isPeltierLike && /Peltier/i.test(eeatText)) {
            errors.push(`Mismatched Peltier methodology leaked into eeat-seal on ${relPath}`);
          }
        }
        if (!html.includes('data-section="comparison"')) {
          errors.push(`Calculator route missing cross-calculator comparison matrix on ${relPath}`);
        }
        const benchmarkRoutes = [
          "mortgage-calculator",
          "compound-interest",
          "salary-calculator",
          "bmi-calculator",
          "percentage-finder",
          "calculators/retirement-planner",
          "calculators/vat",
          "calculators/auto-loan",
          "calculators/credit-card-payoff",
        ];
        if (benchmarkRoutes.some((r) => unlocalizedRelPath === r) && (!html.includes('data-section="benchmark-table"') || !html.includes("<table"))) {
          errors.push(`Benchmark-enabled route missing static benchmark <table> on ${relPath}`);
        }
        if (
          (unlocalizedRelPath === "mortgage-calculator" ||
            unlocalizedRelPath === "compound-interest" ||
            unlocalizedRelPath === "salary-calculator") &&
          !html.includes('data-section="programmatic-scenarios"')
        ) {
          errors.push(`Scenario-enabled route missing static programmatic scenarios on ${relPath}`);
        }
      }
    } catch (e) {
      errors.push(`Invalid JSON-LD on ${relPath}: ${e.message}`);
    }
  }

  // 11. Check internal links (existence + never link to redirecting legacy paths / /index.html / followable query strings)
  for (const linkMatch of html.matchAll(/<a\s+[^>]*href="([^"]*)"[^>]*>/gi)) {
    const fullTag = linkMatch[0];
    const href = linkMatch[1];
    const isNofollow = /\brel="[^"]*\bnofollow\b[^"]*"/i.test(fullTag);
    if (href.startsWith("/") && !href.startsWith("//") && !distPathExists(href)) {
      errors.push(`Broken internal link "${href}" inside ${relPath}.html`);
    }
    if (
      href === "/all" ||
      href === "/en" ||
      href === "/en/" ||
      href.startsWith("/en/") ||
      href.includes("/index.html") ||
      (href.startsWith("/") && href.includes("?") && !isNofollow) ||
      (href.startsWith("/") && href !== "/" && href.endsWith("/")) ||
      /^\/(he|es|fr|ar|ru)\/?$/.test(href)
    ) {
      errors.push(`Internal link points to redirecting, followable query-param, trailing-slash, or /index.html URL "${href}" inside ${relPath || "index"}.html`);
    }
  }

  // 12. Check built HTML does not contain unhidden Material Symbols icons
  for (const im of html.matchAll(/<span(\s+(?:(?!>)[\s\S])*?material-symbols-outlined(?:(?!>)[\s\S])*?)>/gi)) {
    const attrs = im[1];
    if (!/\baria-hidden="true"/i.test(attrs) || !/\btranslate="no"/i.test(attrs)) {
      errors.push(`Built HTML Material Symbols icon missing aria-hidden="true" or translate="no" on ${relPath || "/"}`);
    }
  }
}

// Check static noindex, nofollow pages (/404.html, /suggest.html, /suggest/index.html, /{lang}/suggest*)
let noindexStubCount = 0;
const h404Path = path.join(distDir, "404.html");
if (!fs.existsSync(h404Path)) {
  errors.push("Missing dist/404.html");
} else {
  const h404 = fs.readFileSync(h404Path, "utf8");
  if (!/content="noindex,\s*nofollow"/i.test(h404) || h404.includes('content="index,')) {
    errors.push("dist/404.html must be strictly noindex, nofollow");
  }
  if (h404.includes('rel="canonical"')) {
    errors.push("dist/404.html must not contain a canonical link");
  }
  if (h404.includes('property="og:url"') || h404.includes('href="/all"')) {
    errors.push("dist/404.html must not leak homepage og:url or link to redirecting /all");
  }
  noindexStubCount++;
}

for (const suggestRel of [
  "suggest.html",
  "suggest/index.html",
  ...["he", "es", "fr", "ar", "ru"].flatMap((l) => [`${l}/suggest.html`, `${l}/suggest/index.html`]),
]) {
  const full = path.join(distDir, suggestRel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing static noindex stub: dist/${suggestRel}`);
  } else {
    const html = fs.readFileSync(full, "utf8");
    if (!/content="noindex,\s*nofollow"/i.test(html) || html.includes('content="index,')) {
      errors.push(`dist/${suggestRel} must be strictly noindex, nofollow`);
    }
    noindexStubCount++;
  }
}

// Check EVERY file under dist/en/** plus dist/all.html, dist/all/index.html, dist/{lang}/index.html has static noindex + meta refresh + clean canonical
const enDir = path.join(distDir, "en");
const enRedirectFiles = fs.existsSync(enDir) ? walkHtmlFiles(enDir) : [];
const extraRedirectFiles = [
  path.join(distDir, "all.html"),
  path.join(distDir, "all", "index.html"),
  ...["he", "es", "fr", "ar", "ru"].map((l) => path.join(distDir, l, "index.html")),
];

for (const f of [...enRedirectFiles, ...extraRedirectFiles]) {
  const rel = path.relative(distDir, f);
  if (!fs.existsSync(f)) {
    errors.push(`Missing required redirect stub: dist/${rel}`);
    continue;
  }
  const html = fs.readFileSync(f, "utf8");
  if (!/name="robots"\s+content="noindex,\s*follow"/i.test(html)) {
    errors.push(`Redirect stub dist/${rel} missing static <meta name="robots" content="noindex, follow">`);
  }
  const refreshMatch = html.match(/http-equiv="refresh"\s+content="0;\s*url=([^"]+)"/i);
  if (!refreshMatch || !refreshMatch[1].startsWith("https://globalcalcpro.com/")) {
    errors.push(`Redirect stub dist/${rel} missing absolute meta refresh to clean canonical`);
  }
  const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canMatch || canMatch[1].includes("/en/") || canMatch[1].includes("/index.html")) {
    errors.push(`Redirect stub dist/${rel} missing valid clean <link rel="canonical">`);
  }
  if (refreshMatch && canMatch && refreshMatch[1] !== canMatch[1]) {
    errors.push(`Redirect stub dist/${rel} refresh URL (${refreshMatch[1]}) != canonical (${canMatch[1]})`);
  }
  noindexStubCount++;
}

// Check dist/robots.txt
const distRobotsPath = path.join(distDir, "robots.txt");
if (!fs.existsSync(distRobotsPath)) {
  errors.push("Missing dist/robots.txt");
} else {
  const robotsTxt = fs.readFileSync(distRobotsPath, "utf8");
  if (!robotsTxt.includes("sitemap.xml")) {
    errors.push("dist/robots.txt must reference sitemap.xml");
  }
}

// Check Workbox Service Worker does not hijack prerendered navigation with index.html
const swPath = path.join(distDir, "sw.js");
if (!fs.existsSync(swPath)) {
  errors.push("Missing dist/sw.js");
} else {
  const swJs = fs.readFileSync(swPath, "utf8");
  if (swJs.includes('createHandlerBoundToURL("index.html")') || swJs.includes('createHandlerBoundToURL("/index.html")')) {
    errors.push('dist/sw.js must not use createHandlerBoundToURL("index.html") navigation fallback (breaks prerendered HTML)');
  }
}

// Check hreflang symmetry directly from dist/ HTML (works identically in both focused & full sitemap modes)
for (const [sourceUrl, alternates] of pageHreflangMap.entries()) {
  for (const [altLang, targetUrl] of alternates.entries()) {
    if (altLang === "x-default") continue;
    let targetAlternates = pageHreflangMap.get(targetUrl);
    if (!targetAlternates) {
      const targetFile = urlToDistFile(targetUrl);
      if (fs.existsSync(targetFile)) {
        const targetHtml = fs.readFileSync(targetFile, "utf8");
        targetAlternates = new Map(
          [...targetHtml.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"/gi)].map((x) => [x[1], x[2]]),
        );
        pageHreflangMap.set(targetUrl, targetAlternates);
      }
    }
    if (!targetAlternates) {
      errors.push(`Hreflang symmetry broken: ${sourceUrl} -> ${targetUrl} missing in dist/`);
      continue;
    }
    if (![...targetAlternates.values()].includes(sourceUrl)) {
      errors.push(`Hreflang symmetry broken: ${targetUrl} does not link back to ${sourceUrl}`);
    }
  }
}

// Check JSX Material Symbols icons have aria-hidden="true" and translate="no" so icon ligature text never leaks into SERP snippets
function walkTsxFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsxFiles(full, acc);
    else if (entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx")) acc.push(full);
  }
  return acc;
}
for (const tsxFile of walkTsxFiles(path.resolve("src"))) {
  const src = fs.readFileSync(tsxFile, "utf8");
  for (const m of src.matchAll(/<span(\s+(?:(?!>)[\s\S])*?material-symbols-outlined(?:(?!>)[\s\S])*?)>/g)) {
    const attrs = m[1];
    if (!/\baria-hidden="true"/.test(attrs) || !/\btranslate="no"/.test(attrs)) {
      errors.push(`Material Symbols icon missing aria-hidden="true" or translate="no" in ${path.relative(process.cwd(), tsxFile)}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ SEO & Link Verification Failed (${errors.length} issues):`);
  errors.slice(0, 30).forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log(
  `✅ Verified ${locMatches.length} sitemap URLs (mode=${sitemapMode}) and ${noindexStubCount} static noindex/redirect stubs (zero duplicate IDs, zero double brands, clean canonicals, symmetric 7-hreflang matrix, no PCB/SPICE, no ₪ on EN root, sw.js & internal links) with 0 errors.`,
);
