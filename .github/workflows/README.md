# GitHub Actions Workflows Map (`test` vs `main`)

כל 11 ה-Workflows בריפוזיטורי מופרדים בצורה קשיחה בין ענף **`test`** (3 קבצים) לענף **`main`** / **`master`** (8 קבצים), כך שעבודה על `test` לעולם לא מפעילה פריסה או עדכון אינדקס בפרודקשן.
כל תהליכי ה-CI מסונכרנים מול `package-lock.json` (`npm ci` תקני).

## ענף `test` (פיתוח, בדיקות והכנה ל-`main` — 3 קבצים)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `test-ci.yml` | בידוד אקשנים (`prepare:main:check`), `tsc`, `eslint`, `vitest`, `fabric:check`, `build`, `verify:seo`, ו-`lychee` | `push`/`pull_request` ל-`test` או ידנית מ-`test` |
| `test-e2e.yml` | בדיקות Playwright E2E על ענף `test` (`Desktop-Chrome` / `Mobile-Chrome` / `Mobile-Safari` / `all`) | `push`/`pull_request` ל-`test` או ידנית מ-`test` |
| `prepare-main-pr.yml` | התאמת `test` מול `main`, בדיקת קונפליקטים (`merge-tree`), ביקורת אקשנים/IndexNow/lockfile, ופתיחה/עדכון PR ל-`main` | `pull_request` מ-`test` ל-`main`/`master` (ללא שכפול `qa.yml`), או ידנית מ-`test` |

## ענף `main` / `master` (פרודקשן, תחזוקה ו-SEO — 8 קבצים)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | QA מלא (`npm test`, `fabric:check`, `build`, `verify:seo`) ופריסה ל-GitHub Pages (`Deploy static content to Pages`) | `push` ל-`main`/`master` או ידנית מ-`main`/`master` |
| `qa.yml` | שער חסימה במקביל ל-PR (`tsc`, `lint`, `vitest`, `fabric:check`, `build`, `verify:seo`, `lychee`) | `pull_request` ל-`main`/`master` או ידנית מ-`main`/`master` |
| `main-fabric-repair.yml` | ביקורת מארג שבועית (`fabric:fix`: סנכרון `package-lock.json`, `sitemap.xml`, `README.md`) ופתיחת PR מתגלגל (`chore/main-fabric-repair`) **רק** כשיש שינויים | שבועי (שני 04:00 UTC) או ידנית מ-`main`/`master` |
| `e2e.yml` | בדיקות Playwright E2E ידניות על `main`/`master` | ידנית מ-`main`/`master` |
| `indexnow.yml` | שליחת URLs שהשתנו ל-IndexNow (Bing/Yandex/Naver) | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `sitemap-ping.yml` | בדיקת תקינות `sitemap.xml` ו-`robots.txt` חיים | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `google-indexing.yml` | עדכון מכסת Google Indexing API (200 ביום, סיבוב batches אוטומטי) | `schedule` יומי, לאחר `deploy.yml`, או ידנית מ-`main`/`master` |
| `repomix-snapshot.yml` | יצירת Snapshot של הקוד באמצעות Repomix | ידנית מ-`main`/`master` |

## תהליך מומלץ למיזוג מענף `test` ל-`main`

1. **בדיקה וסנכרון lockfile מקומית:**
   ```bash
   npm run fabric:fix             # מסנכרן package-lock.json, sitemap.xml ו-README.md לפי הצורך
   npm run prepare:main:check     # מהיר: פער מול origin/main, קונפליקטים, בידוד אקשנים, lockfile ו-IndexNow
   npm run prepare:main -- --sync # מיזוג origin/main לתוך test + הרצת QA/Build/SEO מלאים
   ```
2. **ב-GitHub Actions:**
   - הפעל את **`Test Branch: Prepare & Sync Check for main`** על ענף `test` (`check-only` / `sync-and-check` / `open-pr`).
   - לאחר פתיחת ה-PR, `qa.yml` אוכף את שערי האיכות החוסמים לפני מיזוג, ו-`prepare-main-pr.yml` מפיק דוח מוכנות ללא הרצת התקנה ובדיקות כפולה.
