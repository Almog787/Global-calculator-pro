# GlobalCalc Pro — Growth, Indexing & Monetization Playbook

> Internal action guide (kept at repo root; **not** included in `sitemap.xml` or prerendered routes).

---

## 1. Google Search Console (GSC) Diagnostic Checklist (Do This First)

Since `site:globalcalcpro.com` previously returned zero indexed pages, diagnose **why** before publishing more calculators:

1. **Verify the Domain Property**:
   - Use **`sc-domain:globalcalcpro.com`** (DNS TXT verification), not only `https://www.globalcalcpro.com`.
   - Confirm non-`www` HTTPS (`https://globalcalcpro.com/`) is the single canonical origin with 301 redirects from `http://` and `www.`.
2. **Submit `https://globalcalcpro.com/sitemap.xml`**:
   - Confirm GSC reports **Success** and reads all canonical URLs with zero XML errors.
   - Do **not** add `priority` or `changefreq` — Google officially ignores both and relies on `<lastmod>` from real git commit dates (`scripts/generate-sitemap.js`).
3. **Inspect `Pages → Indexing` Status Breakdown**:
   - **`Indexed`**: Target first batch of Tier 1 Hebrew & English URLs.
   - **`Discovered – currently not indexed`**: Usually indicates crawl priority / lack of external signals (backlinks, brand searches, social traffic). Focus on section 3 below.
   - **`Crawled – currently not indexed`**: Indicates perceived thin/near-duplicate content. Focus on adding real worked examples, local tax constants, and unique FAQ answers on those specific URLs — **do not** blindly `noindex` legitimate calculators.
   - **`Duplicate without user-selected canonical` / `Alternate page with proper canonical tag`**: Verify that query parameters (`?embed=true`, `?amount=...`) never leak into canonical tags (automated check runs in `npm run verify:seo`).
4. **Check Manual Actions & Security Issues**:
   - Confirm zero manual actions and zero security warnings.
5. **Request Indexing (First 10 Priority URLs Only — 1/day batch)**:
   - `https://globalcalcpro.com/`
   - `https://globalcalcpro.com/he/all`
   - `https://globalcalcpro.com/he/mortgage-calculator`
   - `https://globalcalcpro.com/he/salary-calculator`
   - `https://globalcalcpro.com/he/calculators/purchase-appreciation-tax`
   - `https://globalcalcpro.com/he/calculators/severance-pay`
   - `https://globalcalcpro.com/he/calculators/stock-options-rsu`
   - `https://globalcalcpro.com/calculators/vat`
   - `https://globalcalcpro.com/calculators/investment-metrics`
   - `https://globalcalcpro.com/calculators/color-contrast`

---

## 2. Keeping Topical Authority Clean

- **Hebrew (`he`) Tier 1 Clusters** (`src/config/seoFocus.json`):
  1. `mortgageRealEstate` — משכנתא, יכולת החזר, קנייה מול שכירות, מחזור, מס רכישה/שבח
  2. `salaryEquityTax` — שכר נטו, עלות מעסיק, פיצויים, אופציות/RSU, רווחי הון, פרישה
  3. `businessVatCar` — מע"מ, הכנסת עצמאי, עלות רכב (TCO), ליסינג מול מימון
- **English (`en`) Tier 1 Clusters** (strictly separated to avoid topical dilution):
  1. `financeVat` — EU-27 VAT Calculator, Investment Metrics (NPV/IRR/XIRR/WACC/CAPM), Compound Interest, ROI, Currency Converter
  2. `proDevTools` — Color Contrast Lab (OKLCH/WCAG/APCA), SQLite/CSV Explorer (WASM), QR Poster Studio, Fitness Macros, Sun/Moon Calculator, Unit Converter
- **Secondary calculators remain indexed** for long-tail organic discovery; only true aliases/duplicates/WIP pages receive `noindex`.
- **Note on Israeli-specific pages & hreflang symmetry**: As long as `sitemap.xml` emits all 6 languages symmetrically, keep all reciprocal hreflang pairs intact (enforced by `scripts/verify-dist-seo.js`). If you ever decide to restrict Israeli-only tax pages to `he`/`en`, update `generate-sitemap.js`, `prerender.js`, and `verify-dist-seo.js` together in the same commit.

---

## 3. Ten Ready-to-Post Value-First Distribution Posts

Post these as genuinely helpful answers (never drop raw spammy links — show the numbers first, include the calculator as a verification tool):

1. **Israeli Real Estate / Mortgage Facebook Group (Hebrew)**
   > "בדקתי היום איך תוספת של 0.3% בריבית משפיעה על משכנתא של 1.2M ₪ ל-25 שנה — ההחזר החודשי משתנה בפחות מ-200 ₪ אבל העלות הכוללת לאורך התקופה קופצת בעשרות אלפי שקלים. הרמתי כאן מחשבון פתוח (ללא הרשמה וללא השארת פרטים) שאפשר להשוות בו שני תמהילים ולייצא לאקסל/PDF: `https://globalcalcpro.com/he/mortgage-calculator`"

