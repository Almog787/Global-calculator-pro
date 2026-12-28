import fs from "fs";
import path from "path";

const distDir = path.resolve("dist");
const sitemapPath = path.resolve("public/sitemap.xml");

if (!fs.existsSync(distDir) || !fs.existsSync(sitemapPath)) {
  console.error("Error: dist/ or public/sitemap.xml not found. Run npm run build first.");
  process.exit(1);
}

const sitemap = fs.readFileSync(sitemapPath, "utf8");
const locMatches = [...sitemap.matchAll(/<loc>(https:\/\/globalcalcpro\.com([^<]*))<\/loc>/g)];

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

const seenTitles = new Map();
const seenDescs = new Map();
const seenFeatureLists = new Map();
const expectedHreflangs = ["en", "he", "es", "fr", "ar", "ru", "x-default"];
const sitemapLocSet = new Set(locMatches.map((m) => m[1]));
const pageHreflangMap = new Map();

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

  // 2. Check exactly 1 canonical matching fullUrl and zero query params in canonical / og:url
  const canonicalMatches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/gi)];
  if (canonicalMatches.length !== 1 || canonicalMatches[0][1] !== fullUrl) {
    errors.push(`Canonical issue on ${relPath}: count=${canonicalMatches.length}, href="${canonicalMatches[0]?.[1]}", expected="${fullUrl}"`);
  }
  if (canonicalMatches[0]?.[1]?.includes("?")) {
    errors.push(`Canonical URL contains query params on ${relPath}: "${canonicalMatches[0][1]}"`);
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

  // 3. Check all 7 hreflang tags (en, he, es, fr, ar, ru, x-default) with no duplicates & record for symmetry check
  const hreflangMatches = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"/gi)];
  const foundLangs = hreflangMatches.map((x) => x[1]);
  const alternateUrls = new Map();
  for (const x of hreflangMatches) {
    alternateUrls.set(x[1], x[2]);
    if (!sitemapLocSet.has(x[2])) {
      errors.push(`Hreflang "${x[1]}" on ${relPath} targets non-sitemap URL: "${x[2]}"`);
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

  // 4. Check unique non-empty title & meta description >= 50 chars
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].trim() : "";
  if (!titleText || titleText.length < 10) {
    errors.push(`Missing or too short <title> on ${relPath}: "${titleText}"`);
  } else if (seenTitles.has(titleText)) {
    errors.push(`Duplicate <title> "${titleText}" on ${relPath} (also on ${seenTitles.get(titleText)})`);
  } else {
    seenTitles.set(titleText, relPath);
  }

  const descMatches = [...html.matchAll(/<meta\s+name="description"\s+content="([^"]*)"/gi)];
  if (descMatches.length !== 1) {
    errors.push(`Expected 1 meta description on ${relPath}, found ${descMatches.length}`);
  } else {
    const descText = descMatches[0][1].trim();
    if (descText.length < 50) {
      errors.push(`Meta description too short (${descText.length} chars) on ${relPath}: "${descText}"`);
    } else if (seenDescs.has(descText)) {
      errors.push(`Duplicate meta description on ${relPath} (also on ${seenDescs.get(descText)})`);
    } else {
      seenDescs.set(descText, relPath);
    }
  }

  // 5. Ensure indexable sitemap pages are NOT noindex / noarchive / nocache / nosnippet
  if (/content="[^"]*(noindex|noarchive|nocache|nosnippet)/i.test(html)) {
    errors.push(`Sitemap URL ${relPath} contains restrictive directive (noindex/noarchive/nocache/nosnippet)!`);
  }

  // 6. Check visible <h1>, prerendered body text (>= 200 chars), and crawlable <a href> before JS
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

  // 7. Check JSON-LD schemas
  const ldMatches = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length !== 1) {
    errors.push(`Expected 1 JSON-LD script on ${relPath}, found ${ldMatches.length}`);
  } else {
    try {
      const json = JSON.parse(ldMatches[0][1]);
      const types = (json["@graph"] || []).map((x) => x["@type"]);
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
      const webApp = (json["@graph"] || []).find((x) => x["@type"] === "WebApplication");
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

  // 8. Check internal links (existence + never link to redirecting legacy paths)
  for (const linkMatch of html.matchAll(/<a\s+[^>]*href="([^"]*)"/gi)) {
    const href = linkMatch[1];
    if (href.startsWith("/") && !href.startsWith("//") && !distPathExists(href)) {
      errors.push(`Broken internal link "${href}" inside ${relPath}.html`);
    }
    if (
      href === "/all" ||
      href === "/en" ||
      href === "/en/" ||
      href.startsWith("/en/") ||
      /^\/(he|es|fr|ar|ru)\/?$/.test(href)
    ) {
      errors.push(`Internal link points to redirecting URL "${href}" inside ${relPath}.html`);
    }
  }
}

