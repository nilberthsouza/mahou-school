import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hexagram, relations, fuxiOrder, fuxiPosition, orbitOf, symmetryOrbits, nuclearChain, TRIGRAM_ELEMENT, WUXING_GENERATES, WUXING_CONTROLS, wuxingRelation, hexagramElements } from '../js/core/iching.js';

const j = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const all = Array.from({ length: 64 }, (_, i) => i + 1);

test('Céu Anterior (Fu Xi): ordem binária de Qian a Kun, permutação dos 64', () => {
  const o = fuxiOrder();
  assert.equal(o.length, 64); assert.deepEqual([...o].sort((a, b) => a - b), all);
  assert.deepEqual(o.slice(0, 8), [1, 43, 14, 34, 9, 5, 26, 11]);
  assert.equal(o[63], 2); assert.equal(o[32], 44); assert.equal(o[31], 24);
  all.forEach(n => assert.equal(o[fuxiPosition(n) - 1], n));
  assert.equal(fuxiPosition(1), 1); assert.equal(fuxiPosition(2), 64);
});

test('Céu Anterior: posições p e 65-p são complementares; a linha de baixo é o bit mais significativo', () => {
  const o = fuxiOrder();
  for (let p = 1; p <= 64; p++) assert.equal(relations(o[p - 1]).complement, o[64 - p]);
  for (let p = 1; p <= 64; p++) { const v = 64 - p; const l = hexagram(o[p - 1]).lines; for (let i = 0; i < 6; i++) assert.equal(l[i], (v >> (5 - i)) & 1); }
});

test('órbitas por inversão e complemento: 20 classes (8 de 2 e 12 de 4)', () => {
  const orbs = symmetryOrbits();
  assert.equal(orbs.length, 20);
  assert.equal(orbs.filter(o => o.length === 2).length, 8); assert.equal(orbs.filter(o => o.length === 4).length, 12);
  assert.deepEqual(orbs.flat().sort((a, b) => a - b), all);
  for (const n of all) { const r = relations(n); const o = orbitOf(n); for (const x of [n, r.reverse, r.complement]) assert.ok(o.includes(x)); assert.deepEqual(o, [...o].sort((a, b) => a - b)); }
  assert.deepEqual(orbitOf(1), [1, 2]); assert.deepEqual(orbitOf(11), [11, 12]);
});

test('hexagrama nuclear: 16 imagens possíveis e cadeias que terminam em ciclos', () => {
  assert.equal(new Set(all.map(n => relations(n).nuclear)).size, 16);
  assert.deepEqual(nuclearChain(1), { path: [], cycle: [1] }); assert.deepEqual(nuclearChain(2), { path: [], cycle: [2] });
  assert.deepEqual(nuclearChain(11), { path: [11, 54], cycle: [63, 64] });
  assert.deepEqual(nuclearChain(3), { path: [3, 23], cycle: [2] });
  const cycles = new Set(all.map(n => [...nuclearChain(n).cycle].sort((a, b) => a - b).join('-')));
  assert.deepEqual([...cycles].sort(), ['1', '2', '63-64']);
});

test('Wu Xing: elementos dos trigramas coincidem com as fichas; geração e controle são ciclos de 5', () => {
  const tri = j('content/data/iching-trigrams.json').trigrams;
  for (const t of tri) assert.equal(TRIGRAM_ELEMENT[t.id], t.element, t.id);
  assert.equal(Object.keys(WUXING_GENERATES).length, 5); assert.equal(new Set(Object.values(WUXING_GENERATES)).size, 5);
  assert.equal(new Set(Object.values(WUXING_CONTROLS)).size, 5);
  assert.equal(WUXING_GENERATES.Madeira, 'Fogo'); assert.equal(WUXING_GENERATES['Água'], 'Madeira'); assert.equal(WUXING_CONTROLS.Madeira, 'Terra');
  assert.equal(wuxingRelation('Madeira', 'Madeira'), 'same'); assert.equal(wuxingRelation('Madeira', 'Fogo'), 'generates');
  assert.equal(wuxingRelation('Fogo', 'Madeira'), 'generated-by'); assert.equal(wuxingRelation('Madeira', 'Terra'), 'controls'); assert.equal(wuxingRelation('Terra', 'Madeira'), 'controlled-by');
});

test('elementos de um hexagrama: superior e inferior com a relação do superior para o inferior', () => {
  assert.deepEqual(hexagramElements(1), { upper: 'Metal', lower: 'Metal', relation: 'same' });
  const e = hexagramElements(11); assert.equal(e.upper, 'Terra'); assert.equal(e.lower, 'Metal'); assert.equal(e.relation, 'generates');
  const counts = {}; for (const n of all) { const r = hexagramElements(n).relation; counts[r] = (counts[r] || 0) + 1; }
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 64);
  assert.ok(Object.keys(counts).length === 5);
});
