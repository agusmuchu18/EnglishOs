import { grammarCatalog, grammarLevels } from '../src/data/grammarCatalog.js';

const expected = { A1: 12, A2: 14, B1: 14, B2: 14, C1: 10, C2: 8 };
const required = ['title', 'objective', 'explanation', 'formula', 'usage', 'examples', 'commonError', 'contrast', 'exercise'];
const errors = [];

for (const [level, count] of Object.entries(expected)) {
  const actual = grammarCatalog.filter((topic) => topic.level === level).length;
  if (actual !== count) errors.push(`${level}: se esperaban ${count} temas y hay ${actual}.`);
}

for (const topic of grammarCatalog) {
  for (const field of required) if (!topic[field] || (typeof topic[field] === 'string' && topic[field].trim().length < 3)) errors.push(`${topic.id}: falta ${field}.`);
  for (const variant of ['affirmative', 'negative', 'question']) if (!topic.examples?.[variant]) errors.push(`${topic.id}: falta ejemplo ${variant}.`);
}

if (grammarLevels.length !== 6) errors.push('El catálogo debe tener seis niveles CEFR.');
if (new Set(grammarCatalog.map((topic) => topic.id)).size !== grammarCatalog.length) errors.push('Hay IDs de tema duplicados.');

if (errors.length) {
  process.stderr.write(`${errors.join('\n')}\n`);
  process.exit(1);
}

process.stdout.write(`Catálogo válido: ${grammarCatalog.length} temas completos en ${grammarLevels.length} niveles.\n`);
