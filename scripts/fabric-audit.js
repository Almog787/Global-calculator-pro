import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'check';
const mode = modeArg === 'fix' ? 'fix' : 'check';
const strictDrift = args.includes('--strict');

const ROOT = process.cwd();
const REPORT_DIR = path.join(ROOT, '.fabric-report');

const STANDARD_GITIGNORE = `# Dependencies
node_modules/

# Build & generated artifacts
dist/
dev-dist/
.fabric-report/

# Test & audit reports
playwright-report/
test-results/
lychee/

# Environment & secrets
.env
.env.local
.env.*.local

# Logs & OS files
*.log
.DS_Store
Thumbs.db
`;

function walkFiles(dir, predicate = () => true) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full, entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function readTextSafe(relPath) {
  const full = path.join(ROOT, relPath);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
}

function countUnitTests() {
  let files = 0;
  let cases = 0;
  const testFiles = walkFiles(path.join(ROOT, 'src'), (_, name) => /\.test\.tsx?$/.test(name));
  files = testFiles.length;
  for (const tf of testFiles) {
    const src = fs.readFileSync(tf, 'utf8');
    const matches = src.match(/^\s*(?:it|test)(?:\.each\([^)]*\))?\s*\(/gm);
    cases += matches ? matches.length : 0;
  }
  return { files, cases };
}

function parseSitemapLocs(xml) {
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  return matches;
}

function computeExpectedSitemapCount(langCount) {
  const calcsSrc = readTextSafe('src/data/calculators.ts');
  const calcArrMatch = /export const calculators[^=]*=\s*(\[[\s\S]*?^\];)/m.exec(calcsSrc);
  const calculatorsList = calcArrMatch ? new Function(`return ${calcArrMatch[1].replace(/;$/, '')}`)() : [];
  const idToPath = new Map(calculatorsList.map((c) => [c.id, c.path]));
  const dynamicPaths = calculatorsList.map((c) => c.path);
  const staticPaths = [
    '/all',
    '/percentage-finder',
    '/compound-interest',
    '/mortgage-calculator',
    '/unit-converter',
    '/bmi-calculator',
    '/tip-calculator',
    '/salary-calculator',
    '/age-calculator',
    '/category/finance',
    '/category/real-estate',
    '/category/health',
    '/category/math',
    '/category/tech',
    '/category/lifestyle',
    '/contact',
    '/privacy-policy',
    '/terms-of-service',
    '/about',
    '/widgets',
  ];
  const focusPath = path.join(ROOT, 'src/config/seoFocus.json');
  const seoFocus = fs.existsSync(focusPath) ? JSON.parse(fs.readFileSync(focusPath, 'utf8')) : {};
  const excludePaths = new Set(seoFocus.sitemap?.excludePaths || ['/suggest']);
  const mode = (process.env.SITEMAP_MODE || seoFocus.sitemap?.mode || 'focused').toLowerCase();

  if (mode === 'focused') {
    const langs = seoFocus.sitemap?.focusedLangs || ['en', 'he'];
    let total = 0;
    for (const lang of langs) {
      const tierSet = new Set(staticPaths);
      for (const ids of Object.values(seoFocus.tier1?.[lang] || {})) {
        if (!Array.isArray(ids)) continue;
        for (const id of ids) {
          const p = idToPath.get(id);
          if (p) tierSet.add(p);
        }
      }
      total += [...tierSet].filter((p) => !excludePaths.has(p)).length;
    }
    return total;
  }

  const nichePath = path.join(ROOT, 'src/data/programmaticNichePages.json');
  const nichePages = fs.existsSync(nichePath) ? JSON.parse(fs.readFileSync(nichePath, 'utf8')) : [];
  const nichePaths = nichePages.map((p) => `/guides/${p.slug}`);
  const uniquePaths = new Set([...staticPaths, ...dynamicPaths, ...nichePaths].filter((p) => !excludePaths.has(p)));
  return uniquePaths.size * langCount;
}

