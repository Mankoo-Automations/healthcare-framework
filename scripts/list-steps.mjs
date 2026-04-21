#!/usr/bin/env node
/**
 * Lists all Given / When / Then sentences so the team knows what they can write in .feature files.
 * Run: npm run steps:list   (also writes STEPS.md)
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dir = join(root, 'step_definitions');
const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));

const steps = { Given: [], When: [], Then: [] };

const re = /\b(Given|When|Then)\(\s*['"]([^'"]+)['"]/g;

for (const file of files) {
  const src = readFileSync(join(dir, file), 'utf8');
  let m;
  while ((m = re.exec(src)) !== null) {
    const kind = m[1];
    const text = m[2];
    steps[kind].push({ file, text });
  }
}

function sortByText(a, b) {
  return a.text.localeCompare(b.text);
}

for (const k of Object.keys(steps)) {
  steps[k].sort(sortByText);
}

let md =
  '# Step catalogue (auto-generated)\n\nRun `npm run steps:list` to refresh this file.\n\n';
for (const kind of ['Given', 'When', 'Then']) {
  md += `## ${kind}\n\n`;
  for (const { text } of steps[kind]) {
    md += `- \`${kind} ${text}\`\n`;
  }
  md += '\n';
}

writeFileSync(join(root, 'STEPS.md'), md, 'utf8');
console.log('Wrote STEPS.md');
console.log(
  `Counts — Given: ${steps.Given.length}, When: ${steps.When.length}, Then: ${steps.Then.length}`,
);
