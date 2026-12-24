# GitHub Actions Workflows Map (`main`)

כל 6 ה-Workflows בריפוזיטורי מאוחדים ומסונכרנים לעבודה ישירה מול ענף **`main`** (או **`master`**), ללא כפילויות ועם אימות חבילות תקני מול `package-lock.json` (`npm ci`).

## רשימת Workflows פעילים (6 קבצים)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | QA מלא (`npm test`, `fabric:check`, `build`, `verify:seo`) ופריסה ל-GitHub Pages (`cancel-in-progress: false`) | `push` ל-`main`/`master` או ידנית |
| `qa.yml` | שער חסימה במקביל ל-PR (`tsc`, `lint`, `vitest`, `fabric:check`, `build`, `verify:seo`, `lychee`) | `pull_request` ל-`main`/`master` או ידנית |
| `seo-post-deploy.yml` | מאחד את **IndexNow**, בדיקת **Sitemap** חיה ו־**Google Indexing API** (עם בחירת משימה ידנית) | לאחר `deploy.yml` ירוק על `main`/`master`, יומי (`06:00 UTC`), או ידנית |
| `main-maintenance.yml` | מאחד את עדכון שערי המט״ח היומי (`public/data/rates.json`) וביקורת המארג השבועית (`fabric:fix` + PR מתגלגל) | יומי (`05:15 UTC`), שבועי (שני `04:00 UTC`), או ידנית |
| `e2e.yml` | בדיקות Playwright E2E ידניות (`Desktop-Chrome` / `Mobile-Chrome` / `Mobile-Safari` / `all`) | ידנית מ-`main`/`master` |
| `repomix-snapshot.yml` | יצירת Snapshot של הקוד באמצעות Repomix | ידנית מ-`main`/`master` |

## פקודות אימות ותחזוקה מקומיות

```bash
npm test                     # tsc --noEmit + eslint + vitest
npm run fabric:check         # ביקורת מארג, workflows, IndexNow ו-package-lock.json
npm run fabric:fix           # סנכרון אוטומטי של package-lock.json, sitemap.xml ו-README.md
npm run update-rates         # רענון צילום שערי מט״ח, קריפטו ומתכות
npm run build                # בניית הפרודקשן + sitemap + prerender
npm run verify:seo           # אימות canonical, hreflang, JSON-LD, noindex וקישורים פנימיים
```
