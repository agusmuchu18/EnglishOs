import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();
const ignored = new Set(['node_modules', 'dist', '.git', 'work', 'playwright-report', 'test-results']);
const patterns = [
  { name: 'Supabase service role JWT', pattern: /eyJ[a-zA-Z0-9_-]{20,}\.eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}/g },
  { name: 'OpenAI-style secret', pattern: /\bsk-[a-zA-Z0-9_-]{20,}\b/g },
  { name: 'Private key', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
];

async function files(path) {
  const entries = await readdir(path, { withFileTypes: true });
  const output = [];
  for (const entry of entries) {
    if (ignored.has(entry.name)) continue;
    const target = join(path, entry.name);
    if (entry.isDirectory()) output.push(...(await files(target)));
    else if (entry.isFile() && (await stat(target)).size < 2_000_000) output.push(target);
  }
  return output;
}

const findings = [];
for (const file of await files(root)) {
  if (/\.(png|jpg|jpeg|gif|webp|woff2?|docx|zip)$/i.test(file)) continue;
  const content = await readFile(file, 'utf8');
  for (const { name, pattern } of patterns) if (pattern.test(content)) findings.push(`${relative(root, file)}: ${name}`);
}

if (findings.length) {
  process.stderr.write(`Posibles secretos encontrados:\n${findings.join('\n')}\n`);
  process.exit(1);
}
process.stdout.write('Escaneo de secretos: sin hallazgos.\n');
