import test from 'node:test';
import assert from 'node:assert/strict';
import { renderRelations, renderSequence } from '../js/ui/relationview.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1) }]));
const ctx = { catalog };

test('relationview: nuclear, invertido, complementar e par, com links', () => {
  const h = renderRelations([11], ctx);
  for (const n of [11, 54, 12]) assert.ok(h.includes(`#/hexagram/${n}`), String(n));
  assert.match(h, /nuclear/i); assert.match(h, /invertido/i); assert.match(h, /complementar/i); assert.match(h, /par/i);
  assert.equal(renderRelations([99], ctx), '');
});

test('relationview: sequência Céu Anterior mostra posição, hexagrama e binário', () => {
  const h = renderSequence('fuxi', 1, 4, ctx);
  assert.ok(h.includes('#/hexagram/43')); assert.match(h, /111110/); assert.match(h, /Céu Anterior/i);
  const k = renderSequence('kingwen', 1, 3, ctx); assert.ok(k.includes('#/hexagram/3')); assert.match(k, /King Wen/i);
});

test('relationview: blocos relations e sequence são despachados e validados', () => {
  assert.match(renderBlocks([{ type: 'relations', hexagrams: [11] }], () => false, ctx), /Nome 54/);
  assert.match(renderBlocks([{ type: 'sequence', kind: 'fuxi', from: 1, to: 2 }], () => false, ctx), /Nome 43/);
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const ex = id => ({ type: 'exercise', id, ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' });
  const mk = b => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, b, ex('a'), ex('b')] } } });
  const ids = new Set(Array.from({ length: 64 }, (_, i) => i + 1));
  assert.deepEqual(validateLessons(ch, mk({ type: 'relations', hexagrams: [1, 2] }), { hexagramIds: ids }), []);
  assert.ok(validateLessons(ch, mk({ type: 'relations', hexagrams: [99] }), { hexagramIds: ids }).some(m => /relations/.test(m)));
  assert.deepEqual(validateLessons(ch, mk({ type: 'sequence', kind: 'fuxi', from: 1, to: 8 }), { hexagramIds: ids }), []);
  assert.ok(validateLessons(ch, mk({ type: 'sequence', kind: 'xyz', from: 1, to: 8 }), { hexagramIds: ids }).some(m => /sequence/.test(m)));
  assert.ok(validateLessons(ch, mk({ type: 'sequence', kind: 'fuxi', from: 5, to: 99 }), { hexagramIds: ids }).some(m => /sequence/.test(m)));
});
