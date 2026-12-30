import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterRunes, compareRunes, layersOf, drawRunes, validateRunes, ETTIR } from '../js/core/runes.js';
import { makeRng } from '../js/core/rng.js';

const d = JSON.parse(readFileSync(new URL('../content/data/runes-elder-futhark.json', import.meta.url), 'utf8'));
const L = d.runes;

test('runas: 24 fichas na ordem do Elder Futhark, três Ættir de oito, campos completos', () => {
  assert.deepEqual(validateRunes(d), []);
  assert.equal(L[0].id, 'fehu'); assert.equal(L[5].id, 'kenaz'); assert.equal(L[23].id, 'othala');
  for (const e of [1, 2, 3]) assert.equal(L.filter(r => r.ett === e).length, 8);
  assert.deepEqual(L.slice(0, 6).map(r => r.translit), ['f', 'u', 'þ', 'a', 'r', 'k']);
  assert.deepEqual(d.ettir.map(e => e.name), Object.values(ETTIR));
});

test('runas: Perthro marcada como incerta e a fonte distingue pesquisa de esoterismo moderno', () => {
  const p = L.find(r => r.id === 'perthro');
  assert.match(p.nameMeaning, /desconhecido/); assert.match(p.history, /incerto/);
  assert.match(d.source, /não são significados históricos/);
  assert.ok(d.refs.some(x => /esotérico moderno/.test(x)) && d.refs.some(x => /acadêmica/.test(x)));
});

test('runas: nenhuma ficha promete resultado e a consulta é reflexiva', () => {
  for (const r of L) assert.match(r.example, /sem (prever|prometer|garantir|presumir|determinar|apontar|tratar|prescrever)|incerto/i, r.id);
});

test('filtros e comparação', () => {
  assert.equal(filterRunes(L, { ett: 2 }).length, 8); assert.equal(filterRunes(L, { ett: '0' }).length, 24); assert.equal(filterRunes(L, { ett: '3' }).length, 8);
  assert.equal(filterRunes(L, { query: 'ᚠ' })[0].id, 'fehu');
  assert.equal(filterRunes(L, { query: 'AUROQUE' })[0].id, 'uruz');
  assert.equal(filterRunes(L, { query: 'zzz' }).length, 0);
  const c = compareRunes(L[0], L[1]); assert.equal(c[0].same, true); assert.equal(c[1].same, false);
  assert.equal(layersOf(L[0]).map(x => x[0]).join(), 'historical,mythological,modern');
});

test('sorteio de estudo: tamanhos 1/3/5/9, sem repetição e reprodutível por semente', () => {
  for (const n of [1, 3, 5, 9]) { const r = drawRunes(L, n, makeRng(7)); assert.equal(r.length, n); assert.equal(new Set(r.map(x => x.id)).size, n); }
  assert.deepEqual(drawRunes(L, 5, makeRng(3)).map(r => r.id), drawRunes(L, 5, makeRng(3)).map(r => r.id));
  assert.throws(() => drawRunes(L, 4, makeRng(1)));
});

test('posições dos métodos: uma por runa sorteada, em 1/3/5/9', async () => {
  const { SPREADS, DRAW_SIZES } = await import('../js/core/runes.js');
  for (const n of DRAW_SIZES) assert.equal(SPREADS[n].length, n);
});
