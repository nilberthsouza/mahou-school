import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const prac = j('content/practical-exams/tarot-chapter-04-classify.json');
const cards = Object.fromEntries(j('content/data/tarot-cards.json').cards.map(c => [c.id, c]));
const sheets = Object.fromEntries(j('content/data/tarot-major-arcana.json').sheets.map(s => [s.id, s]));
const has = (text, term) => new RegExp(`(^|[^\\p{L}])${term}([^\\p{L}]|$)`, 'u').test(text);
const field = { image: s => s.elements.join(' | '), thoth: s => s.schools.thoth, doctrine: s => s.spiritual };

test('Cap. 4 prática: contrato (classify, 10 por tentativa, banco com folga)', () => {
  assert.equal(prac.kind, 'classify'); assert.equal(prac.count, 10);
  assert.deepEqual(V.validatePractical(prac), []);
  assert.ok(prac.items.length >= prac.count + 6);
});

test('Cap. 4 prática: a opção correta é o nome da carta do item e as opções são cartas dos Maiores', () => {
  for (const it of prac.items) {
    assert.ok(sheets[it.card], it.id);
    assert.equal(it.o[it.a], cards[it.card].name, it.id);
    for (const name of it.o) assert.ok(Object.values(cards).some(c => c.arcana === 'major' && c.name === name), `${it.id} ${name}`);
  }
});

test('Cap. 4 prática: cada item é ancorado na ficha e nenhuma alternativa errada também satisfaz o enunciado', () => {
  for (const it of prac.items) {
    assert.ok(field[it.kind], `${it.id} kind`);
    assert.ok(it.q.includes(it.src), `${it.id}: src deve constar no enunciado`);
    assert.ok(has(field[it.kind](sheets[it.card]), it.src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${it.id}: src fora da ficha de ${it.card}`);
    for (const name of it.o) {
      if (name === cards[it.card].name) continue;
      const other = Object.values(cards).find(c => c.name === name);
      assert.ok(!has(field[it.kind](sheets[other.id]), it.src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${it.id}: ${name} também satisfaz`);
    }
  }
});

test('Cap. 4 prática: cobre os três tipos e ao menos 14 cartas distintas; posições equilibradas', () => {
  assert.equal(new Set(prac.items.map(i => i.kind)).size, 3);
  assert.ok(new Set(prac.items.map(i => i.card)).size >= 14);
  for (let k = 0; k < 5; k++) assert.ok(prac.items.filter(i => i.a === k).length / prac.items.length <= 0.4);
});
