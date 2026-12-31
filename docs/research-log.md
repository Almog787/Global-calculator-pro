# יומן מחקר, שילובים והחלטות — GlobalCalc Pro

> **קובץ חי ואחיד** שמרכז את מצב האתר, מאגרי GitHub שנבדקו/שולבו/נדחו, החלטות SEO ואבטחה, ומשימות פתוחות. כל שינוי משמעותי (שילוב מאגר, ביקורת טכנית או עדכון אסטרטגיית SEO) מתווסף לכאן כדי למנוע כפילויות ולשמור הקשר רציף בין שיחות.

**עודכן לאחרונה:** `2026-12-31`

---

## 1. תמונת מצב עדכנית של האתר

| מדד | ערך מאומת |
| :--- | :--- |
| מחשבונים פעילים | **88** (מסונכרנים בין קבצים, רישום ו־6 שפות) |
| שפות פעילות | `en`, `he`, `es`, `fr`, `ar`, `ru` |
| כתובות ב־`sitemap.xml` | **71** (`mode=focused` — Tier 1 ב־`en`/`he`, ללא `/guides/*` וללא `/suggest`) |
| דפי HTML סטטיים (Prerender) | **875** (כולל **311** קובצי `noindex`/הפניה סטטיים) |
| בדיקות יחידה | **52 קבצים / 362 טסטים** (`tsc`, `eslint`, `vitest`) |
| משקל PWA Precache (`dist/sw.js`) | **16 קבצים / ~1,244 KiB** (צומצם מ־261 קבצים / ~16 MB) |
| חולשות `high`/`critical` ב־`npm audit` | **0** |
| מותג מאוחד | `GlobalCalc Pro` (ללא שינוי `metadata.json`) |

---

## 2. מאגרי GitHub וחבילות — משולב מול מדולג

### שולבו (2026-12-28 עד 2026-12-30)

| תאריך | מאגר / חבילה | שימוש באתר | אסטרטגיית טעינה |
| :--- | :--- | :--- | :--- |
| `2026-12-28` | `hopding/pdf-lib` (`pdf-lib`) | `pdf-toolkit` (מיזוג, פיצול, מילוי טפסים וחותמת מים בדפדפן) | צ׳אנק נפרד |
| `2026-12-28` | `mebjas/html5-qrcode` (`html5-qrcode`) | סורק QR וברקודים ממצלמה/תמונה | צ׳אנק נפרד |
| `2026-12-28` | `libphonenumber-js`, `eu-vat-rates-data`, `sql.js`, `qrcode` | `phone-formatter`, `vat`, `sqlite-csv-explorer`, `qr-poster-studio` | מודולרי / WASM במטמון דינמי |
| `2026-12-29` | `ggaabe/rrule-temporal` + `temporal-polyfill` + `@lbd-sh/date-tz` | `timezone-meeting-planner` (אזורים, DST, `.ics` חוזר RFC 5545) | צ׳אנק נפרד |
| `2026-12-29` | `pieroxy/lz-string` (`lz-string`) | קישורי שיתוף מצב קצרים `?z=` עם הגנת `noindex` | משותף קל־משקל |
| `2026-12-29` | `syllable` | `readability-analyzer` (Flesch, Fog, SMOG, זמני קריאה) | צ׳אנק נפרד |
| `2026-12-29` | `diff-match-patch` | `text-diff-tool` (השוואת טקסט וקוד פרטית) | צ׳אנק נפרד |
| `2026-12-30` | `turfjs/turf` (מודולרי: `@turf/area`, `bbox`, `buffer`, `centroid`, `distance`, `helpers`, `length`) | `geo-area-distance` (שטח מגרש/פוליגון, היקף, חיץ ו־GeoJSON) | צ׳אנק נפרד (ללא מונולית) |
| `2026-12-30` | `mwgg/Airports` *(תת־מאגר נבחר של 48 שדות תעופה)* + `@turf/distance` | `flight-distance-calculator` (מרחק, רוח סילון, הפרש שעות, CO₂) | ~5 KB בלבד במקום 10 MB |
| `2026-12-30` | `Stuk/jszip` (`jszip`) | `src/lib/export/zipBundle.ts` + כפתור `ZIP Pack` + מנוע `.xlsx` OOXML (`xlsxCore.ts`) | צ׳אנק משותף עצל (~96 KB) |
| `2026-12-30` | `naptha/tesseract.js` (`tesseract.js`) | `image-ocr-reader` + `receiptParser.ts` (חילוץ סכומים/תאריכים/אימיילים) | טעינה עצלה בלחיצה (`await import()`) |
| `2026-12-30` | `tonejs/tone.js` (`tone`) | שדרוג `fft-instrument-tuner` (מטרונום BPM ונגינת אקורדים) | טעינה עצלה בלחיצה (`await import()`) |
| `2026-12-30` | `6tail/lunar-typescript` (`lunar-typescript`) | `lunar-zodiac-calendar` (לוח סיני ירחי דו־כיווני, מזלות, יסודות, 24 תקופות שמש) | צ׳אנק נפרד |

