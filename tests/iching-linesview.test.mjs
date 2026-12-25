import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLinesAnalysis } from '../js/ui/linesview.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const cat = { 63: { n: 63, pt: 'Depois da Conclusão' }, 1: { n: 1, pt: 'O Criativo' } };

test('linesview: mostra as seis linhas, de cima para baixo, com nome, posição própria, centralidade e correspondência', () => {
  const h = renderLinesAnalysis([63], { catalog: cat });
  assert.match(h, /Depois da Conclusão/);
  for (const nm of ['初九', '六二', '九三', '六四', '九五', '上六']) assert.ok(h.includes(nm), nm);
  assert.ok(h.indexOf('上六') < h.indexOf('初九'), 'topo primeiro');
  assert.equal((h.match(/data-proper="true"/g) || []).length, 6);
  assert.match(h, /central/i); assert.match(h, /corresponde/i);
  assert.match(h, /<table/); assert.match(h, /scope="col"/);
});

test('linesview: hexagrama 1 tem três linhas fora da posição própria; número inexistente é ignorado', () => {
  const h = renderLinesAnalysis([1, 99], { catalog: cat });
  assert.equal((h.match(/data-proper="false"/g) || []).length, 3);
  assert.ok(!h.includes('99'));
});

test('linesview: bloco linesanalysis é despachado e validado por hexagramIds', () => {
  assert.match(renderBlocks([{ type: 'linesanalysis', hexagrams: [63] }], () => false, { catalog: cat }), /Depois da Conclusão/);
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const file = { lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, { type: 'linesanalysis', hexagrams: [99] },
    { type: 'exercise', id: 'a', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }, { type: 'exercise', id: 'b', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }] } } };
  assert.ok(validateLessons(ch, file, { hexagramIds: new Set([1, 63]) }).some(m => /linesanalysis/.test(m)));
});