// Check noindex pages (/404.html, /suggest.html, /{lang}/suggest.html, and legacy hub redirects)
const h404Path = path.join(distDir, "404.html");
if (!fs.existsSync(h404Path)) {
  errors.push("Missing dist/404.html");
} else {
  const h404 = fs.readFileSync(h404Path, "utf8");
  if (!h404.includes("noindex") || h404.includes('content="index,')) {
    errors.push("dist/404.html must be strictly noindex and not index,follow");
  }
  if (h404.includes('rel="canonical"')) {
    errors.push("dist/404.html must not contain a canonical link");
  }
  if (h404.includes('property="og:url"') || h404.includes('href="/all"')) {
    errors.push("dist/404.html must not leak homepage og:url or link to redirecting /all");
  }
}

{
  const enSuggestPath = path.join(distDir, "suggest.html");
  if (fs.existsSync(enSuggestPath)) {
    const suggestHtml = fs.readFileSync(enSuggestPath, "utf8");
    if (!suggestHtml.includes("noindex") || suggestHtml.includes('content="index,')) {
      errors.push("dist/suggest.html must be strictly noindex and not index,follow");
    }
  }
  for (const legacyRootRedirect of [
    path.join(distDir, "en", "index.html"),
    path.join(distDir, "en", "all.html"),
    path.join(distDir, "all.html"),
  ]) {
    if (fs.existsSync(legacyRootRedirect)) {
      const html = fs.readFileSync(legacyRootRedirect, "utf8");
      if (!html.includes("noindex") || !html.includes("url=/")) {
        errors.push(`${path.relative(distDir, legacyRootRedirect)} must be a noindex redirect to /`);
      }
      if (html.includes('rel="canonical"')) {
        errors.push(`${path.relative(distDir, legacyRootRedirect)} mixes noindex with rel="canonical"`);
      }
    }
  }
}

for (const lang of ["he", "es", "fr", "ar", "ru"]) {
  const suggestPath = path.join(distDir, lang, "suggest.html");
  if (fs.existsSync(suggestPath)) {
    const suggestHtml = fs.readFileSync(suggestPath, "utf8");
    if (!suggestHtml.includes("noindex") || suggestHtml.includes('content="index,')) {
      errors.push(`dist/${lang}/suggest.html must be strictly noindex and not index,follow`);
    }
  }
  const langIndexPath = path.join(distDir, lang, "index.html");
  if (fs.existsSync(langIndexPath)) {
    const langIndexHtml = fs.readFileSync(langIndexPath, "utf8");
    if (!langIndexHtml.includes("noindex") || !langIndexHtml.includes(`url=/${lang}/all`)) {
      errors.push(`dist/${lang}/index.html must be a noindex redirect to /${lang}/all`);
    }
    if (langIndexHtml.includes('rel="canonical"')) {
      errors.push(`dist/${lang}/index.html mixes noindex with rel="canonical"`);
    }
  }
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

// Check hreflang symmetry (reciprocal return tags across every language cluster)
for (const [sourceUrl, alternates] of pageHreflangMap.entries()) {
  for (const [altLang, targetUrl] of alternates.entries()) {
    if (altLang === "x-default") continue;
    const targetAlternates = pageHreflangMap.get(targetUrl);
    if (!targetAlternates) {
      errors.push(`Hreflang symmetry broken: ${sourceUrl} -> ${targetUrl} missing in scanned pages`);
      continue;
    }
    const returnMatches = [...targetAlternates.values()].includes(sourceUrl);
    if (!returnMatches) {
      errors.push(`Hreflang symmetry broken: ${targetUrl} does not link back to ${sourceUrl}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ SEO & Link Verification Failed (${errors.length} issues):`);
  errors.slice(0, 25).forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log(
  `✅ Verified ${locMatches.length} sitemap URLs (unique titles/descriptions >=50 chars, clean canonicals, symmetric 7-hreflang matrix, >=200 char prerendered body + crawlable links, H1, JSON-LD, noindex guards, sw.js & internal links) with 0 errors.`,
);
