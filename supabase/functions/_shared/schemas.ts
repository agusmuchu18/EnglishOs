export const operations = [
  'generate_cards',
  'correct_output',
  'generate_exercise',
  'recommend_session',
  'explain_grammar',
] as const;

export type Operation = (typeof operations)[number];

export function validateRequest(value: unknown): { operation: Operation; input: Record<string, unknown> } {
  if (!value || typeof value !== 'object') throw new Error('El body debe ser un objeto JSON.');
  const body = value as Record<string, unknown>;
  if (!operations.includes(body.operation as Operation)) throw new Error('Operación no permitida.');
  if (!body.input || typeof body.input !== 'object' || Array.isArray(body.input)) throw new Error('input debe ser un objeto.');
  if (JSON.stringify(body.input).length > 25_000) throw new Error('La entrada supera el límite permitido.');
  return { operation: body.operation as Operation, input: body.input as Record<string, unknown> };
}

export function validateProviderOutput(operation: Operation, value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('La IA devolvió un JSON no válido.');
  const output = value as Record<string, unknown>;
  const required: Record<Operation, string[]> = {
    generate_cards: ['cards'],
    correct_output: ['corrections', 'improved_version'],
    generate_exercise: ['prompt', 'expected_answer', 'criteria'],
    recommend_session: ['items', 'reason'],
    explain_grammar: ['explanation', 'examples', 'contrast'],
  };
  for (const key of required[operation]) if (!(key in output)) throw new Error(`La salida de IA no contiene ${key}.`);
  return output;
}
