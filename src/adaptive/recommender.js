export function recommendSession({ cards = [], errors = [], goals = {}, interests = [], now = new Date() } = {}) {
  const due = cards.filter((card) => card.dueAt && new Date(card.dueAt) <= now && card.state !== 'suspended');
  if (due.length) return { type: 'reviews', priority: 100, title: `Repasá ${due.length} tarjetas vencidas`, reason: `Tenés ${due.length} tarjetas listas para volver justo a tiempo.`, route: '#/study' };
  const openErrors = errors.filter((error) => error.status === 'open').sort((a, b) => b.occurrences - a.occurrences);
  if (openErrors.length) return { type: 'errors', priority: 80, title: `Refuerzo: ${openErrors[0].category}`, reason: `Este patrón apareció ${openErrors[0].occurrences} veces y conviene atacarlo ahora.`, route: '#/practice?mode=errors' };
  if (goals.activeSkill) return { type: 'goal', priority: 60, title: `Practicá ${goals.activeSkill}`, reason: 'Es la habilidad activa de tu objetivo actual.', route: '#/practice' };
  return { type: 'explore', priority: 40, title: 'Explorá una microlección', reason: interests.length ? `Elegida por tu interés en ${interests[0]}.` : 'Una forma breve de mantener el ritmo.', route: '#/learn' };
}
