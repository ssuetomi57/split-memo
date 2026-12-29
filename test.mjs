import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSplit, createCsv } from './app.js';

test('calculates equal split and balance diff', () => {
  const result = calculateSplit([
    { name: 'A', amount: 4000 },
    { name: 'B', amount: 2000 }
  ]);
  assert.equal(result.total, 6000);
  assert.equal(result.perPerson, 3000);
  assert.equal(result.balances[0].diff, 1000);
  assert.equal(result.balances[1].diff, -1000);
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
    '名前,立替額,差額\r\n"山田,太郎",4000,1000\r\n佐藤,2000,-1000'
  );
});