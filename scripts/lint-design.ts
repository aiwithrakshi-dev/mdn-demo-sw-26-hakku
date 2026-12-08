/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CLIENT_SRC = path.join(ROOT, 'client', 'src');
const FORBIDDEN_STRINGS = ['coming soon', 'lorem ipsum', 'TODO:', 'FIXME:', 'placeholder text'];
const failures: string[] = [];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = walk(CLIENT_SRC);
for (const file of files) {
  if (file.includes('components/ui/')) continue; // shadcn primitives
  const content = fs.readFileSync(file, 'utf8');
  const lower = content.toLowerCase();
  for (const bad of FORBIDDEN_STRINGS) {
    if (lower.includes(bad.toLowerCase())) {
      failures.push(`${path.relative(ROOT, file)} contains forbidden string "${bad}"`);
    }
  }
}

// Verify tokens.css defines required Section 6 tokens
const tokensCss = fs.readFileSync(path.join(CLIENT_SRC, 'styles', 'tokens.css'), 'utf8');
for (const tok of ['--paper', '--ink', '--primary', '--likely', '--ask', '--no']) {
  if (!new RegExp(`${tok}\\s*:`).test(tokensCss)) failures.push(`tokens.css missing required token ${tok}`);
}

if (failures.length > 0) {
  console.error('Design lint failed:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
console.log(`Design lint passed (${files.length} files checked, all Section 6 tokens present, 0 forbidden placeholders).`);