### נדחו / הוסרו בכוונה

| תאריך | מאגר / חבילה | סיבה |
| :--- | :--- | :--- |
| `2026-12-30` | `datasets/population` | הימנעות מ־CSV שמתיישן, רעש ב־GitHub Actions ודפי מדינה דלים שפוגעים ב־SEO |
| `2026-12-30` | קובץ `airports.json` המלא (~10 MB) | היה מכביד על Vite/PWA; הוחלף ב־48 מוקדי טיסה מרכזיים (~5 KB) |
| `2026-12-30` | `xlsx` (SheetJS ב־npm) | הוסר בגלל חולשת `high` (Prototype Pollution / ReDoS ללא תיקון ב־npm) |
| `2026-12-30` | `exceljs` | נבדק והוסר כי גרר `unzipper` (`high` Zip Slip); הוחלף ב־OOXML טהור על `JSZip` (0 חולשות) |

---

## 3. החלטות SEO, ביצועים, אנליטיקס ואבטחה

- **אשכולות קישור פנימי (`src/config/seoFocus.json`):** `financeVat` נשמר טהור לעמודי כסף; כל הכלים הטכניים/גרפיים/GIS/OCR ממוקמים ב־`proDevTools`.
- **`noindex` ממוקד בלבד:** מוחל רק על דפי כינוי (`aliases`), `404`, ודפי שיתוף עם `?z=` — מחשבונים משניים נשארים מאונדקסים לזנב ארוך.
- **תאריכי `<lastmod>` אמיתיים:** שליפה מ־`git log -1 --format=%cs` ב־CI (`fetch-depth: 0`) ועדכון ידני לליבה ב־`seoFocus.json`.
- **אחידות מותג ו־Schema (`2026-12-30`):** איחוד `GlobalCalc Pro` ב־`index.html`, `prerender.js`, `AllCalculators.tsx` ו־`README.md`; `Organization.logo` עודכן ל־`ImageObject` רסטרי (`icon-512.jpg`, 512×512); הוספו `og:image:width/height` (1200×630); הוסרו `SearchAction` ו־`meta name="keywords"`.
- **מדידה נקייה (`2026-12-30`):** הוסרה טעינה כפולה של `gtag.js` (`G-VBS74DCCQ8`) כך ש־`GTM-P88SNBVB` הוא הטוען היחיד ב־`index.html`.
- **אופטימיזציית מדיה ו־PWA (`2026-12-30` / `2026-12-31`):** נוצרו אייקוני PNG חדים (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) וכן `icon-maskable-512.png` (עם שוליים בטוחים על `#2563eb`) למניפסט ו־Workbox. `icon-512.jpg` נשאר עבור `Organization.logo` (`ImageObject`). `og-image.jpg` (93 KB), `hero-proposal-1.jpg` (63 KB).
- **ביקורת HTML עומק מלאה (`2026-12-31` — 8 ממצאים נבדקו מול הקוד המקומי):**
  - **תוקנו אמיתיים:** (1) `scripts/prerender.js` הוקשח עם `throw new Error` במקום `catch` שקט; (2) `scripts/update-readme.js` הועבר לקריאה ישירה מ־`src/data/calculators.ts` (תוקן קישור שבור `packing3d-planner` → `packing-3d-planner`, תוקנה כותרת `data-recipe-studio`, הוחלפו כל מופעי `Global Calc Pro` ב־`GlobalCalc Pro`, ועודכן תיאור OOXML טהור על `JSZip`); (3) 7 חבילות `@types/*` הועברו ל־`devDependencies` ב־`package.json` (`googleapis` נשאר ב־`dependencies` עבור `seo-post-deploy.yml`); (4) אייקוני PWA PNG + `maskable`; (5) `purchasing-power` סווג מחדש מ־`lifestyle` → `finance`.
  - **אזעקות שווא / כבר תוקנו לפני כן:** `canonical /en` מול הפניה (תקין מקומית: `/` הוא הקנוני ו־`/en/*` מפנה), ייצוא `xlsx` (מומש ללא חולשות דרך `xlsxCore.ts` על `JSZip`), כפילות GTM/`gtag.js` ו־`og:image` (הוסרה קודם), ו־`dist/` כבר מופיע ב־`.gitignore`.
