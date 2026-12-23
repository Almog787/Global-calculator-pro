# אפיון תיקון וסינכרון לענף `main`

## 1. רקע וסיבת השורש
1. שגיאת `npm ci` (`EUSAGE`) נגרמה בעבר עקב פער בין `package.json` ל-`package-lock.json` (חבילות כגון `@types/dompurify`, `dompurify`, `marked`, `roughjs`).
2. ניסיון לעקוף זאת ע"י שינוי שלב ההתקנה בארבעת קובצי ה-Workflow יצר קונפליקטים במיזוג מול ענף `main`:
   - `.github/workflows/deploy.yml`
   - `.github/workflows/qa.yml`
   - `.github/workflows/test-ci.yml`
   - `.github/workflows/test-e2e.yml`
3. ארבעת הקבצים הוחזרו בתיקייה זו לתבנית ההתקנה הסטנדרטית (`npm ci` כשקיים `package-lock.json`), ו-`package-lock.json` מסונכרן מול `package.json`.

## 2. אפיון ליישום בענף `main`

### א. סנכרון חבילות (Lockfile Integrity)
- שמירה על `package-lock.json` מסונכרן בכל שינוי תלויות (`npm install --package-lock-only --no-audit --no-fund`).
- בענף `main`, תהליך `main-fabric-repair.yml` מריץ `npm run fabric:fix`, שבודק ומסנכרן אוטומטית את `package-lock.json`, `public/sitemap.xml` ו-`README.md` ופותח PR תחזוקה מתגלגל בעת הצורך.

### ב. תצורת התקנה באקשנים (`deploy.yml`, `qa.yml`, `test-ci.yml`, `test-e2e.yml`)
- שלב התקנת התלויות הסטנדרטי:
  ```yaml
  - name: Install dependencies
    run: |
      if [ -f package-lock.json ]; then
        npm ci
      else
        npm install
      fi
  ```
- ב-`main` (אם נדרשת חסינות מול פער זמני ב-`lockfile` מבלי לעצור פריסות פרודקשן), ניתן להשתמש ב-`npm ci --prefer-offline --no-audit --no-fund || npm install --no-audit --no-fund` רק לאחר איחוד מסודר מ-`main`.

### ג. בידוד ענפים ובקרות איכות ב-`main`
1. **בידוד ענפים קשיח**:
   - `deploy.yml`, `qa.yml`, `main-fabric-repair.yml`, `indexnow.yml`, `google-indexing.yml`, `sitemap-ping.yml`, `e2e.yml`, `repomix-snapshot.yml` מופעלים אך ורק על `main` / `master`.
   - `test-ci.yml`, `test-e2e.yml`, `prepare-main-pr.yml` מופעלים אך ורק על `test`.
2. **שערי איכות מחייבים לפני/בזמן פריסה ל-`main`**:
   - `npm test` (`tsc --noEmit`, `eslint .`, `vitest run`)
   - `npm run build` (כולל `generate-sitemap.js`, `update-readme.js`, `vite build`, `prerender.js`)
   - `npm run verify:seo` (אימות כתובות canonical באנגלית ללא `/en`, תגיות `hreflang`, `robots`, ו-JSON-LD)
   - `npm run fabric:check` (אימות עקביות Workflows, מפתח `IndexNow`, ו-`package-lock.json`)
   - `lychee` (בדיקת קישורים שבורים על `./dist/**/*.html`)

### ד. מיזוג בטוח מ-`test` אל `main`
- לפני פתיחת PR ל-`main`, הרצת `Test Branch: Prepare & Sync Check for main` (`prepare-main-pr.yml`) או `npm run prepare:main:check` מוודאת שאין קונפליקטים, שבידוד הענפים תקין ושמפתח ה-IndexNow פעיל.
