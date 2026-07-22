export function calculateMastery(attempts = []) {
  if (!attempts.length) return 0;
  const recent = [...attempts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20);
  let weightTotal = 0;
  let scoreTotal = 0;
  recent.forEach((attempt, index) => {
    const recency = Math.max(0.35, 1 - index * 0.035);
    const difficulty = attempt.difficulty === 'hard' ? 1.15 : attempt.difficulty === 'easy' ? 0.9 : 1;
    const hintPenalty = Math.max(0.65, 1 - (attempt.hintsUsed ?? 0) * 0.1);
    const weight = recency * difficulty;
    scoreTotal += (attempt.score ?? 0) * hintPenalty * weight;
    weightTotal += weight;
  });
  return Math.round(Math.min(100, Math.max(0, scoreTotal / weightTotal)));
}

export function errorStatus(occurrences = []) {
  const correctDays = new Set(
    occurrences.filter((item) => item.correct).map((item) => new Date(item.createdAt).toISOString().slice(0, 10)),
  );
  const latest = [...occurrences].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  if (latest && !latest.correct) return 'open';
  return correctDays.size >= 3 ? 'resolved' : 'open';
}
