# GitHub Actions Workflows Map (`main`)

כל 9 ה-Workflows בריפוזיטורי מוגדרים לעבודה ישירה ומסונכרנת מול ענף **`main`** (או **`master`**), עם אימות חבילות תקני מול `package-lock.json` (`npm ci`).

## רשימת Workflows פעילים (9 קבצים)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | QA מלא (`npm test`, `fabric:check`, `build`, `verify:seo`) ופריסה ל-GitHub Pages (`Deploy static content to Pages`) | `push` ל-`main`/`master` או ידנית |
| `qa.yml` | שער חסימה במקביל ל-PR (`tsc`, `lint`, `vitest`, `fabric:check`, `build`, `verify:seo`, `lychee`) | `pull_request` ל-`main`/`master` או ידנית |
| `main-fabric-repair.yml` | ביקורת מארג שבועית (`fabric:fix`: סנכרון `package-lock.json`, `sitemap.xml`, `README.md`) ופתיחת PR מתגלגל (`chore/main-fabric-repair`) **רק** כשיש שינויים | שבועי (שני 04:00 UTC) או ידנית |
| `update-exchange-rates.yml` | עדכון יומי של `public/data/rates.json` מ-`fawazahmed0/exchange-api` (פיאט, קריפטו ומתכות) עם גיבוי fallback | יומי (`05:15 UTC`) או ידנית |
| `e2e.yml` | בדיקות Playwright E2E ידניות (`Desktop-Chrome` / `Mobile-Chrome` / `Mobile-Safari` / `all`) | ידנית מ-`main`/`master` |
| `indexnow.yml` | שליחת URLs שהשתנו ל-IndexNow (Bing/Yandex/Naver) | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `sitemap-ping.yml` | בדיקת תקינות `sitemap.xml` ו-`robots.txt` חיים | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `google-indexing.yml` | עדכון מכסת Google Indexing API (200 ביום, סיבוב batches אוטומטי) | `schedule` יומי, לאחר `deploy.yml`, או ידנית |
| `repomix-snapshot.yml` | יצירת Snapshot של הקוד באמצעות Repomix | ידנית מ-`main`/`master` |

## פקודות אימות ותחזוקה מקומיות

```bash
npm test                     # tsc --noEmit + eslint + vitest
npm run fabric:check         # ביקורת מארג, workflows, IndexNow ו-package-lock.json
npm run fabric:fix           # סנכרון אוטומטי של package-lock.json, sitemap.xml ו-README.md
npm run build                # בניית הפרודקשן + sitemap + prerender
npm run verify:seo           # אימות canonical, hreflang, JSON-LD, noindex וקישורים פנימיים
```
