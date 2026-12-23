# GitHub Actions Workflows Map (Unified, Zero-Duplication Architecture)

כל 9 ה-Workflows בריפוזיטורי מאוחדים ללא כפילויות ושומרים על בידוד מלא בין ענף **`test`** לענף **`main`** / **`master`**, כך שעבודה על `test` לעולם אינה מפעילה פריסה או עדכון אינדקס בפרודקשן.

## Workflows משותפים (ללא שכפול בין `test` ל-`main`)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `ci-verify.yml` | שער בדיקה אחוד: `prepare:main:check` (בענף `test`), `tsc`, `eslint`, `vitest`, `fabric:check`, `build`, `verify:seo`, ו-`lychee` — ניתן גם לשימוש חוזר (`workflow_call`) | `push` ל-`test`, `pull_request` ל-`test`/`main`/`master`, ידנית, או נקרא ע"י `deploy.yml` |
| `e2e.yml` | בדיקות Playwright E2E אחודות עם בחירת דפדפן (`Desktop-Chrome` / `Mobile-Chrome` / `Mobile-Safari` / `all`) | אוטומטי ב-`push`/`pull_request` ל-`test`, וידנית ב-`test`/`main`/`master` |

## ענף `test` (הכנה ומיזוג בטוח ל-`main`)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `prepare-main-pr.yml` | בדיקת פער מול `origin/main`, סימולציית קונפליקטים (`merge-tree`), בידוד אקשנים, אימות IndexNow ופתיחה/עדכון PR ל-`main`. ב-PR מדלג אוטומטית על בדיקות שכבר רצות ב-`ci-verify.yml`! | `pull_request` מ-`test` ל-`main`/`master`, או ידנית מ-`test` (`check-only` / `sync-and-check` / `open-pr`) |

## ענף `main` / `master` (פרודקשן, תחזוקה ו-SEO)

| קובץ | תפקיד | מתי רץ? |
| :--- | :--- | :--- |
| `deploy.yml` | קורא ישירות ל-`ci-verify.yml` (ללא הרצת בדיקות כפולה!) ומעלה את אותו `dist` מאומת ל-GitHub Pages (`Deploy static content to Pages`) | `push` ל-`main`/`master` או ידנית מ-`main`/`master` |
| `main-fabric-repair.yml` | ביקורת מארג שבועית + תיקונים בטוחים (`fabric:fix`). מריץ אימות חוזר ופותח PR יחיד (`chore/main-fabric-repair`) **רק** אם נמצאו שינויים בפועל | שבועי (שני 04:00 UTC) או ידנית מ-`main`/`master` |
| `indexnow.yml` | שליחת URLs שהשתנו ל-IndexNow (Bing/Yandex/Naver) | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `sitemap-ping.yml` | בדיקת תקינות `sitemap.xml` ו-`robots.txt` חיים | לאחר `deploy.yml` ירוק על `main`/`master` או ידנית |
| `google-indexing.yml` | עדכון מכסת Google Indexing API (200 ביום, סיבוב batches אוטומטי) | `schedule` יומי, לאחר `deploy.yml`, או ידנית מ-`main`/`master` |
| `repomix-snapshot.yml` | יצירת Snapshot של הקוד באמצעות Repomix | ידנית מ-`main`/`master` |

## תהליך מומלץ למיזוג מענף `test` ל-`main`

1. **בדיקה מקומית (אופציונלי):**
   ```bash
   npm run prepare:main:check      # מהיר: פער מול origin/main, קונפליקטים, בידוד אקשנים ו-IndexNow
   npm run prepare:main -- --sync  # מיזוג origin/main לתוך test + הרצת QA/Build/SEO מלאים
   npm run prepare:main            # אימות מוכנות מלא לפני PR
   ```
2. **ב-GitHub Actions:**
   - הפעל את **`Test Branch: Prepare & Sync Check for main`** על `test`:
     - `check-only` — דוח מוכנות מלא ללא שינוי קוד.
     - `sync-and-check` — ממזג את `origin/main` אל `test`, מאמת ודוחף **רק ל-`test`** אם הכל ירוק.
     - `open-pr` — פותח/מעדכן PR מסודר מ-`test` ל-`main` עם דוח מוכנות.
   - מרגע שנפתח ה-PR:
     - `ci-verify.yml` מריץ את **כל** בדיקות הקוד, הבנייה, ה-SEO, ה-Fabric והקישורים **פעם אחת בלבד**.
     - `prepare-main-pr.yml` מריץ רק בדיקת git/קונפליקטים/בידוד קלה (~10 שניות, ללא `npm install` כפול).
   - לאחר מיזוג ל-`main`: `deploy.yml` קורא ל-`ci-verify.yml` פעם אחת ומעלה ל-Pages, ואז מופעלים שרשורי ה-SEO.
