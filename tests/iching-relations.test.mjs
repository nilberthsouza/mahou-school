import test from 'node:test';
import assert from 'node:assert/strict';
import { hexagram, relations, pairOf, reverse, complement } from '../js/core/iching.js';

test('pairOf: pares 1-2, 3-4, ..., 63-64, e é involutivo', () => {
  assert.equal(pairOf(1), 2); assert.equal(pairOf(2), 1); assert.equal(pairOf(63), 64); assert.equal(pairOf(64), 63);
  for (let n = 1; n <= 64; n++) assert.equal(pairOf(pairOf(n)), n);
  assert.throws(() => pairOf(0)); assert.throws(() => pairOf(65));
});

test('relations: o par é o hexagrama invertido ou, nos simétricos, o complementar', () => {
  for (let n = 1; n <= 64; n++) {
    const r = relations(n);
    assert.ok(r.pair === r.reverse || r.pair === r.complement, `par de ${n}`);
    if (r.reverse !== n) assert.equal(r.pair, r.reverse, `par de ${n} é o invertido`);
  }
});

test('relations: complementar e invertido são involutivos; exemplos conhecidos', () => {
  for (let n = 1; n <= 64; n++) {
    assert.equal(relations(relations(n).complement).complement, n);
    assert.equal(relations(relations(n).reverse).reverse, n);
  }
  assert.deepEqual(relations(1), { pair: 2, reverse: 1, complement: 2, nuclear: 1 });
  assert.deepEqual(relations(11), { pair: 12, reverse: 12, complement: 12, nuclear: 54 });
  assert.equal(relations(3).nuclear, 23);
  assert.equal(relations(3).reverse, 4);
  assert.deepEqual(hexagram(relations(3).complement).lines, complement(hexagram(3).lines));
  assert.deepEqual(hexagram(relations(3).reverse).lines, reverse(hexagram(3).lines));
});
