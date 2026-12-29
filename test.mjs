import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSplit } from './app.js';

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