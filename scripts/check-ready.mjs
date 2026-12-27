// Stops a publish while placeholder text is still in the built site.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const unfinished = pages
  .map((f) => [f, (readFileSync(path.join('dist', f), 'utf8').match(/data-todo/g) ?? []).length])
  .filter(([, n]) => n > 0);

if (unfinished.length) {
  console.error('Not publishing: placeholder text remains.');
  for (const [file, n] of unfinished) console.error(`  ${file}: ${n}`);
  process.exit(1);
}
console.log(`Ready: ${pages.length} pages with no placeholders.`);
