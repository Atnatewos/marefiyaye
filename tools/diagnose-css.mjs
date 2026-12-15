/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — CSS Pipeline Diagnostic
 * Path: tools/diagnose-css.mjs
 *
 * Purpose:
 *   One-shot check of the compiled Next.js CSS bundle to determine whether
 *   the design tokens from src/styles/tokens.css are being inlined into
 *   the production CSS that ships to the browser. Prints a structured
 *   report identifying which tokens are present and which are missing.
 *
 * Run:
 *   node tools/diagnose-css.mjs
 * ─────────────────────────────────────────────────────────────────────────────
 */

import fs from 'node:fs';
import path from 'node:path';

const WEB_DIR = path.resolve('apps/web');
const NEXT_DIR = path.join(WEB_DIR, '.next');

function readDirRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else results.push(full);
    }
  };
  walk(dir);
  return results;
}

function findCssFiles() {
  const candidates = [
    path.join(NEXT_DIR, 'static', 'css'),
    path.join(NEXT_DIR, 'static', 'chunks'),
  ];
  const files = [];
  for (const dir of candidates) {
    for (const f of readDirRecursive(dir)) {
      if (f.endsWith('.css')) files.push(f);
    }
  }
  return files;
}

function searchTokens(files, tokens) {
  const report = {};
  for (const token of tokens) report[token] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const token of tokens) {
      if (content.includes(token)) {
        report[token].push(path.relative(process.cwd(), file));
      }
    }
  }
  return report;
}

function main() {
  console.log('\n══ MAREFIYAYE CSS PIPELINE DIAGNOSTIC ══\n');

  if (!fs.existsSync(NEXT_DIR)) {
    console.log('❌ No .next build directory found.');
    console.log('   Run this first:  cd apps/web && npm run build\n');
    process.exit(1);
  }

  const cssFiles = findCssFiles();
  console.log(`Found ${cssFiles.length} CSS file(s) in .next/\n`);

  if (cssFiles.length === 0) {
    console.log('❌ No CSS files in .next/static/css or .next/static/chunks');
    console.log('   Run:  cd apps/web && npm run build\n');
    process.exit(1);
  }

  for (const f of cssFiles) {
    const size = fs.statSync(f).size;
    console.log(`  ${path.relative(process.cwd(), f)} (${size} bytes)`);
  }

  console.log('\n── Token presence ──');

  const tokens = [
    '--color-bg',
    '--color-fg',
    '--color-muted',
    '--color-border',
    '--color-brand-500',
    '--color-brand-50',
    '--color-neutral-50',
  ];

  const report = searchTokens(cssFiles, tokens);

  for (const [token, hits] of Object.entries(report)) {
    const found = hits.length > 0;
    const marker = found ? '✅' : '❌';
    console.log(`${marker} ${token}: ${found ? hits.length + ' file(s)' : 'NOT FOUND'}`);
    if (found) {
      for (const h of hits.slice(0, 3)) console.log(`      → ${h}`);
    }
  }

  console.log('\n── :root block presence ──');

  const rootFiles = [];
  for (const f of cssFiles) {
    const content = fs.readFileSync(f, 'utf8');
    if (content.includes(':root{') || content.includes(':root {')) {
      rootFiles.push(path.relative(process.cwd(), f));
    }
  }

  if (rootFiles.length === 0) {
    console.log('❌ No :root { ... } block found in any CSS file.');
    console.log('   → tokens.css was NOT inlined by postcss-import.');
  } else {
    console.log(`✅ :root block found in ${rootFiles.length} file(s):`);
    for (const r of rootFiles) console.log(`      → ${r}`);
  }

  console.log('\n── .bg-bg utility presence ──');

  const bgBgFiles = [];
  for (const f of cssFiles) {
    const content = fs.readFileSync(f, 'utf8');
    if (content.includes('.bg-bg')) bgBgFiles.push(path.relative(process.cwd(), f));
  }

  if (bgBgFiles.length === 0) {
    console.log('❌ .bg-bg utility NOT FOUND.');
    console.log('   → Tailwind did not generate .bg-bg. Check tailwind.config.js.');
  } else {
    console.log(`✅ .bg-bg utility found in ${bgBgFiles.length} file(s):`);
    for (const f of bgBgFiles) console.log(`      → ${f}`);
  }

  console.log('\n══ Done ══\n');
}

main();