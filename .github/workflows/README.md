# GitHub Actions Workflows Map (`main`)

כל 4 ה-Workflows הפעילים בריפוזיטורי מאוחדים ומסונכרנים לעבודה ישירה מול ענף **`main`** (או **`master`**), ללא כפילויות, ללא סנאפשוטים עודפים וללא הרצות cron מיותרות.

## רשימת Workflows פעילים (4 קבצים)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | QA מלא (`npm test`, `fabric:check`, `build`, `verify:seo`) ופריסה ל-GitHub Pages (`cancel-in-progress: false`) | `push` ל-`main`/`master` או ידנית |
| `qa.yml` | שער חסימה במקביל ל-PR (`tsc`, `lint`, `vitest`, `fabric:check`, `build`, `verify:seo`, `lychee`) | `pull_request` ל-`main`/`master` או ידנית |
| `seo-post-deploy.yml` | **IndexNow** ובדיקת **Sitemap/Robots** חיה אוטומטית לאחר פריסה; **Google Indexing API** הועבר להרצה ידנית בלבד | לאחר `deploy.yml` ירוק על `main`/`master`, או ידנית |
| `main-maintenance.yml` | עדכון שערי המט״ח היומי (`public/data/rates.json`) וביקורת המארג השבועית (`fabric:fix` + PR מתגלגל) | יומי (`05:15 UTC`), שבועי (שני `04:00 UTC`), או ידנית |

## פקודות אימות ותחזוקה מקומיות

```bash
npm test                     # tsc --noEmit + eslint + vitest
npm run test:e2e             # בדיקות Playwright E2E מקומיות
npm run fabric:check         # ביקורת מארג, workflows, IndexNow ו-package-lock.json
npm run fabric:fix           # סנכרון אוטומטי של package-lock.json, sitemap.xml ו-README.md
npm run update-rates         # רענון צילום שערי מט״ח, קריפטו ומתכות
npm run build                # בניית הפרודקשן + sitemap + prerender
npm run verify:seo           # אימות canonical, hreflang, JSON-LD, noindex וקישורים פנימיים
```
