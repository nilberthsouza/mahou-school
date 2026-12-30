import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterSpirits, countByRank, totalLegions, RANKS } from '../js/core/goetia-catalog.js';

const d = JSON.parse(readFileSync(new URL('../content/data/goetia-spirits.json', import.meta.url), 'utf8'));
const L = d.spirits;

test('catálogo: 72 entradas numeradas de 1 a 72, ids únicos, patentes válidas', () => {
  assert.equal(L.length, 72);
  assert.deepEqual(L.map(s => s.n), Array.from({ length: 72 }, (_, i) => i + 1));
  assert.equal(new Set(L.map(s => s.id)).size, 72);
  for (const s of L) { assert.ok(s.ranks.length >= 1 && s.ranks.every(r => RANKS.includes(r)), s.name); assert.ok(s.legions > 0); assert.ok(s.described); }
  assert.ok(d.verifyAgainst.length >= 3);
  assert.match(d.source, /Mathers/); assert.match(d.source, /Sloane/);
});

test('catálogo: dados-chave conferidos (Bael 1º rei, Andromalius 72º, Paimon 200 legiões)', () => {
  assert.equal(L[0].name, 'Bael'); assert.deepEqual(L[0].ranks, ['rei']);
  assert.equal(L[71].name, 'Andromalius');
  assert.equal(L.find(s => s.name === 'Paimon').legions, 200);
  assert.equal(countByRank(L).rei, 9);
});

test('filtros: por patente, por nome sem acento e por variante', () => {
  assert.equal(filterSpirits(L, { rank: 'cavaleiro' }).length, 1);
  assert.equal(filterSpirits(L, { query: 'asmodai' })[0].name, 'Asmoday');
  assert.equal(filterSpirits(L, { query: 'BAEL', rank: 'rei' }).length >= 1, true);
  assert.equal(filterSpirits(L, { query: 'zzz' }).length, 0);
  assert.equal(totalLegions(L), L.reduce((n, s) => n + s.legions, 0));
});

test('catálogo: sem texto operacional nas atribuições', () => {
  const txt = JSON.stringify(L).toLowerCase();
  for (const bad of ['passo a passo', 'como evocar', 'receita de', 'conjuração', 'invocar']) assert.ok(!txt.includes(bad), bad);
});

test('catálogo: valores corrigidos após conferência com Mathers (1904)', () => {
  const g = n => L.find(s => s.name === n);
  assert.equal(g('Bifrons').legions, 6); assert.equal(g('Ose').legions, 30);
  assert.equal(g('Valac').legions, 38); assert.equal(g('Haures').legions, 36);
  assert.equal(g('Belial').legions, 50); assert.equal(g('Belial').legionsSloane3825, 80);
  assert.ok(g('Gamigin').variants.includes('Samigina') && g('Bathin').variants.includes('Bathim'));
  assert.deepEqual(g('Ipos').ranks.sort(), ['conde', 'príncipe']);
});
