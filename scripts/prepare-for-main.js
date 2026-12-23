#!/usr/bin/env node
/**
 * prepare-for-main.js
 *
 * Pre-flight reconciliation & readiness tool for promoting the `test` branch to `main`.
 * - Compares current branch against `origin/<base>` (default: `origin/main`) when `.git` exists.
 * - Optionally merges `origin/<base>` into current branch with `--sync` (safe abort on conflict).
 * - Audits all `.github/workflows/*.yml` files for clean `test` vs `main` branch isolation.
 * - Verifies active IndexNow key in `scripts/indexnow.js` has a matching `public/<key>.txt`.
 * - Optionally runs full QA/build/SEO gates (`tsc`, `eslint`, `vitest`, `build`, `verify:seo`).
 * - Emits a Markdown readiness report to stdout, `$GITHUB_STEP_SUMMARY`, and/or `--report <path>`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const hasFlag = (flag) => args.includes(flag);
const getArgValue = (flag, fallback) => {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  return fallback;
};

const BASE_BRANCH = getArgValue('--base', 'main');
const CHECK_ONLY = hasFlag('--check-only');
const DO_SYNC = hasFlag('--sync');
const STRICT_GIT = hasFlag('--strict-git');
const REPORT_PATH = getArgValue('--report', '');

const ROOT = process.cwd();
const WORKFLOWS_DIR = path.join(ROOT, '.github', 'workflows');

const EXPECTED_MAIN_WORKFLOWS = new Set([
  'deploy.yml',
  'qa.yml',
  'e2e.yml',
  'google-indexing.yml',
  'indexnow.yml',
  'sitemap-ping.yml',
  'repomix-snapshot.yml',
  'main-fabric-repair.yml',
]);

const EXPECTED_TEST_WORKFLOWS = new Set([
  'test-ci.yml',
  'test-e2e.yml',
  'prepare-main-pr.yml',
]);

const checks = [];
const warnings = [];
const errors = [];

function recordCheck(name, status, detail) {
  checks.push({ name, status, detail });
  if (status === 'FAIL') errors.push(`${name}: ${detail}`);
  if (status === 'WARN') warnings.push(`${name}: ${detail}`);
  const icon = status === 'PASS' ? '[PASS]' : status === 'WARN' ? '[WARN]' : status === 'SKIP' ? '[SKIP]' : '[FAIL]';
  console.log(`${icon} ${name} — ${detail}`);
}

function runCapture(cmd, opts = {}) {
  try {
    const out = execSync(cmd, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      ...opts,
    });
    return { ok: true, out: out.trim(), err: '' };
  } catch (err) {
    return {
      ok: false,
      out: (err.stdout || '').toString().trim(),
      err: (err.stderr || err.message || '').toString().trim(),
    };
  }
}

function auditWorkflows() {
  if (!fs.existsSync(WORKFLOWS_DIR)) {
    recordCheck('GitHub Workflows Directory', 'FAIL', 'Missing .github/workflows directory.');
    return;
  }

  const files = fs
    .readdirSync(WORKFLOWS_DIR)
    .filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))
    .sort();

  const seenNames = new Map();
  const workflowRunRefs = [];
  const fileIssues = [];

  for (const file of files) {
    const full = path.join(WORKFLOWS_DIR, file);
    const content = fs.readFileSync(full, 'utf8');

    // Tab indentation breaks YAML
    if (content.includes('\t')) {
      fileIssues.push(`${file}: contains tab characters`);
    }

    // Extract top-level `name:`
    const nameMatch = content.match(/^name:\s*(.+)$/m);
    if (!nameMatch) {
      fileIssues.push(`${file}: missing top-level name`);
    } else {
      const wfName = nameMatch[1].trim().replace(/^['"]|['"]$/g, '');
      if (seenNames.has(wfName)) {
        fileIssues.push(`${file}: duplicate workflow name "${wfName}" (already in ${seenNames.get(wfName)})`);
      } else {
        seenNames.set(wfName, file);
      }
    }

    // Check concurrency guard
    if (!/^concurrency:/m.test(content)) {
      fileIssues.push(`${file}: missing concurrency group`);
    }

    // Check balanced parentheses inside `if:` expressions (ignore shell `case ...)` blocks)
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)if:\s*(.*)$/);
      if (!m) continue;
      const baseIndent = m[1].length;
      let expr = m[2].trim();
      if (expr === '>-' || expr === '>' || expr === '|-' || expr === '|') {
        expr = '';
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() === '') continue;
          const ind = (lines[j].match(/^(\s*)/) || ['', ''])[1].length;
          if (ind <= baseIndent) break;
          expr += ' ' + lines[j].trim();
        }
      }
      const openParens = (expr.match(/\(/g) || []).length;
      const closeParens = (expr.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        fileIssues.push(`${file}:${i + 1}: unbalanced parentheses in if condition (${openParens} '(' vs ${closeParens} ')')`);
      }
    }

    // Collect workflow_run references
    const wfRunBlock = content.match(/workflow_run:\s*\n(?:\s+.+\n)+/);
    if (wfRunBlock) {
      const wfMatches = wfRunBlock[0].match(/workflows:\s*\[([^\]]+)\]/);
      if (wfMatches) {
        wfMatches[1]
          .split(',')
          .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean)
          .forEach((ref) => workflowRunRefs.push({ file, ref }));
      }
    }

    // Branch isolation assertions
    if (EXPECTED_MAIN_WORKFLOWS.has(file)) {
      const guardsMain =
        content.includes("refs/heads/main") ||
        content.includes("base_ref == 'main'") ||
        content.includes("head_branch == 'main'");
      if (!guardsMain) {
        fileIssues.push(`${file}: expected main branch guard missing`);
      }
      if (/push:\s*\n\s*branches:\s*\[[^\]]*['"]test['"]/.test(content)) {
        fileIssues.push(`${file}: main workflow must not trigger on push to test`);
      }
    } else if (EXPECTED_TEST_WORKFLOWS.has(file)) {
      const guardsTest =
        content.includes("refs/heads/test") ||
        content.includes("base_ref == 'test'") ||
        content.includes("head_ref == 'test'");
      if (!guardsTest) {
        fileIssues.push(`${file}: expected test branch guard missing`);
      }
      if (/push:\s*\n\s*branches:\s*\[[^\]]*['"]main['"]/.test(content)) {
        fileIssues.push(`${file}: test workflow must not trigger on push to main`);
      }
    } else {
      warnings.push(`Workflow ${file} is not classified in main/test matrix`);
    }
  }

  for (const { file, ref } of workflowRunRefs) {
    if (!seenNames.has(ref)) {
      fileIssues.push(`${file}: workflow_run references unknown workflow "${ref}"`);
    }
  }

  if (fileIssues.length > 0) {
    recordCheck('Workflow Isolation & YAML Audit', 'FAIL', fileIssues.join('; '));
  } else {
    recordCheck(
      'Workflow Isolation & YAML Audit',
      warnings.length > 0 ? 'WARN' : 'PASS',
      `${files.length} workflows validated (${EXPECTED_MAIN_WORKFLOWS.size} main, ${EXPECTED_TEST_WORKFLOWS.size} test), unique names, valid workflow_run refs & branch guards.${warnings.length > 0 ? ` Warnings: ${warnings.join('; ')}` : ''}`
    );
  }
}

function auditIndexNowKey() {
  const scriptPath = path.join(ROOT, 'scripts', 'indexnow.js');
  if (!fs.existsSync(scriptPath)) {
    recordCheck('IndexNow Key Check', 'WARN', 'scripts/indexnow.js not found.');
    return;
  }
  const src = fs.readFileSync(scriptPath, 'utf8');
  const match = src.match(/(?:const|let)\s+INDEXNOW_KEY\s*=\s*['"]([a-f0-9-]{8,})['"]/i)
    || src.match(/DEFAULT_INDEXNOW_KEY\s*=\s*['"]([a-f0-9-]{8,})['"]/i)
    || src.match(/['"]([a-f0-9]{32})['"]/i);

  if (!match) {
    recordCheck('IndexNow Key Check', 'WARN', 'Could not detect hardcoded active IndexNow key in scripts/indexnow.js.');
    return;
  }

  const key = match[1];
  const keyFile = path.join(ROOT, 'public', `${key}.txt`);
  if (!fs.existsSync(keyFile)) {
    recordCheck('IndexNow Key Check', 'FAIL', `Missing public/${key}.txt matching scripts/indexnow.js.`);
    return;
  }

  const content = fs.readFileSync(keyFile, 'utf8').trim();
  if (content !== key) {
    recordCheck('IndexNow Key Check', 'FAIL', `public/${key}.txt contents do not match key value.`);
    return;
  }

  recordCheck('IndexNow Key Check', 'PASS', `Active key ${key} verified in public/${key}.txt.`);
}

function inspectGitState() {
  const hasGitDir = fs.existsSync(path.join(ROOT, '.git'));
  if (!hasGitDir) {
    const level = STRICT_GIT ? 'FAIL' : 'SKIP';
    recordCheck('Git Branch Reconciliation', level, 'No .git directory in this workspace (skipping remote diff/merge check).');
    return { available: false, ahead: 0, behind: 0, conflicts: false, branch: 'unknown' };
  }

  const branchRes = runCapture('git rev-parse --abbrev-ref HEAD');
  const branch = branchRes.ok ? branchRes.out : 'unknown';

  const statusRes = runCapture('git status --porcelain');
  const isDirty = statusRes.ok && statusRes.out.length > 0;
  if (isDirty && DO_SYNC) {
    recordCheck('Git Working Tree', 'FAIL', 'Working tree has uncommitted changes; commit or stash before running --sync.');
    return { available: true, ahead: 0, behind: 0, conflicts: true, branch };
  }

  // Try fetching base branch if origin exists
  const remoteRes = runCapture(`git remote get-url origin`);
  const baseRef = remoteRes.ok ? `origin/${BASE_BRANCH}` : BASE_BRANCH;

  if (remoteRes.ok) {
    const fetchRes = runCapture(`git fetch origin ${BASE_BRANCH} --no-tags`);
    if (!fetchRes.ok) {
      recordCheck('Git Fetch', 'WARN', `Could not fetch origin/${BASE_BRANCH}: ${fetchRes.err}`);
    }
  }

  const verifyBase = runCapture(`git rev-parse --verify ${baseRef}`);
  if (!verifyBase.ok) {
    recordCheck('Git Branch Reconciliation', STRICT_GIT ? 'FAIL' : 'WARN', `Base ref ${baseRef} not found locally.`);
    return { available: true, ahead: 0, behind: 0, conflicts: false, branch };
  }

  const counts = runCapture(`git rev-list --left-right --count ${baseRef}...HEAD`);
  let behind = 0;
  let ahead = 0;
  if (counts.ok) {
    const parts = counts.out.split(/\s+/).map(Number);
    behind = parts[0] || 0;
    ahead = parts[1] || 0;
  }

  recordCheck(
    'Git Divergence',
    behind > 0 ? 'WARN' : 'PASS',
    `Branch "${branch}" vs ${baseRef}: ${ahead} commit(s) ahead, ${behind} commit(s) behind.`
  );

  let conflicts = false;
  if (behind > 0) {
    if (DO_SYNC) {
      const mergeRes = runCapture(`git merge --no-edit --no-ff ${baseRef}`);
      if (!mergeRes.ok) {
        conflicts = true;
        runCapture('git merge --abort');
        recordCheck(
          'Sync Merge with Base',
          'FAIL',
          `Merge conflict detected against ${baseRef}. Merge was cleanly aborted; resolve locally before pushing to ${BASE_BRANCH}.`
        );
      } else {
        recordCheck('Sync Merge with Base', 'PASS', `Cleanly merged ${baseRef} into "${branch}".`);
      }
    } else {
      // Dry-run conflict simulation without modifying working tree
      const treeRes = runCapture(`git merge-tree --write-tree HEAD ${baseRef}`);
      if (!treeRes.ok) {
        if (treeRes.err.includes('unknown option') || treeRes.err.includes('usage:')) {
          const baseCommit = runCapture(`git merge-base HEAD ${baseRef}`).out;
          const legacyRes = baseCommit ? runCapture(`git merge-tree ${baseCommit} HEAD ${baseRef}`) : { ok: true, out: '' };
          if (legacyRes.out.includes('<<<<<<<')) {
            conflicts = true;
          }
        } else {
          conflicts = true;
        }
      }
      if (conflicts) {
        recordCheck(
          'Dry-Run Merge Conflict Check',
          'FAIL',
          `Conflicts predicted when merging ${baseRef} into "${branch}". Run: git fetch origin ${BASE_BRANCH} && git merge origin/${BASE_BRANCH}`
        );
      } else {
        recordCheck(
          'Dry-Run Merge Conflict Check',
          'PASS',
          `Clean merge predicted between "${branch}" and ${baseRef} (${behind} upstream commit(s) ready to sync via --sync).`
        );
      }
    }
  } else {
    recordCheck('Dry-Run Merge Conflict Check', 'PASS', `"${branch}" already contains all commits from ${baseRef}.`);
  }

  return { available: true, ahead, behind, conflicts, branch };
}

function runCommandStep(name, cmd, cmdArgs) {
  console.log(`\n---> Running: ${name} (${cmd} ${cmdArgs.join(' ')})`);
  const res = spawnSync(cmd, cmdArgs, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status === 0) {
    recordCheck(name, 'PASS', 'Succeeded with exit code 0.');
  } else {
    recordCheck(name, 'FAIL', `Exited with code ${res.status ?? 1}.`);
  }
}

function buildMarkdownReport(gitInfo) {
  const ready = errors.length === 0;
  const lines = [
    `# Pre-Merge Readiness Report (\`${gitInfo.branch}\` -> \`${BASE_BRANCH}\`)`,
    '',
    `- **Overall Status:** ${ready ? 'READY FOR PR / MERGE TO `' + BASE_BRANCH + '`' : 'BLOCKED — ACTION REQUIRED'}`,
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Mode:** ${CHECK_ONLY ? 'Check-only (no full build/tests)' : 'Full QA + Build + SEO verification'}`,
    `- **Git Sync:** ${gitInfo.available ? `${gitInfo.ahead} ahead / ${gitInfo.behind} behind (\`origin/${BASE_BRANCH}\`)` : 'Not available (no `.git`)'}`,
    '',
    '| Check | Status | Details |',
    '| :--- | :--- | :--- |',
    ...checks.map((c) => `| ${c.name} | **${c.status}** | ${c.detail.replace(/\|/g, '\\|')} |`),
    '',
  ];

  if (errors.length > 0) {
    lines.push('## Blocking Issues');
    for (const err of errors) lines.push(`- ${err}`);
    lines.push('');
  }

  if (warnings.length > 0) {
    lines.push('## Warnings');
    for (const w of warnings) lines.push(`- ${w}`);
    lines.push('');
  }

  lines.push('## Recommended Next Steps');
  if (gitInfo.conflicts) {
    lines.push(`1. Sync locally and resolve conflicts: \`git fetch origin ${BASE_BRANCH} && git merge origin/${BASE_BRANCH}\``);
    lines.push('2. Re-run `npm run prepare:main` until all checks show **PASS**.');
  } else if (gitInfo.behind > 0 && !DO_SYNC) {
    lines.push(`1. Pull latest \`${BASE_BRANCH}\` into \`test\`: \`npm run prepare:main -- --sync\``);
    lines.push(`2. Push \`test\` and open a PR to \`${BASE_BRANCH}\`: \`gh pr create --base ${BASE_BRANCH} --head test --fill\``);
  } else if (ready) {
    lines.push(`1. Push \`test\` if not already pushed: \`git push origin test\``);
    lines.push(`2. Create or update Pull Request: \`gh pr create --base ${BASE_BRANCH} --head test --fill\``);
    lines.push(`3. Review & merge PR into \`${BASE_BRANCH}\` (triggers production Pages deploy, IndexNow & sitemap checks).`);
  } else {
    lines.push('1. Fix every **FAIL** item listed above.');
    lines.push('2. Re-run `npm run prepare:main`.');
  }

  return lines.join('\n') + '\n';
}

function auditPackageLock() {
  const pkgPath = path.join(ROOT, 'package.json');
  const lockPath = path.join(ROOT, 'package-lock.json');
  if (!fs.existsSync(lockPath)) {
    recordCheck('Lockfile Sync (package-lock.json)', 'WARN', 'package-lock.json not present in workspace; CI will use npm install.');
    return;
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    const rootPkg = (lock.packages && lock.packages['']) || {};
    const expectedDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    const lockDeps = { ...(rootPkg.dependencies || {}), ...(rootPkg.devDependencies || {}) };
    const missing = Object.keys(expectedDeps).filter((name) => lockDeps[name] !== expectedDeps[name]);
    if (missing.length > 0) {
      recordCheck(
        'Lockfile Sync (package-lock.json)',
        'FAIL',
        `Out of sync with package.json for: ${missing.join(', ')}. Run: npm install --package-lock-only`
      );
    } else {
      recordCheck('Lockfile Sync (package-lock.json)', 'PASS', 'package-lock.json matches all package.json dependencies.');
    }
  } catch (err) {
    recordCheck('Lockfile Sync (package-lock.json)', 'FAIL', `Failed parsing package-lock.json: ${err.message}`);
  }
}

console.log('=== GlobalCalcPro: Prepare & Reconcile Branch for main ===\n');

const gitInfo = inspectGitState();
auditWorkflows();
auditIndexNowKey();
auditPackageLock();

if (!CHECK_ONLY && !gitInfo.conflicts) {
  runCommandStep('TypeScript Typecheck', 'npx', ['tsc', '--noEmit']);
  runCommandStep('ESLint Check', 'npm', ['run', 'lint']);
  runCommandStep('Unit Tests (Vitest)', 'npm', ['run', 'test:unit']);
  runCommandStep('Production Build & Prerender', 'npm', ['run', 'build']);
  runCommandStep('SEO & Schema Verification', 'npm', ['run', 'verify:seo']);
} else if (!CHECK_ONLY && gitInfo.conflicts) {
  recordCheck('Quality Gates', 'SKIP', 'Skipped full QA/build due to unresolved merge conflicts.');
}

const report = buildMarkdownReport(gitInfo);

if (REPORT_PATH) {
  const absReport = path.resolve(ROOT, REPORT_PATH);
  fs.mkdirSync(path.dirname(absReport), { recursive: true });
  fs.writeFileSync(absReport, report, 'utf8');
  console.log(`\nReport written to ${REPORT_PATH}`);
}

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report, 'utf8');
}

console.log('\n' + (errors.length === 0 ? 'READY: All pre-merge checks passed.' : `BLOCKED: ${errors.length} blocking issue(s) found.`));
process.exit(errors.length === 0 ? 0 : 1);
