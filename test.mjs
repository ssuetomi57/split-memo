import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSplit, createCsv, updateEntry, updateEntryAmount } from './app.js';

test('calculates equal split and balance diff', () => {
  const result = calculateSplit([
    { name: 'A', amount: 4000 },
    { name: 'B', amount: 2000 }
  ]);
  assert.equal(result.total, 6000);
  assert.equal(result.perPerson, 3000);
  assert.equal(result.balances[0].diff, 1000);
  assert.equal(result.balances[1].diff, -1000);
  assert.equal(result.balances[0].share, 3000);
});

test('calculates weighted shares and rounds to the configured unit', () => {
  const result = calculateSplit([
    { name: 'A', amount: 4000, ratio: 1 },
    { name: 'B', amount: 6000, ratio: 2 }
  ], 100);

  assert.equal(result.perPerson, 3300);
  assert.equal(result.balances[0].share, 3300);
  assert.equal(result.balances[1].share, 6700);
});

test('uses equal ratios for entries without a ratio', () => {
  const result = calculateSplit([
    { name: 'A', amount: 100 },
    { name: 'B', amount: 300 }
  ]);
  assert.deepEqual(result.balances.map(({ ratio, share }) => ({ ratio, share })), [
    { ratio: 1, share: 200 },
    { ratio: 1, share: 200 }
  ]);
});

test('rejects invalid rounding units and ignores non-positive ratios', () => {
  assert.throws(() => calculateSplit([], 0), RangeError);
  assert.throws(() => calculateSplit([], 1.5), RangeError);
  const result = calculateSplit([
    { name: 'A', amount: 100, ratio: 0 },
    { name: 'B', amount: 300, ratio: 1 }
  ]);
  assert.equal(result.balances.length, 1);
  assert.equal(result.balances[0].share, 300);
});

test('handles empty input safely', () => {
  const result = calculateSplit([]);
  assert.equal(result.total, 0);
  assert.equal(result.balances.length, 0);
});

test('creates CSV with escaped names and balance values', () => {
  const csv = createCsv([
    { name: '山田,太郎', amount: 4000 },
    { name: '佐藤', amount: 2000 }
  ]);
  assert.equal(
    csv,
    '名前,立替額,負担比率,負担目安,差額\r\n"山田,太郎",4000,1,3000,1000\r\n佐藤,2000,1,3000,-1000'
  );
});

test('updates only the selected entry amount', () => {
  const entries = [
    { name: 'A', amount: 4000 },
    { name: 'B', amount: 2000 }
  ];
  const updated = updateEntryAmount(entries, 1, 3500);

  assert.deepEqual(updated, [
    { name: 'A', amount: 4000 },
    { name: 'B', amount: 3500 }
  ]);
  assert.equal(entries[1].amount, 2000);
});

test('rejects invalid updated amounts', () => {
  const entries = [{ name: 'A', amount: 4000 }];
  assert.equal(updateEntryAmount(entries, 0, -1), entries);
  assert.equal(updateEntryAmount(entries, 0, Number.NaN), entries);
});

test('updates amount and ratio without mutating other entries', () => {
  const entries = [
    { name: 'A', amount: 4000, ratio: 1 },
    { name: 'B', amount: 2000, ratio: 1 }
  ];
  const updated = updateEntry(entries, 1, { amount: 3000, ratio: 2 });

  assert.deepEqual(updated, [
    { name: 'A', amount: 4000, ratio: 1 },
    { name: 'B', amount: 3000, ratio: 2 }
  ]);
  assert.equal(updateEntry(entries, 1, { ratio: 0 }), entries);
});