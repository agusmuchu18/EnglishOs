const RULES = [
  ['preposition', /\b(interested on|depend of|married with)\b/i],
  ['tense', /\b(am|is|are)\s+\w+\s+(since|for)\b/i],
  ['article', /\b(i have car|she is teacher|go to the home)\b/i],
  ['word-order', /\b(always i|only yesterday i|what means)\b/i],
];

export function classifyError(text) {
  const match = RULES.find(([, rule]) => rule.test(text));
  return match?.[0] ?? 'naturalness';
}
