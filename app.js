export function calculateSplit(entries, roundingUnit = 1) {
  if (!Number.isInteger(roundingUnit) || roundingUnit < 1) {
    throw new RangeError('roundingUnit must be a positive integer');
  }

  const valid = entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) =>
      typeof entry.name === 'string'
      && entry.name.trim()
      && Number.isFinite(entry.amount)
      && entry.amount >= 0
      && Number.isFinite(entry.ratio ?? 1)
      && (entry.ratio ?? 1) > 0
    );
  const total = valid.reduce((sum, { entry }) => sum + entry.amount, 0);
  if (valid.length === 0) {
    return { total: 0, perPerson: 0, balances: [] };
  }
  const totalRatio = valid.reduce((sum, { entry }) => sum + (entry.ratio ?? 1), 0);
  const roundToUnit = (amount) => Math.round(amount / roundingUnit) * roundingUnit;
  const perPerson = roundToUnit(total / totalRatio);
  const balances = valid.map(({ entry, index }) => {
    const share = roundToUnit((total * (entry.ratio ?? 1)) / totalRatio);
    return {
      index,
      name: entry.name.trim(),
      amount: entry.amount,
      ratio: entry.ratio ?? 1,
      share,
      diff: entry.amount - share
    };
  });
  return { total, perPerson, balances };
}

export function updateEntry(entries, index, changes) {
  if (!Array.isArray(entries) || !entries[index] || !changes || typeof changes !== 'object') {
    return entries;
  }
  if (changes.amount !== undefined && (!Number.isFinite(changes.amount) || changes.amount < 0)) {
    return entries;
  }
  if (changes.ratio !== undefined && (!Number.isFinite(changes.ratio) || changes.ratio <= 0)) {
    return entries;
  }
  return entries.map((entry, entryIndex) =>
    entryIndex === index ? { ...entry, ...changes } : entry
  );
}

export function updateEntryAmount(entries, index, amount) {
  return updateEntry(entries, index, { amount });
}

export function createCsv(entries, roundingUnit = 1) {
  const escapeCsv = (value) => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const result = calculateSplit(entries, roundingUnit);
  const rows = [
    ['名前', '立替額', '負担比率', '負担目安', '差額'],
    ...result.balances.map((balance) => [
      balance.name,
      balance.amount,
      balance.ratio,
      balance.share,
      balance.diff
    ])
  ];

  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}