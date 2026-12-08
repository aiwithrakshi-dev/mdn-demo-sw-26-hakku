/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import fs from 'node:fs';
import path from 'node:path';
import { CREDIT } from '../shared/credits';

const ROOT = process.cwd();
const checks: Array<{ file: string; needle: string }> = [
  { file: 'package.json', needle: CREDIT.name },
  { file: 'NOTICE', needle: CREDIT.url },
  { file: 'client/public/humans.txt', needle: CREDIT.name },
  { file: 'client/index.html', needle: CREDIT.name },
  { file: 'vite.config.ts', needle: CREDIT.name },
  { file: 'server/api/index.ts', needle: 'X-Built-By' },
  { file: 'client/src/components/HakkuBrand.tsx', needle: 'CREDIT.contact.whatsapp' },
  { file: 'client/src/components/PublicLayout.tsx', needle: 'CreditBar' },
  { file: 'client/src/components/ConsoleLayout.tsx', needle: 'CreditBar' },
  { file: 'client/src/pages/LandingPage.tsx', needle: 'WhatsAppContactButton' },
  { file: 'server/api/documents.ts', needle: 'CREDIT.shortLine' },
];

const failures: string[] = [];
for (const c of checks) {
  const full = path.join(ROOT, c.file);
  if (!fs.existsSync(full)) {
    failures.push(`Missing file: ${c.file}`);
    continue;
  }
  const txt = fs.readFileSync(full, 'utf8');
  if (!txt.includes(c.needle)) {
    failures.push(`${c.file} missing "${c.needle}"`);
  }
}

if (failures.length > 0) {
  console.error('Credit check failed:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
console.log(`Credit & watermark check passed (${checks.length}/${checks.length} locations verified for ${CREDIT.name} & ${CREDIT.contact.whatsapp}).`);
