#!/usr/bin/env node
/**
 * Blocks installs/CI when npm reports high+ severity issues.
 * HIPAA-minded projects should also: keep .env out of VCS, avoid logging PHI,
 * run this in CI on every change, and review transitive deps (exceljs pulls legacy tooling — audit regularly).
 */
import { spawnSync } from 'node:child_process';

if (process.env.SKIP_SECURITY_CHECK === '1') {
  console.warn('security-check: skipped (SKIP_SECURITY_CHECK=1)');
  process.exit(0);
}

const r = spawnSync('npm', ['audit', '--audit-level=high'], {
  encoding: 'utf8',
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(r.status === null ? 1 : r.status);