2. **Israeli Hi-Tech / RSU & Salary Group (Hebrew)**
   > "למי שקיבל לאחרונה הצעת שכר שכוללת RSU או בונוס שנתי ומתלבט איך זה באמת מתורגם לנטו מול מס הכנסה וביטוח לאומי — ריכזתי שני כלים חינמיים שעובדים לגמרי בדפדפן (אפס שמירת נתונים): מחשבון שכר נטו ומחשבון RSU ואופציות: `https://globalcalcpro.com/he/calculators/stock-options-rsu`"

3. **Israeli Freelancers / Small Business Group (Hebrew)**
   > "צריכים לבדוק פורמט של מספר מע\"מ אירופי (VAT ID) לפני הוצאת חשבונית לחו\"ל, או לדעת מה שיעור המע\"מ הרשמי והמופחת ב-27 מדינות האיחוד? שדרגתי את מחשבון המע\"מ עם מאגר מעודכן לשנת 2026 שעובד גם אופליין: `https://globalcalcpro.com/he/calculators/vat`"

4. **Car Buyers / Leasing Community Israel (Hebrew)**
   > "ליסינג תפעולי מול קנייה במימון או מזומן — רוב ההשוואות שוכחות ירידת ערך, ביטוחים ואלטרנטיבת תשואה על ההון העצמי. כלי TCO פשוט להשוואת העלות האמיתית לחודש: `https://globalcalcpro.com/he/calculators/car-tco-calculator`"

5. **Severance / HR / Career Transition LinkedIn Post (Hebrew)**
   > "עוזבים מקום עבודה? חישוב מדויק של פיצויי פיטורים לפי סעיף 14 ותקרות הפטור יכול לחסוך הרבה אי-נעימות מול חשב השכר. שתפתי סימולטור חינמי ופרטי עם ייצוא ל-PDF: `https://globalcalcpro.com/he/calculators/severance-pay`"

6. **Reddit `r/ECommerce` / `r/freelance` (English)**
   > "I got tired of stale blog tables for EU VAT rates and quick VAT ID format checks, so I integrated the open-source `eu-vat-rates-data` dataset into a free, zero-signup client-side calculator covering all 27 EU member states (standard, reduced, super-reduced rates + offline format validation): `https://globalcalcpro.com/calculators/vat`"

7. **Reddit `r/financialmodelling` / `r/investing` (English)**
   > "Built a fast browser-based investment metrics calculator supporting NPV, IRR, XIRR (irregular cash flow dates), WACC, CAPM, CAGR, Rule of 72, and real inflation-adjusted return — with one-click branded PDF export and zero server uploads: `https://globalcalcpro.com/calculators/investment-metrics`"

8. **Frontend / Accessibility Community (X / Reddit `r/webdev` / `r/a11y`) (English)**
   > "If you design with OKLCH, here is a clean client-side color contrast lab supporting HEX/RGB/HSL/OKLAB/OKLCH conversion, WCAG 2.x AA/AAA ratios, APCA Lc scoring, auto-readable text picking, and 50–950 tonal scales: `https://globalcalcpro.com/calculators/color-contrast`"

9. **Developer Data Workflow Post (Hacker News Show HN / Dev.to) (English)**
   > "Query CSV, Excel, JSON, and SQLite databases directly in browser RAM using WebAssembly (`sql.js`) — zero uploads, instant SQL joins/aggregations: `https://globalcalcpro.com/calculators/sqlite-csv-explorer`"

10. **WordPress / Bloggers / Educators Outreach (English & Hebrew)**
    > "Looking for a free, responsive mortgage, VAT, BMI, or compound-interest calculator to embed in your article without popups or bloat? Pick light/dark theme, customize brand colors, and grab an iframe/React/WordPress snippet (branded `nofollow` attribution): `https://globalcalcpro.com/widgets`"

---

## 4. Safe Monetization Activation Checklist

1. **Right now (`adsenseEnabled: false`)**:
   - Zero ads are rendered and no CLS layout shifts occur.
   - Contextual CTA cards on Tier 1 pages route honestly to `/he/contact`, `/he/widgets`, or `/widgets`.
   - GA4/GTM tracks `cta_click`, `export_pdf`, `widget_copy_embed`, and `share_scenario_copy`.
2. **When traffic reaches ~50–100 targeted organic clicks/day**:
   - Replace internal `/he/contact` or `/widgets` links in `src/config/monetization.ts` with **real** approved partner / affiliate URLs (e.g., Israeli mortgage advisor lead form, FX/broker affiliate, accounting software affiliate).
   - Set `isExternalPartner: true` on any affiliate link so `rel="sponsored noopener noreferrer"` is automatically applied.
3. **AdSense Activation (only after organic traffic & AdSense site approval)**:
   - Keep `public/ads.txt` live.
   - Add the AdSense script only after approval and toggle `adsenseEnabled: true` in `src/config/monetization.ts` (fixed `reservedAdMinHeightPx: 250` prevents CLS).
4. **Embed Attribution Safety**:
   - All widget snippets (`iframe`, `React`, `WordPress`, `WebComponent`, `EmbedModal`, `WidgetsHub`) strictly output branded `GlobalCalc Pro` anchor text with `rel="nofollow noopener noreferrer"` to comply with Google link spam policies.
