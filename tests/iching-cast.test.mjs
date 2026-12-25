import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/rng.js';
import { castCoins, castHexagram, lineProbabilities, checkCastRecord, lineFromSum, reading, coinSum } from '../js/core/iching.js';

test('castCoins: três faces, soma e linha coerentes', () => {
  const rng = makeRng(11);
  for (let i = 0; i < 500; i++) {
    const c = castCoins(rng);
    assert.equal(c.faces.length, 3);
    assert.equal(c.sum, coinSum(c.faces));
    assert.deepEqual(c.line, lineFromSum(c.sum));
  }
});

test('lineProbabilities: moedas 1/8, 3/8, 3/8, 1/8 e varetas 1/16, 5/16, 7/16, 3/16', () => {
  assert.deepEqual(lineProbabilities('coins'), { 6: 1 / 8, 7: 3 / 8, 8: 3 / 8, 9: 1 / 8 });
  assert.deepEqual(lineProbabilities('yarrow'), { 6: 1 / 16, 7: 5 / 16, 8: 7 / 16, 9: 3 / 16 });
  for (const m of ['coins', 'yarrow']) assert.equal(Object.values(lineProbabilities(m)).reduce((a, b) => a + b, 0), 1);
  assert.throws(() => lineProbabilities('dados'));
});

test('lineProbabilities: moedas conferem com a enumeração das 8 combinações', () => {
  const c = { 6: 0, 7: 0, 8: 0, 9: 0 };
  for (let m = 0; m < 8; m++) c[coinSum([!!(m & 1), !!(m & 2), !!(m & 4)])]++;
  for (const k of [6, 7, 8, 9]) assert.equal(c[k] / 8, lineProbabilities('coins')[k]);
});

test('castHexagram: seis linhas da base ao topo, leitura coerente, reprodutível pela semente', () => {
  for (const method of ['coins', 'yarrow']) {
    const a = castHexagram(makeRng(7), method), b = castHexagram(makeRng(7), method);
    assert.deepEqual(a, b);
    assert.equal(a.method, method); assert.equal(a.lines.length, 6);
    assert.deepEqual(a.reading, reading(a.lines.map(l => l.line)));
    a.lines.forEach((l, i) => { assert.equal(l.pos, i + 1); assert.ok([6, 7, 8, 9].includes(l.line.value)); });
    if (method === 'coins') a.lines.forEach(l => assert.equal(l.faces.length, 3));
    else a.lines.forEach(l => assert.equal(l.trace.changes.length, 3));
  }
  assert.throws(() => castHexagram(makeRng(1), 'dados'));
});

test('checkCastRecord: aponta contagem errada e valores fora de 6 a 9', () => {
  assert.deepEqual(checkCastRecord([7, 8, 7, 7, 8, 9]), []);
  assert.deepEqual(checkCastRecord([7, 8, 5, 9, 7, 6]), [{ pos: 3, problem: 'range', value: 5 }]);
  assert.deepEqual(checkCastRecord([7, 8, 10, 9, 7, 12]), [{ pos: 3, problem: 'range', value: 10 }, { pos: 6, problem: 'range', value: 12 }]);
  assert.deepEqual(checkCastRecord([7, 8, 7, 9, 7]), [{ problem: 'count', count: 5 }]);
  assert.deepEqual(checkCastRecord([7, 8, 7, 9, 7, 6, 8]), [{ problem: 'count', count: 7 }]);
});