- **אבטחת אקסל (`2026-12-30`):** `src/lib/export/xlsxCore.ts` כולל הגנת CWE-1236 (Formula Injection), חסימת `__proto__`/`constructor`/`prototype`, חסימת `.xls` בינארי ישן, ומגבלת פתיחה של 50 MB נגד Zip Bomb.
- **תקינות CI/Actions (`2026-12-30`):** כל 4 ה־workflows (`deploy.yml`, `qa.yml`, `seo-post-deploy.yml`, `main-maintenance.yml`) תקינים על Node 22, `npm ci --dry-run` עובר, ו־`update-exchange-rates.js` משתמש ב־`[skip ci]`.
- **בדיקת הפניות ו־GSC חיה (`2026-12-31`):**
  - **תוקן מקומית:** הוסף מערך `redirects` מלא (`301`) ל־`vercel.json` ול־`firebase.json` (כולל `/en`, `/en/all`, `/en/*`, `/all`, `.html`, `/pension`, `/capital-gains`, וכתובות הבלוג הישנות) כדי שלא יחזירו 404 או Soft 404; והושלמו הנתיבים החסרים (`/pension`, `/capital-gains`, `/about/`, `/contact/` וכו') ב־`legacyRedirectMap` ב־`scripts/prerender.js` עבור GitHub Pages.
  - **כבר תקין מקומית (הפער נובע מגרסה ישנה באוויר):** `index.html` ו־`dist/index.html` כבר מגדירים `canonical: https://globalcalcpro.com/`, `BreadcrumbList` של Home מצביע ל־`https://globalcalcpro.com/` (לא `/en/all`), אין `SearchAction`, ואין `global-preloader` ריק.
  - **נדרש ב־GSC (ידני):** לבדוק `פעולות ידניות` ו־`הסרות` (Removals), לצפות בצילום מסך של `הצגת הדף שנסרק`, לבדוק `sc-domain:globalcalcpro.com`, ולדחוף את הקומיט הנוכחי כדי להחליף את הגרסה הישנה שעדיין רצה באוויר.
- **תיקוני HTML מרונדר ומיקוד נושאי (`2026-12-31`):**
  - בוטלה כפילות שם המותג ב־`<title>` (`SEO.tsx`, `prerender.js`, `Footer.tsx`, `en.json` — הכל מאוחד ל־`GlobalCalc Pro`).
  - מטבע ברירת המחדל בעמוד הבית הותאם לשפה (`$` ו־`$350,000` באנגלית, `€` ו־`€300,000` בספרדית/צרפתית, `₪` ו־`₪1,200,000` בעברית).
  - הוסרו 5 הקישורים החיצוניים הלא קשורים של PCB/SPICE (`Tracespace`, `KiCanvas`, `Qucs-S`, `Repath Sim`, `PCB ReTrace`) מ־`Footer.tsx`.
  - שורת `Popular:` ב־Hero ו־`meta description` / `keywords` הוחזרו לליבת המוצר (`Mortgage`, `Compound Interest`, `Net Salary`, `VAT`, `BMI`, `Unit Converter`).
  - תוקנה כפילות `id="header-search-input"` ב־`SearchBar.tsx` באמצעות `useId()`.
- **שכבת SEO סטטית מלאה ל־GitHub Pages (`2026-12-31`):**
  - `scripts/prerender.js`: כל כתובת `/en/*`, `/en`, `/en/all`, `/all` ו־`/{lang}/index.html` פולטת כעת גם קובץ `.html` וגם תואם `/index.html` עם `noindex, follow`, `<link rel="canonical">` מדויק ו־`meta http-equiv="refresh"` מוחלט. דפי `/suggest` (בכל 6 השפות + `/index.html`) ו־`404.html` מוגדרים `noindex, nofollow` כבר ב־HTML הסטטי.
  - `SEO.tsx`: הוחל `noindex, follow` דינמי בכל פרמטר שאילתה (`?calc=`, `?category=`, `?mode=`, `?wa=`, `?embed=`, `?z=` וכו') תוך שמירה על `canonical` נקי; הוסר תג `meta name="keywords"` ו־`WebPage.keywords`.
  - `src/config/seoFocus.json` + `scripts/generate-sitemap.js`: הוגדר מצב `SITEMAP_MODE=focused` (ברירת מחדל להתאוששות) שממקד את `sitemap.xml` בעמודי הליבה (Tier 1 באנגלית ובעברית, ללא 300+ `/guides/*` וללא `/suggest`), עם אפשרות הרחבה מלאה דרך `SITEMAP_MODE=full`.
  - `scripts/verify-dist-seo.js`: הורחב לשער אוטומטי קשיח שבודק כפילות `id`, כפילות שם מותג ב־`<title>`, תיאורים גנריים, היעדר `/en/` ו־`/index.html`, היעדר קישורי PCB/SPICE, היעדר `₪` בעמוד הבית באנגלית, וכל קובצי ה־`noindex`/הפניה הסטטיים ב־`dist/`.
- **ממצאי סניפטים חיים ב־Google SERP (`2026-12-31`):**
  - 10 עמודים חיים כבר מאונדקסים (כולל `/`, `/salary-calculator`, `/calculators/currency-converter`, `/category/finance`, `/category/math`, `/he/calculators/goal-savings`, `/he/calculators/retirement-planner`).
  - **דליפת שמות אייקונים לאינדקס (`material-symbols-outlined`):** נוספו `aria-hidden="true"` ו־`translate="no"` לכל **89 האלמנטים** ב־22 קובצי `.tsx` (למשל `search`, `trending_up`, `check_circle`, `table_chart`, `verified_user`, `hub`, `calculate`), ונוסף שער אוטומטי ב־`verify-dist-seo.js` שמונע חזרה של הבעיה.
  - **איחוד סופיות מותג ו־`<title>`:** הוסרה סיומת `| GlobalCalcPro` (ללא רווח) מכל 6 השפות ב־`CarTcoCalculator.tsx`, והוקשח ה־regex ב־`SEO.tsx` לתפוס `GlobalCalcPro`/`Global Calc Pro`/`Global Calculator Pro` וכן מפריד `-` בלי לייצר כותרת כפולה.
  - **ספירת קטגוריית `finance`:** דינמית מול הרישום (`23` מחשבוני `finance`, `11` ב־`math`, סה״כ `88`). כתובות `?category=` כבר מפעילות `noindex, follow` ו־`canonical` נקי.
- **סבב השלמת אחידות SEO מקיף (`2026-12-31`):**
  - `src/data/calculators.ts` + `scripts/prerender.js` + `src/components/SEO.tsx` + `src/components/SEO.test.ts`: תוקנו 6 סיומות `| GlobalCalcPro` שנשארו ב־`car-tco-calculator`, הוקשח ניקוי שמות מותג וסיומת `- Calculator Library`, וסונכרן `SEO.test.ts` ל־`GlobalCalc Pro` ולוגו `icon-512.jpg`.
  - `index.html` + `metadata.json` + `scripts/prerender.js`: תיאור עמוד הבית קוצר ל־157 תווים ממוקדים בהתאמה מלאה ל־`src/locales/en.json`, ועודכן שלד ה־HTML המקדים (`nav` + `h1` + `p`) להתמקד ב־Mortgage, Compound Interest, Net Salary, VAT, BMI ו־Unit Converter.
  - `src/components/SearchBar.tsx` + `src/App.tsx`: הוגדרו מזהי `id` ייחודיים מפורשים (`header-search-input-desktop` ו־`header-search-input-mobile`) וסודרו תגיות החיפוש הפופולריות בכל 6 השפות לפי סדר מחשבוני הדגל.
  - `scripts/prerender.js`: נוסף `rel="nofollow"` ל־16 קישורי התרחישים הפרמטריים (`?principal=...`, `?amount=...`) כדי למנוע זחילת כפילויות query-string.
  - `scripts/generate-sitemap.js`: נוספה תמיכה ב־`SITEMAP_MODE=tier1` ככינוי ל־`focused`.
  - `scripts/verify-dist-seo.js`: הוקשחו שערי הרגרסיה ב־`dist/` לבדיקת וריאנטים שגויים של שם המותג, סריקת `material-symbols-outlined` גם ב־HTML הבנוי, ואיסור פרמטרי שאילתה (למעט `rel="nofollow"`) או סלאש סופי ב־`hreflang`, `BreadcrumbList` וקישורים פנימיים.
  - אימות מלא: `npm test` (`52/52` קבצים, `362/362` בדיקות), `npm run build` (`875` דפים סטטיים), `npm run verify:seo` (`71` כתובות `sitemap` + `311` קובצי `noindex`/הפניה — `0` שגיאות), ו־`npm run fabric:check -- --strict` (`status=clean | blockers=0 | drift=0`).
- **שלב 1 מתוך 2 — תיקון שורש Scaled Content וחותמות תאריך אמינות (`2026-12-31`):**
  - זוהה המקור המדויק בדוח האבחון: `src/data/eeatAttribution.json` הדביק מתודולוגיה קטגוריאלית שגויה (כמו `Spitzer/amortization` ב־`/salary-calculator` ו־`hospitality/intake/date-time delta` ב־`/calculators/purchasing-power`).
  - נוקו כל 6 תיאורי המתודולוגיה של הקטגוריות בכל 6 השפות (`he`, `en`, `es`, `fr`, `ar`, `ru`), ונוספה מפת `calculatorMethodologies` ייעודית ל־19 מחשבוני הדגל (`mortgage`, `salary`, `compound`, `purchasing-power`, `vat`, `currency-converter`, `bmi`, `bmr`, `pregnancy-calculator`, `age`, `tip`, `unit`, `car-tco-calculator`, `pdf-toolkit`, `color-contrast`, `retirement-planner`, `capital-gains-tax`, `investment-metrics`, `roi`).
  - `ExpertReviewBox.tsx` + `CalculatorGuide.tsx` + `CalculatorWrapper.tsx` + `AgeCalculator.tsx` + `UnitConverter.tsx` + `scripts/prerender.js`: מחוברים ל־`calcId` ולתאריך העדכון האמיתי מ־`seoFocus.json` (`getManualLastUpdated` / `resolveDateModified`) במקום תאריך הבנייה הנוכחי (`new Date()`), לסנכרון מלא בין HTML גלוי, `JSON-LD dateModified` ו־`sitemap.xml`.
  - נעילת רגרסיה קבועה: נוספו בדיקות `eeat-seal` ב־`scripts/verify-dist-seo.js` ו־`src/lib/seo/prerender.test.ts` שמונעות דליפת `Spitzer`, `hospitality`, `date-time delta`, `Naegele`, `Mifflin-St Jeor` או `Peltier` לדפים לא קשורים.

- **שלב 2 מתוך 2 — ניקוי המאגר ואיחוד תוכנית השקה (`2026-12-31`):**
  - **קבצים שהוסרו (אפס הפניות בקוד/בדיקות/workflows):**
    - `public/apple-touch-icon.jpg` (הוחלף ב־`public/apple-touch-icon.png`)
    - `public/icon-192.jpg` (הוחלף ב־`public/icon-192.png`)
    - `GROWTH_PLAYBOOK.md` (מדריך ישן מהתקופה שלפני התאוששות האינדקס; הסעיפים הפעילים מוזגו לכאן)
    - `.github/REPO_SEO_GUIDE.md` (מדריך מיושן עם `82 calculators` ו־`Global Calc Pro`)
  - **סונכרנו:** `.github/repository-metadata.json` (`88 calculators`) ו־`.github/ISSUE_TEMPLATE/feature_request.md` (`GlobalCalc Pro`).
  - **נשמרו בכוונה (נמצאו בשימוש פעיל):** `public/icon-512.jpg` (`Organization.logo`), כל תמונות `public/images/*` (`AllCalculators.tsx`), `public/fonts/*`, `public/wasm/sql-wasm.wasm`, `public/ads.txt`, `public/robots.txt`, `public/llms.txt`, `public/llms-full.txt`, `public/data/rates.json`, `public/291ae546ee464af38e99c3e29a626ab7.txt` (IndexNow), `CONTRIBUTING.md`, `firebase.json`, `vercel.json`, `tailwind.config.js`, `postcss.config.js`, ו־`.github/workflows/README.md`.

---

## 4. פתוח למעקב חיצוני (שלב 2 מחוץ למאגר)

> פעולות הדורשות גישה חיצונית לחשבונות GitHub / Cloudflare / GSC / Blogspot ואינן ניתנות להרצה מתוך הקוד:

1. **Git Push & Deploy:** לדחוף את הקומיט ל־GitHub Pages כדי שהדומיין החי `globalcalcpro.com` יריץ את שלב 1, שלב 2 ו־`sitemap.xml` הממוקד (71 כתובות).
2. **Cloudflare Cache & אימות 301 חי:** לבצע `Purge Everything` ולאמת ב־`httpstatus.io` שהפניות הקצה מחזירות `301` נקי על `/en/*`, `/fr/index.html`, `/he/` וסלאש סופי.
3. **הסרת נתיב לא קשור ב־GSC (במידה ומופיע תחת `globalcalcpro.com`):** לבקש הסרה זמנית רק עבור כתובות לא רצויות תחת `globalcalcpro.com` עצמו (כגון `/2026/04/08/hormuz-strait-iran-global-economy/`). הערה: **`globalcalcpro.blogspot.com` אינו חלק מהנכס ואינו בבעלות המשתמש — זהו אתר אחר עצמאי** ואין לבצע לגביו שום פעולה.
4. **Google Search Console (`sc-domain:globalcalcpro.com`):**
   - לבדוק `פעולות ידניות` ו־`הסרות`, להגיש מחדש את `https://globalcalcpro.com/sitemap.xml` (71 כתובות Tier 1), ולוודא `Success` ללא שגיאות.
   - לבקש אינדוקס ממוקד ל־10 עמודי דגל בלבד (אחד ביום/בסבבים קטנים): `/`, `/he/all`, `/he/mortgage-calculator`, `/he/salary-calculator`, `/he/calculators/purchase-appreciation-tax`, `/he/calculators/severance-pay`, `/he/calculators/stock-options-rsu`, `/calculators/vat`, `/calculators/investment-metrics`, `/calculators/color-contrast`.
5. **השוואת Bing Webmaster Tools / IndexNow ומוניטור GTM:** לבדוק אינדוקס מקביל ב־Bing (`seo-post-deploy.yml` שולח IndexNow אוטומטית) ולוודא ש־GA4 (`G-VBS74DCCQ8`) מדווח פעם אחת בתוך `GTM-P88SNBVB`.
6. **GitHub Authority & הרחבה הדרגתית:** לוודא ששדה `Website` במאגר מכוון ל־`https://globalcalcpro.com`, להשיג 3–5 אזכורים/קישורים חיצוניים אותנטיים מקהילות פיננסים/נדל״ן/מפתחים, ולהמתין 2–4 שבועות של עלייה בחשיפות לפני החזרת `SITEMAP_MODE=full`.
7. **מוצר / רפקטור (אופציונלי עתידי):** הגדרת `GOOGLE_SERVICE_ACCOUNT_KEY` (אופציונלי להרצה ידנית של `google-indexing`), לוקליזציה ישראלית עמוקה יותר, העברת מילוני `COPY` מקומיים (`PdfToolkit.tsx`, `PregnancyCalculator.tsx`) למערכת i18n, הפעלת שותפויות/AdSense (`src/config/monetization.ts`) רק אחרי ~50–100 קליקים אורגניים ליום, ושקילת `noindex` ל־`demo-canvas-studio`.

---

## 5. נוהל עדכון הקובץ

בכל מחקר חדש, בדיקת אתר או שילוב ספרייה:
1. לבדוק בסעיף 2 שמאגר/חבילה לא שולבו או נדחו בעבר.
2. לעדכן את טבלת המצב (סעיף 1) אם השתנה מספר המחשבונים, הבדיקות או ה־SEO.
3. להוסיף שורה חדשה עם תאריך מדויק בפורמט `YYYY-MM-DD`, סיבת החלטה ואסטרטגיית טעינה.
4. להעביר פריטים שהושלמו מסעיף 4 לסעיף 3.
