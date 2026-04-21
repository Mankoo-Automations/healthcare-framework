#!/usr/bin/env node
/**
 * Lightweight static checks (no extra npm deps): flag obvious risky patterns in first-party code.
 * Complement with npm audit, dependency review, and organizational HIPAA controls.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', 'dist', 'reports', '.git', 'test-results', 'playwright-report']);

const risky = [
  { re: /\beval\s*\(/g, msg: 'eval call is disallowed' },
  { re: /new\s+Function\s*\(/g, msg: 'dynamic Function constructor is disallowed' },
  { re: /child_process\.exec\s*\(/g, msg: 'Prefer child_process.spawn with explicit args' },
  { re: /require\s*\(\s*['"]child_process['"]\s*\)/g, msg: 'Review child_process usage for injection risk' },
];

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx|js|cjs|mjs)$/.test(name) && !p.includes(`${join('node_modules')}`)) acc.push(p);
  }
  return acc;
}

let bad = 0;
for (const file of walk(ROOT)) {
  const src = readFileSync(file, 'utf8');
  for (const { re, msg } of risky) {
    re.lastIndex = 0;
    if (re.test(src)) {
      console.error(`[static-code-security-scan] ${relative(ROOT, file)}: ${msg}`);
      bad++;
    }
  }
}

if (bad > 0) {
  process.exit(1);
}
console.log('static-code-security-scan: no flagged patterns in first-party sources.');