function runNodeScript(relScript) {
  execFileSync(process.execPath, [path.join(ROOT, relScript)], {
    cwd: ROOT,
    stdio: 'pipe',
    encoding: 'utf8',
  });
}

function collectSourceCorpus() {
  const codeFiles = [
    ...walkFiles(path.join(ROOT, 'src'), (_, name) => /\.(ts|tsx|js|jsx|json|css|html)$/.test(name)),
    ...walkFiles(path.join(ROOT, 'scripts'), (_, name) => /\.(js|mjs|cjs)$/.test(name)),
    path.join(ROOT, 'index.html'),
    path.join(ROOT, 'vite.config.ts'),
    path.join(ROOT, 'package.json'),
  ].filter((p) => fs.existsSync(p));
  return codeFiles.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
}

const EXPECTED_MAIN_WORKFLOWS = new Set([
  'deploy.yml',
  'qa.yml',
  'seo-post-deploy.yml',
  'main-maintenance.yml',
]);

function checkPackageLockSync() {
  const pkgPath = path.join(ROOT, 'package.json');
  const lockPath = path.join(ROOT, 'package-lock.json');
  if (!fs.existsSync(lockPath)) {
    return { ok: false, reason: 'קובץ package-lock.json חסר בשורש המאגר' };
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    const rootLock = lock.packages && lock.packages[''];
    if (!rootLock) {
      return { ok: false, reason: 'מבנה package-lock.json חסר רשומת packages[""]' };
    }
    const mismatches = [];
    for (const section of ['dependencies', 'devDependencies']) {
      const pkgMap = pkg[section] || {};
      const lockMap = rootLock[section] || {};
      for (const [name, spec] of Object.entries(pkgMap)) {
        if (lockMap[name] !== spec) {
          mismatches.push(`${name} (${section}: ${lockMap[name] || 'missing'} !== ${spec})`);
        } else if (!lock.packages[`node_modules/${name}`]) {
          mismatches.push(`${name} (missing resolved entry in packages)`);
        }
      }
      for (const name of Object.keys(lockMap)) {
        if (!(name in pkgMap)) {
          mismatches.push(`${name} (extra in package-lock.json ${section})`);
        }
      }
    }
    if (mismatches.length > 0) {
      return {
        ok: false,
        reason: `פער בין package.json ל-package-lock.json: ${mismatches.slice(0, 5).join(', ')}${mismatches.length > 5 ? '…' : ''}`,
      };
    }
    return { ok: true, reason: 'מסונכרן מול package.json' };
  } catch (err) {
    return { ok: false, reason: `שגיאה בקריאת package-lock.json: ${err.message}` };
  }
}

