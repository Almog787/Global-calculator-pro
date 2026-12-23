# GitHub Actions Workflows Map (`test` vs `main`)

כל ה-Workflows בריפוזיטורי מופרדים בצורה קשיחה בין ענף **`test`** לענף **`main`** / **`master`**, כך שדחיפות ועבודה בענף `test` לעולם לא מפעילות פריסה או עדכון אינדקס בפרודקשן.

## ענף `test` (פיתוח, בדיקות והכנה ל-`main`)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `test-ci.yml` | בדיקת `tsc`, `eslint`, `vitest`, `build`, `verify:seo`, קישורים שבורים (`lychee`) ובידוד אקשנים | `push`/`pull_request` ל-`test` או ידנית מ-`test` |
| `test-e2e.yml` | בדיקות Playwright E2E על ענף `test` (Chromium / WebKit / Mobile) | `push`/`pull_request` ל-`test` או ידנית מ-`test` |
| `prepare-main-pr.yml` | התאמת `test` מול `main`, בדיקת קונפליקטים (dry-run או sync), ביקורת אקשנים/IndexNow, ופתיחה/עדכון בטוח של PR ל-`main` (ללא דחיפה ישירה ל-`main`) | PR מ-`test` ל-`main` או ידנית (`workflow_dispatch`) מ-`test` |

## ענף `main` / `master` (פרודקשן ו-SEO)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | פריסה ל-GitHub Pages (`Deploy static content to Pages`) | `push` ל-`main`/`master` או ידנית מ-`main`/`master` |
| `qa.yml` | QA מלא + בדיקת Fabric (`fabric:check`) + `lychee` על `main`/`master` | `push`/`pull_request` ל-`main`/`master` או ידנית מ-`main`/`master` |
| `main-fabric-repair.yml` | ביקורת מארג אוטומטית + תיקונים בטוחים (`fabric:fix`) ופתיחת/עדכון PR תיקון ל-`main` | `push` ל-`main`/`master`, שבועי (שני 04:00 UTC), או ידנית מ-`main`/`master` |
| `e2e.yml` | בדיקות Playwright ידניות על `main`/`master` | ידנית מ-`main`/`master` |
| `indexnow.yml` | שליחת URLs שהשתנו ל-IndexNow (Bing/Yandex/Naver) | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `sitemap-ping.yml` | בדיקת תקינות sitemap ודיווח | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `google-indexing.yml` | עדכון מכסת Google Indexing API (200 ביום) | `schedule` יומי, לאחר `deploy.yml`, או ידנית מ-`main`/`master` |
| `repomix-snapshot.yml` | יצירת Snapshot של הקוד באמצעות Repomix | ידנית מ-`main`/`master` |

## תהליך מומלץ לפני בקשת דחיפה (PR) מ-`test` ל-`main`

1. **מקומית במחשב:**
   ```bash
   npm run prepare:main:check   # בדיקה מהירה: פער מול origin/main, קונפליקטים, בידוד אקשנים ו-IndexNow
   npm run prepare:main -- --sync  # מיזוג בטוח של origin/main לתוך test + הרצת QA/Build/SEO מלאים
   npm run prepare:main         # אימות מוכנות מלא לפני PR
   ```
2. **ב-GitHub Actions:**
   - הפעל את **`Test Branch: Prepare & Sync Check for main`** על ענף `test`:
     - `mode: check-only` — דוח מוכנות מלא ללא שינוי קוד.
     - `mode: sync-and-check` — ממזג את `origin/main` אל `test`, מריץ את כל הבדיקות ודוחף **רק ל-`test`** אם הכל עבר.
     - `mode: open-pr` — פותח או מעדכן Pull Request מסודר מ-`test` ל-`main` בצירוף דוח המוכנות.
