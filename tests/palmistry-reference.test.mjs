import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterItems, countByKind, compareItems, validateReference, CATEGORIES } from '../js/core/palmistry.js';

const d = JSON.parse(readFileSync(new URL('../content/data/palmistry-reference.json', import.meta.url), 'utf8'));
const L = d.items;

test('referência: 6 formatos, 5 dedos, 9 montes, 6 linhas, 8 secundárias e 8 marcas, com campos completos', () => {
  assert.deepEqual(validateReference(d), []);
  assert.deepEqual(countByKind(L), { format: 6, finger: 5, mount: 9, line: 6, secondary: 8, mark: 8 });
  assert.deepEqual(Object.keys(CATEGORIES), ['format', 'finger', 'mount', 'line', 'secondary', 'mark']);
});

test('referência: avisos críticos sobre a linha da Vida e a linha da Saúde', () => {
  assert.match(L.find(i => i.id === 'vida').symbol, /não à duração da vida/);
  assert.match(L.find(i => i.id === 'linha-mercurio').symbol, /não autoriza avaliação clínica/);
  assert.match(d.source, /personalidade, saúde ou destino/);
});

test('filtros e comparação', () => {
  assert.equal(filterItems(L, { kind: 'mount' }).length, 9);
  assert.equal(filterItems(L, { query: 'SATURNO' }).length >= 3, true);
  assert.equal(filterItems(L, { query: 'intuicao', kind: 'mount' })[0].id, 'lua');
  assert.equal(filterItems(L, { query: 'zzz' }).length, 0);
  const c = compareItems(L.find(i => i.id === 'venus'), L.find(i => i.id === 'lua'));
  assert.equal(c[0].same, true); assert.equal(c[2].same, false);
});