function auditWorkflows() {
  const wfDir = path.join(ROOT, '.github/workflows');
  const issues = [];
  if (!fs.existsSync(wfDir)) {
    return { count: 0, issues: ['Missing .github/workflows directory'] };
  }
  const hasPackageLock = fs.existsSync(path.join(ROOT, 'package-lock.json'));
  const files = fs.readdirSync(wfDir).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml')).sort();
  const contents = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(wfDir, f), 'utf8')]));
  const names = Object.fromEntries(
    files.map((f) => {
      const m = contents[f].match(/^name:\s*["']?(.*?)["']?\s*$/m);
      return [f, m ? m[1] : f];
    }),
  );

  for (const f of files) {
    const txt = contents[f];
    const lines = txt.split('\n');
    if (lines.some((l) => l.includes('\t'))) {
      issues.push(`${f}: contains tab characters (invalid YAML indentation)`);
    }
    if (!hasPackageLock && /cache:\s*['"]?npm['"]?/.test(txt)) {
      issues.push(`${f}: uses cache: 'npm' without package-lock.json`);
    }
    if (!/^permissions:/m.test(txt)) {
      issues.push(`${f}: missing top-level least-privilege permissions block`);
    }
    const wrMatch = txt.match(/workflows:\s*\[([^\]]+)\]/);
    if (wrMatch) {
      const refs = wrMatch[1].split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
      for (const ref of refs) {
        if (!Object.values(names).includes(ref)) {
          issues.push(`${f}: workflow_run references unknown workflow "${ref}"`);
        }
      }
    }
    if (EXPECTED_MAIN_WORKFLOWS.has(f)) {
      const guardsMain =
        txt.includes('refs/heads/main') || txt.includes("base_ref == 'main'") || txt.includes("head_branch == 'main'");
      if (!guardsMain) {
        issues.push(`${f}: missing explicit main branch guard`);
      }
      if (/push:\s*\n\s*branches:\s*\[[^\]]*['"]test['"]/.test(txt)) {
        issues.push(`${f}: main workflow must not trigger on obsolete test branch`);
      }
    } else {
      issues.push(`${f}: unexpected or obsolete workflow outside main catalog`);
    }
    let inRun = false;
    let runIndent = 0;
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      const indent = line.search(/\S/);
      if (!trimmed) return;
      if (inRun && indent <= runIndent) inRun = false;
      if (/^run:\s*\|/.test(trimmed)) {
        inRun = true;
        runIndent = indent;
        return;
      }
      if (inRun && /\$\{\{\s*(?:github\.event\.inputs|secrets)\./.test(line)) {
        issues.push(`${f}:${idx + 1}: interpolates workflow input or secret directly inside shell run block`);
      }
    });
  }

  return { count: files.length, files, issues };
}

function main() {
  const autoFixed = [];
  const drift = [];
  const needsReview = [];
  const blockers = [];

  // 1. Discover locales, calculators, and unit tests
  const localeFiles = fs.existsSync(path.join(ROOT, 'src/locales'))
    ? fs.readdirSync(path.join(ROOT, 'src/locales')).filter((f) => f.endsWith('.json'))
    : [];
  const langCount = localeFiles.length;

  const calcFiles = fs.existsSync(path.join(ROOT, 'src/pages/calculators'))
    ? fs.readdirSync(path.join(ROOT, 'src/pages/calculators')).filter((f) => f.endsWith('.tsx')).sort()
    : [];
  const calcsSrc = readTextSafe('src/data/calculators.ts');
  const registeredPaths = [...calcsSrc.matchAll(/path:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const registeredSlugs = new Set(
    registeredPaths.map((p) => p.replace(/^\/calculators\//, '').replace(/^\//, '').replace(/-/g, '').toLowerCase()),
  );

  for (const file of calcFiles) {
    const slug = file.replace(/\.tsx$/, '').toLowerCase();
    if (!registeredSlugs.has(slug)) {
      blockers.push({
        category: 'Registry',
        path: `src/pages/calculators/${file}`,
        reason: 'קובץ מחשבון אינו רשום ב-src/data/calculators.ts',
      });
    }
  }

  const testStats = countUnitTests();

  // 2. Auto-fix safe deterministic items in --mode=fix
  if (mode === 'fix') {
    // 2a. .gitignore
    const gitignorePath = path.join(ROOT, '.gitignore');
    if (!fs.existsSync(gitignorePath)) {
      fs.writeFileSync(gitignorePath, STANDARD_GITIGNORE);
      autoFixed.push({
        category: 'Hygiene',
        target: '.gitignore',
        summary: 'נוצר קובץ .gitignore תקני להחרגת קובצי פלט, דוחות וסודות מקומיים',
      });
    }

    // 2b. package.json language count sync
    const pkgPath = path.join(ROOT, 'package.json');
    const pkgBefore = fs.readFileSync(pkgPath, 'utf8');
    const pkgObj = JSON.parse(pkgBefore);
    const expectedDescPhrase = `in ${langCount} languages`;
    if (langCount > 0 && /in \d+ languages/.test(pkgObj.description || '') && !pkgObj.description.includes(expectedDescPhrase)) {
      const oldDesc = pkgObj.description;
      pkgObj.description = pkgObj.description.replace(/in \d+ languages/, expectedDescPhrase);
      fs.writeFileSync(pkgPath, JSON.stringify(pkgObj, null, 2) + '\n');
      autoFixed.push({
        category: 'Metadata',
        target: 'package.json',
        summary: `עודכן תיאור השפות מ-"${oldDesc.match(/in \d+ languages/)?.[0]}" ל-"${expectedDescPhrase}"`,
      });
    }

    // 2c. package-lock.json synchronization
    const lockBefore = checkPackageLockSync();
    if (!lockBefore.ok) {
      const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      execFileSync(npmBin, ['install', '--package-lock-only', '--no-audit', '--no-fund'], {
        cwd: ROOT,
        stdio: 'pipe',
        encoding: 'utf8',
      });
      autoFixed.push({
        category: 'Lockfile',
        target: 'package-lock.json',
        summary: `סונכרן package-lock.json מול package.json (${lockBefore.reason})`,
      });
    }

    // 2d. Sitemap regeneration
    const sitemapBefore = readTextSafe('public/sitemap.xml');
    runNodeScript('scripts/generate-sitemap.js');
    const sitemapAfter = readTextSafe('public/sitemap.xml');
    if (sitemapBefore !== sitemapAfter) {
      autoFixed.push({
        category: 'Sitemap',
        target: 'public/sitemap.xml',
        summary: `עודכנה מפת האתר (${parseSitemapLocs(sitemapBefore).length} → ${parseSitemapLocs(sitemapAfter).length} כתובות)`,
      });
    }

    // 2e. README regeneration
    const readmeBefore = readTextSafe('README.md');
    runNodeScript('scripts/update-readme.js');
    const readmeAfter = readTextSafe('README.md');
    if (readmeBefore !== readmeAfter) {
      autoFixed.push({
        category: 'README',
        target: 'README.md',
        summary: `סונכרן README.md (קטלוג ${calcFiles.length} מחשבונים, ${testStats.cases}+ בדיקות ב-${testStats.files} קבצים)`,
      });
    }
  }

  // 3. Check deterministic drift & lockfile integrity (in both check and post-fix verification)
  if (!fs.existsSync(path.join(ROOT, '.gitignore'))) {
    drift.push({
      category: 'Hygiene',
      target: '.gitignore',
      reason: 'קובץ .gitignore חסר בשורש המאגר',
    });
  }

  const lockStatus = checkPackageLockSync();
  if (!lockStatus.ok) {
    blockers.push({
      category: 'Lockfile',
      path: 'package-lock.json',
      reason: `${lockStatus.reason} (הרץ npm run fabric:fix לסנכרון)`,
    });
  }

  const pkgObj = JSON.parse(readTextSafe('package.json') || '{}');
  if (langCount > 0 && /in \d+ languages/.test(pkgObj.description || '') && !pkgObj.description.includes(`in ${langCount} languages`)) {
    drift.push({
      category: 'Metadata',
      target: 'package.json',
      reason: `תיאור החבילה אינו תואם למספר השפות בפועל (${langCount})`,
    });
  }

  const sitemapXml = readTextSafe('public/sitemap.xml');
  const sitemapLocs = parseSitemapLocs(sitemapXml);
  const uniqueLocs = new Set(sitemapLocs);
  const expectedSitemapCount = computeExpectedSitemapCount(langCount);

  if (!sitemapXml) {
    blockers.push({ category: 'Sitemap', path: 'public/sitemap.xml', reason: 'קובץ sitemap.xml חסר' });
  } else {
    if (sitemapLocs.length !== uniqueLocs.size) {
      blockers.push({
        category: 'Sitemap',
        path: 'public/sitemap.xml',
        reason: `נמצאו ${sitemapLocs.length - uniqueLocs.size} כתובות כפולות במפת האתר`,
      });
    }
    if (sitemapLocs.length !== expectedSitemapCount) {
      drift.push({
        category: 'Sitemap',
        target: 'public/sitemap.xml',
        reason: `כמות כתובות במפת האתר (${sitemapLocs.length}) שונה מהצפוי (${expectedSitemapCount})`,
      });
    }
  }

  const readme = readTextSafe('README.md');
  const catalogCountMatch = readme.match(/Full SEO Sitemap Catalog \((\d+) Calculators\)/);
  if (catalogCountMatch && Number(catalogCountMatch[1]) !== calcFiles.length) {
    drift.push({
      category: 'README',
      target: 'README.md',
      reason: `README מציג ${catalogCountMatch[1]} מחשבונים במקום ${calcFiles.length}`,
    });
  }
  if (/Tests-230%20Passed|40\+ precision calculator implementations/.test(readme)) {
    drift.push({
      category: 'README',
      target: 'README.md',
      reason: 'README מכיל מספרי בדיקות/מחשבונים קשיחים ומיושנים',
    });
  }

  // 4. IndexNow key integrity & stale key detection
  const indexnowSrc = readTextSafe('scripts/indexnow.js');
  const activeKey = indexnowSrc.match(/INDEXNOW_KEY\s*=\s*['"]([a-f0-9]{32})['"]/)?.[1] || null;
  const pubKeyFiles = fs.existsSync(path.join(ROOT, 'public'))
    ? fs.readdirSync(path.join(ROOT, 'public')).filter((f) => /^[a-f0-9]{32}\.txt$/.test(f)).sort()
    : [];

  if (!activeKey) {
    blockers.push({ category: 'SEO', path: 'scripts/indexnow.js', reason: 'לא נמצא INDEXNOW_KEY תקין בסקריפט' });
  } else {
    const activeKeyFile = `${activeKey}.txt`;
    const activeKeyPath = path.join(ROOT, 'public', activeKeyFile);
    if (!fs.existsSync(activeKeyPath)) {
      blockers.push({ category: 'SEO', path: `public/${activeKeyFile}`, reason: 'קובץ אימות IndexNow הפעיל חסר ב-public/' });
    } else if (readTextSafe(`public/${activeKeyFile}`).trim() !== activeKey) {
      blockers.push({ category: 'SEO', path: `public/${activeKeyFile}`, reason: 'תוכן קובץ האימות של IndexNow אינו תואם למפתח הפעיל' });
    }
    for (const kf of pubKeyFiles) {
      if (kf !== activeKeyFile) {
        needsReview.push({
          category: 'IndexNow Key (ישן)',
          path: `public/${kf}`,
          risk: 'בינוני',
          reason: `מפתח IndexNow ישן שאינו המפתח הפעיל (${activeKeyFile}). בדוק שאינו מאומת חיצונית לפני מחיקה.`,
        });
      }
    }
  }

  // 5. GitHub Actions workflow integrity
  const wfAudit = auditWorkflows();
  for (const issue of wfAudit.issues) {
    blockers.push({ category: 'Workflows', path: '.github/workflows/', reason: issue });
  }

  // 6. Conservative orphan file & stray directory scan (NEVER auto-deleted)
  const corpus = collectSourceCorpus();
  const wfTexts = fs.existsSync(path.join(ROOT, '.github/workflows'))
    ? fs
        .readdirSync(path.join(ROOT, '.github/workflows'))
        .filter((f) => f.endsWith('.yml'))
        .map((f) => readTextSafe(`.github/workflows/${f}`))
        .join('\n')
    : '';
  const pkgRaw = readTextSafe('package.json');

  const scriptFiles = fs.existsSync(path.join(ROOT, 'scripts'))
    ? fs.readdirSync(path.join(ROOT, 'scripts')).filter((f) => f.endsWith('.js')).sort()
    : [];
  for (const sf of scriptFiles) {
    if (sf === 'fabric-audit.js') continue;
    const otherScripts = scriptFiles
      .filter((o) => o !== sf)
      .map((o) => readTextSafe(`scripts/${o}`))
      .join('\n');
    if (!pkgRaw.includes(sf) && !wfTexts.includes(sf) && !otherScripts.includes(sf)) {
      needsReview.push({
        category: 'סקריפט לא מקושר',
        path: `scripts/${sf}`,
        risk: 'נמוך',
        reason: 'לא נמצאו הפניות מה-package.json, מה-workflows או מסקריפטים אחרים (יתכן סקריפט חד-פעמי)',
      });
    }
  }

  const pubImgDir = path.join(ROOT, 'public/images');
  if (fs.existsSync(pubImgDir)) {
    for (const img of fs.readdirSync(pubImgDir).sort()) {
      if (!corpus.includes(img)) {
        needsReview.push({
          category: 'תמונה לא מקושרת',
          path: `public/images/${img}`,
          risk: 'נמוך',
          reason: 'לא נמצא אזכור לקובץ התמונה בקוד המקור',
        });
      }
    }
  }

  const srcImgDir = path.join(ROOT, 'src/assets/images');
  if (fs.existsSync(srcImgDir)) {
    const rawCount = fs.readdirSync(srcImgDir).filter((img) => !corpus.includes(img));
    if (rawCount.length > 0) {
      needsReview.push({
        category: 'תמונות מקור כפולות',
        path: `src/assets/images/ (${rawCount.length} קבצים)`,
        risk: 'נמוך',
        reason: `קבצי מקור לא מיובאים בקוד (${rawCount.slice(0, 3).join(', ')}${rawCount.length > 3 ? '…' : ''})`,
      });
    }
  }

  const aistudioDir = path.join(ROOT, 'public/assets/aistudio');
  if (fs.existsSync(aistudioDir)) {
    const count = fs.readdirSync(aistudioDir).length;
    if (count > 0) {
      needsReview.push({
        category: 'נכסי ייבוא ב-public',
        path: `public/assets/aistudio/ (${count} קבצים)`,
        risk: 'בינוני',
        reason: 'צילומי מסך וייצואי CSV נמצאים בתוך public/ ועלולים להיכלל בפרודקשן (dist/)',
      });
    }
  }

  if (fs.existsSync(path.join(ROOT, 'bun.lock'))) {
    needsReview.push({
      category: 'Lockfile עודף',
      path: 'bun.lock',
      risk: 'נמוך',
      reason: 'הפרויקט משתמש ב-npm ו-package-lock.json בלבד',
    });
  }

  for (const stray of ['dev-dist', 'playwright-report']) {
    if (fs.existsSync(path.join(ROOT, stray))) {
      needsReview.push({
        category: 'תיקיית פלט זמנית',
        path: `${stray}/`,
        risk: 'נמוך',
        reason: 'תיקיית פלט/דוח מקומית קיימת על הדיסק — ודא שאינה במעקב git',
      });
    }
  }

  // 7. Count prerendered HTML files if dist/ exists
  const distHtmlCount = fs.existsSync(path.join(ROOT, 'dist'))
    ? walkFiles(path.join(ROOT, 'dist'), (_, name) => name.endsWith('.html')).length
    : 0;

  const status = blockers.length > 0 ? 'blocked' : autoFixed.length > 0 ? 'repaired' : drift.length > 0 ? 'drift' : 'clean';

  const report = {
    timestamp: new Date().toISOString(),
    mode,
    status,
    metrics: {
      calculators: calcFiles.length,
      registeredRoutes: registeredPaths.length,
      languages: langCount,
      sitemapUrls: sitemapLocs.length,
      expectedSitemapUrls: expectedSitemapCount,
      distHtmlFiles: distHtmlCount,
      unitTestFiles: testStats.files,
      unitTestCases: testStats.cases,
      workflows: wfAudit.count,
      packageLockSynced: lockStatus.ok,
      activeIndexNowKey: activeKey,
    },
    autoFixed,
    drift,
    needsReview,
    blockers,
  };

  // Write reports
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  fs.writeFileSync(path.join(REPORT_DIR, 'audit-report.json'), JSON.stringify(report, null, 2) + '\n');

  const statusBadge =
    status === 'blocked'
      ? '❌ נחסם (דורש תיקון ידני)'
      : status === 'repaired'
        ? '🛠️ בוצעו תיקוני מארג אוטומטיים'
        : status === 'drift'
          ? '⚠️ נמצאו פערים ניתנים לתיקון'
          : '✅ תקין ומסונכרן';

  const md = [
    `## דוח בדיקות ותיקוני מארג — ענף \`main\``,
    ``,
    `**סטטוס:** ${statusBadge}  `,
    `**מצב ריצה:** \`${mode}\` | **תאריך:** \`${report.timestamp}\``,
    ``,
    `| מדד | ערך |`,
    `| :--- | ---: |`,
    `| מחשבונים (קבצים / רישום) | ${report.metrics.calculators} / ${report.metrics.registeredRoutes} |`,
    `| שפות פעילות | ${report.metrics.languages} |`,
    `| כתובות במפת האתר (קיים / צפוי) | ${report.metrics.sitemapUrls} / ${report.metrics.expectedSitemapUrls} |`,
    `| דפי HTML ב-dist (Prerender) | ${report.metrics.distHtmlFiles || 'לא נבנה'} |`,
    `| בדיקות יחידה (קבצים / מקרי בדיקה) | ${report.metrics.unitTestFiles} / ${report.metrics.unitTestCases}+ |`,
    `| סנכרון package-lock.json | ${report.metrics.packageLockSynced ? '✅ מסונכרן' : '❌ לא מסונכרן'} |`,
    `| GitHub Workflows מאומתים | ${report.metrics.workflows} |`,
    ``,
    ...(blockers.length > 0
      ? [
          `### ❌ חסימות (Blockers — ${blockers.length})`,
          ...blockers.map((b) => `- **${b.category}** (\`${b.path}\`): ${b.reason}`),
          ``,
        ]
      : []),
    ...(autoFixed.length > 0
      ? [
          `### ✅ תיקונים אוטומטיים שהוחלו (${autoFixed.length})`,
          ...autoFixed.map((f) => `- **${f.category}** (\`${f.target}\`): ${f.summary}`),
          ``,
        ]
      : []),
    ...(drift.length > 0
      ? [
          `### ⚠️ פערים ניתנים לתיקון אוטומטי (${drift.length})`,
          ...drift.map((d) => `- **${d.category}** (\`${d.target}\`): ${d.reason}`),
          `> להחלת התיקונים אוטומטית הרץ \`npm run fabric:fix\` או הפעל את זרימת התיקון השבועית.`,
          ``,
        ]
      : []),
    ...(needsReview.length > 0
      ? [
          `### ⚠️ מועמדים לניקוי / אישור אנושי (${needsReview.length}) — לא נמחקו אוטומטית`,
          `| קטגוריה | נתיב | סיכון | סיבה |`,
          `| :--- | :--- | :--- | :--- |`,
          ...needsReview.map((r) => `| ${r.category} | \`${r.path}\` | ${r.risk} | ${r.reason} |`),
          ``,
        ]
      : [`### ✅ לא נמצאו קבצים יתומים לבדיקה`, ``]),
  ].join('\n');

  fs.writeFileSync(path.join(REPORT_DIR, 'audit-report.md'), md);

  // Append to GitHub Actions summary when available
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
  }

  console.log(`Fabric audit (${mode}) finished with status=${status} | blockers=${blockers.length} | autoFixed=${autoFixed.length} | drift=${drift.length} | needsReview=${needsReview.length}`);
  if (blockers.length > 0) {
    console.error('Blockers:');
    blockers.forEach((b) => console.error(`  - [${b.category}] ${b.path}: ${b.reason}`));
    process.exitCode = 1;
  } else if (strictDrift && drift.length > 0) {
    console.error('Drift detected in strict mode:');
    drift.forEach((d) => console.error(`  - [${d.category}] ${d.target}: ${d.reason}`));
    process.exitCode = 1;
  }
}

main();
