import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const file = j('content/lessons/tarot-chapter-04.json');
const sheets = j('content/data/tarot-major-arcana.json').sheets;
const ids = ['l1', 'l2', 'l3', 'l4'];
const chapter = { id: 'ch04', lessons: ids.map(id => ({ id })) };
const ranges = { l1: [], l2: [0, 7], l3: [8, 14], l4: [15, 21] };
const sheetsIn = id => file.lessons[id].blocks.filter(b => b.type === 'cardsheet').map(b => b.card);

test('Cap. 4 aulas: contrato válido (fichas existentes, exercícios íntegros)', () => {
  assert.deepEqual(V.validateLessons(chapter, file, { sheetIds: new Set(sheets.map(s => s.id)) }), []);
});

test('Cap. 4 aulas: cada Arcano Maior aparece uma única vez, no grupo e na ordem certos', () => {
  const all = [];
  for (const id of ids) {
    const got = sheetsIn(id); all.push(...got);
    const [a, b] = ranges[id].length ? ranges[id] : [1, 0];
    const want = []; for (let n = a; n <= b; n++) want.push('maj-' + String(n).padStart(2, '0'));
    assert.deepEqual(got, want, id);
  }
  assert.equal(new Set(all).size, 22);
});

test('Cap. 4 aulas: objetivos, exercício obrigatório e nota epistêmica em cada aula', () => {
  for (const id of ids) {
    const bl = file.lessons[id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i);
    assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 3, id + ' exercícios');
    assert.ok(bl.some(b => b.type === 'note'), id + ' nota');
  }
});

test('Cap. 4 aulas: a aula 1 distingue fato, doutrina, interpretação e alegação', () => {
  const kinds = new Set(file.lessons.l1.blocks.filter(b => b.type === 'note').map(b => b.kind));
  for (const k of ['fact', 'doctrine', 'interpretation', 'claim']) assert.ok(kinds.has(k), k);
});

test('Cap. 4 aulas: exercícios de ordenação listam itens distintos; mcq tem 5 opções', () => {
  for (const id of ids) for (const b of file.lessons[id].blocks.filter(b => b.type === 'exercise')) {
    if (b.ex === 'mcq') assert.equal(b.o.length, 5, `${id}/${b.id}`);
    if (b.ex === 'order') assert.equal(new Set(b.items).size, b.items.length, `${id}/${b.id}`);
    assert.ok(b.e && b.e.length > 10, `${id}/${b.id} explicação`);
  }
});

test('Cap. 4 aulas: aula 1 cita a numeração de Marselha usada nas fichas', () => {
  const txt = JSON.stringify(file.lessons.l1.blocks);
  assert.match(txt, /Marselha/); assert.match(txt, /VIII/); assert.match(txt, /XI/);
});
