import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/rng.js';
import { transformation, changingCountWeights, CHANGING_DENOM, zhuXiRule, castHexagram, lineProbabilities, hexagram, changedHexagram } from '../js/core/iching.js';

test('transformation: original, resultante e trigramas novos', () => {
  const t = transformation(1, [1]);
  assert.equal(t.original.number, 1); assert.equal(t.resulting.number, 44);
  assert.deepEqual([t.original.upper, t.original.lower, t.resulting.upper, t.resulting.lower], ['qian', 'qian', 'qian', 'xun']);
  assert.deepEqual(t.trigramsChanged, { upper: false, lower: true });
  assert.deepEqual(t.positions, [1]);
  const all = transformation(11, [1, 2, 3, 4, 5, 6]);
  assert.equal(all.resulting.number, 12); assert.deepEqual(all.trigramsChanged, { upper: true, lower: true });
  const none = transformation(5, []);
  assert.equal(none.resulting, null); assert.deepEqual(none.trigramsChanged, { upper: false, lower: false });
  assert.throws(() => transformation(65, [])); assert.throws(() => transformation(1, [7]));
});

test('transformation: coerente com changedHexagram para todos os hexagramas e subconjuntos', () => {
  for (let n = 1; n <= 64; n++) for (let m = 1; m < 64; m += 5) {
    const pos = [1, 2, 3, 4, 5, 6].filter(p => m & (1 << (p - 1)));
    const t = transformation(n, pos);
    assert.equal(t.resulting.number, changedHexagram(n, pos));
    assert.equal(t.trigramsChanged.lower, pos.some(p => p <= 3)); assert.equal(t.trigramsChanged.upper, pos.some(p => p >= 4));
  }
});

test('changingCountWeights: binomial (1/4 de linha mutável) sobre 4096, soma 4096', () => {
  assert.equal(CHANGING_DENOM, 4096);
  assert.deepEqual(changingCountWeights(), [729, 1458, 1215, 540, 135, 18, 1]);
  assert.equal(changingCountWeights().reduce((a, b) => a + b, 0), 4096);
});

test('a probabilidade de linha mutável é 1/4 nos dois métodos', () => {
  for (const m of ['coins', 'yarrow']) { const p = lineProbabilities(m); assert.equal(p[6] + p[9], 1 / 4); }
});

test('contagem de linhas mutáveis simulada acompanha a distribuição teórica', () => {
  const rng = makeRng(31); const n = 20000; const c = Array(7).fill(0);
  for (let i = 0; i < n; i++) c[castHexagram(rng, 'coins').reading.changingPositions.length]++;
  changingCountWeights().forEach((w, k) => assert.ok(Math.abs(c[k] / n - w / 4096) < 0.012, `k=${k}`));
});

test('zhuXiRule: convenção atribuída a Zhu Xi, de zero a seis linhas mutáveis', () => {
  assert.deepEqual(zhuXiRule([]), { code: 'original-judgment', texts: [{ from: 'original', kind: 'judgment' }], main: null });
  assert.deepEqual(zhuXiRule([3]), { code: 'one-line', texts: [{ from: 'original', kind: 'line', pos: 3 }], main: 3 });
  assert.deepEqual(zhuXiRule([2, 5]), { code: 'two-lines', texts: [{ from: 'original', kind: 'line', pos: 2 }, { from: 'original', kind: 'line', pos: 5 }], main: 5 });
  const three = zhuXiRule([1, 3, 6]);
  assert.equal(three.code, 'both-judgments');
  assert.deepEqual(three.texts, [{ from: 'original', kind: 'judgment' }, { from: 'resulting', kind: 'judgment' }]);
  const four = zhuXiRule([1, 2, 4, 6]);
  assert.equal(four.code, 'resulting-two-lines');
  assert.deepEqual(four.texts, [{ from: 'resulting', kind: 'line', pos: 3 }, { from: 'resulting', kind: 'line', pos: 5 }]); assert.equal(four.main, 3);
  const five = zhuXiRule([1, 2, 3, 4, 6]);
  assert.equal(five.code, 'resulting-line'); assert.deepEqual(five.texts, [{ from: 'resulting', kind: 'line', pos: 5 }]); assert.equal(five.main, 5);
  assert.deepEqual(zhuXiRule([1, 2, 3, 4, 5, 6]), { code: 'resulting-judgment', texts: [{ from: 'resulting', kind: 'judgment' }], main: null });
  assert.throws(() => zhuXiRule([0])); assert.throws(() => zhuXiRule([1, 1]));
});
