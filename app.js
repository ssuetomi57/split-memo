export function calculateSplit(entries) {
  const valid = entries.filter((e) => e.name.trim() && Number.isFinite(e.amount) && e.amount >= 0);
  const total = valid.reduce((sum, e) => sum + e.amount, 0);
  if (valid.length === 0) {
    return { total: 0, perPerson: 0, balances: [] };
  }
  const perPerson = Math.round(total / valid.length);
  const balances = valid.map((e) => ({
    name: e.name.trim(),
    amount: e.amount,
    diff: e.amount - perPerson
  }));
  return { total, perPerson, balances };
}