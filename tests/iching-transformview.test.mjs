import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTransformation } from '../js/ui/transformview.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1), hanzi: '乾' }]));
const trigrams = { qian: { pt: 'O Criativo', symbol: '☰' }, xun: { pt: 'O Suave', symbol: '☴' } };

test('transformview: mostra original, linhas mutáveis marcadas, resultante e trigramas novos', () => {
  const h = renderTransformation([{ of: 1, positions: [1] }], { catalog, trigrams });
  assert.ok(h.includes('#/hexagram/1')); assert.ok(h.includes('#/hexagram/44'));
  assert.match(h, /linha 1/i); assert.match(h, /mutáve/i);
  assert.equal((h.match(/class="ln [a-z]+ changing"/g) || []).length, 1);
  assert.match(h, /trigrama inferior/i); assert.match(h, /O Suave/); assert.match(h, /sem mudança/i);
});

test('transformview: sem linhas mutáveis não há resultante', () => {
  const h = renderTransformation([{ of: 5, positions: [] }], { catalog, trigrams });
  assert.match(h, /sem linhas mutáveis/i); assert.ok(!h.includes('#/hexagram/6"'));
});

test('transformview: bloco transformation é despachado, ignora hexagrama inexistente e é validado', () => {
  assert.match(renderBlocks([{ type: 'transformation', cases: [{ of: 1, positions: [1] }] }], () => false, { catalog, trigrams }), /Nome 44/);
  assert.equal(renderTransformation([{ of: 99, positions: [1] }], { catalog, trigrams }).includes('99'), false);
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const mk = of => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, { type: 'transformation', cases: [{ of, positions: [1] }] },
    { type: 'exercise', id: 'a', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }, { type: 'exercise', id: 'b', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }] } } });
  const ids = new Set([1, 5]);
  assert.deepEqual(validateLessons(ch, mk(1), { hexagramIds: ids }), []);
  assert.ok(validateLessons(ch, mk(99), { hexagramIds: ids }).some(m => /transformation/.test(m)));
});
