import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeConsultation, ZHUXI_TEXT, zhuXiRule, relations, transformation } from '../js/core/iching.js';
import { renderConsultation } from '../js/ui/consultview.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

test('consulta sem linhas mutáveis: só o original, julgamento do original', () => {
  const a = analyzeConsultation([7, 7, 7, 7, 7, 7]);
  assert.equal(a.original.number, 1); assert.equal(a.resulting, null); assert.deepEqual(a.changingPositions, []);
  assert.equal(a.rule.code, 'original-judgment'); assert.equal(a.nuclear, 1);
  assert.deepEqual(a.elements, { upper: 'Metal', lower: 'Metal', relation: 'same' });
  assert.deepEqual(a.counts, { yang: 6, yin: 0, changing: 0 });
});

test('consulta com linhas mutáveis: original, resultante, trigramas e convenção', () => {
  const a = analyzeConsultation([9, 7, 7, 7, 7, 7]);
  assert.equal(a.original.number, 1); assert.equal(a.resulting.number, 44); assert.deepEqual(a.changingPositions, [1]);
  assert.deepEqual(a.trigramsChanged, { upper: false, lower: true }); assert.equal(a.rule.code, 'one-line');
  const b = analyzeConsultation([6, 6, 6, 6, 6, 6]);
  assert.equal(b.original.number, 2); assert.equal(b.resulting.number, 1); assert.equal(b.rule.code, 'resulting-judgment'); assert.deepEqual(b.counts, { yang: 0, yin: 6, changing: 6 });
  const c = analyzeConsultation([6, 8, 9, 7, 6, 8]);
  const t = transformation(c.original.number, c.changingPositions);
  assert.equal(c.resulting.number, t.resulting.number); assert.equal(c.nuclear, relations(c.original.number).nuclear);
  assert.deepEqual(c.rule, zhuXiRule(c.changingPositions)); assert.equal(c.counts.changing, 3);
});

test('consulta inválida lança erro; texto da convenção cobre os sete códigos', () => {
  assert.throws(() => analyzeConsultation([7, 7, 7, 7, 7])); assert.throws(() => analyzeConsultation([7, 7, 7, 7, 7, 5]));
  for (const code of ['original-judgment', 'one-line', 'two-lines', 'both-judgments', 'resulting-two-lines', 'resulting-line', 'resulting-judgment']) assert.ok(ZHUXI_TEXT[code], code);
});

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1) }]));
const trigrams = { qian: { pt: 'Céu', symbol: '☰' }, xun: { pt: 'Vento', symbol: '☴' } };
const ctx = { catalog, trigrams };

test('consultview: pergunta escapada, valores, original, nuclear, resultante e convenção', () => {
  const h = renderConsultation([{ question: 'Devo <b>mudar</b>?', values: [9, 7, 7, 7, 7, 7] }], ctx);
  assert.ok(!h.includes('<b>mudar')); assert.match(h, /Devo &lt;b&gt;mudar/);
  for (const n of [1, 44]) assert.ok(h.includes(`#/hexagram/${n}`), String(n));
  assert.match(h, /linha 1/i); assert.match(h, /nuclear/i); assert.ok(h.includes(ZHUXI_TEXT['one-line'])); assert.match(h, /\b9\b/);
  const s = renderConsultation([{ values: [7, 7, 7, 7, 7, 7] }], ctx);
  assert.match(s, /sem linhas mutáveis/i); assert.equal(renderConsultation([{ values: [7, 7, 7, 7, 7, 5] }], ctx), '');
});

test('bloco consultation é despachado e validado', () => {
  assert.match(renderBlocks([{ type: 'consultation', cases: [{ values: [6, 6, 6, 6, 6, 6] }] }], () => false, ctx), /Nome 2/);
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const ex = id => ({ type: 'exercise', id, ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' });
  const mk = values => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, { type: 'consultation', cases: [{ values }] }, ex('a'), ex('b')] } } });
  assert.deepEqual(validateLessons(ch, mk([7, 8, 9, 6, 7, 8]), {}), []);
  assert.ok(validateLessons(ch, mk([7, 8, 9, 6, 7]), {}).some(m => /consultation/.test(m)));
  assert.ok(validateLessons(ch, mk([7, 8, 9, 6, 7, 10]), {}).some(m => /consultation/.test(m)));
});
