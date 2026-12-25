import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderWingSheet } from '../js/ui/wingsheet.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/data/iching-ten-wings.json', root), 'utf8'));
const by = Object.fromEntries(data.wings.map(w => [w.id, w]));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const IDS = ['tuan1', 'tuan2', 'xiang1', 'xiang2', 'xici1', 'xici2', 'wenyan', 'shuogua', 'xugua', 'zagua'];

test('asas: dez segmentos na ordem tradicional, com nomes e caracteres', () => {
  assert.deepEqual(data.wings.map(w => w.id), IDS);
  data.wings.forEach((w, i) => assert.equal(w.order, i + 1));
  assert.equal(new Set(data.wings.map(w => w.title)).size, 10);
  const hz = { tuan1: '彖傳上', tuan2: '彖傳下', xiang1: '象傳上', xiang2: '象傳下', xici1: '繫辭傳上', xici2: '繫辭傳下', wenyan: '文言傳', shuogua: '說卦傳', xugua: '序卦傳', zagua: '雜卦傳' };
  for (const [id, h] of Object.entries(hz)) assert.equal(by[id].hanzi, h, id);
  assert.match(data.note, /autoria/i); assert.match(data.note, /datação/i);
});

test('asas: campos de texto preenchidos, conceitos e pistas', () => {
  for (const w of data.wings) {
    for (const k of ['title', 'pinyin', 'pt', 'theme', 'context', 'content', 'hexagramRelation', 'philosophical', 'example', 'authorship']) assert.ok(typeof w[k] === 'string' && w[k].length >= 20 || k === 'title' || k === 'pinyin' || k === 'pt', `${w.id}.${k}`);
    assert.ok(w.concepts.length >= 3, w.id + ' conceitos');
    assert.ok(w.clues.length >= 3 && w.clues.every(c => c.length >= 25), w.id + ' pistas');
  }
  for (const k of ['theme', 'content', 'philosophical', 'example']) assert.equal(new Set(data.wings.map(w => w[k])).size, 10, k);
});

test('asas: intervalo de hexagramas (Tuan e Xiang seguem o cânone superior 1-30 e inferior 31-64)', () => {
  assert.deepEqual(by.tuan1.range, [1, 30]); assert.deepEqual(by.tuan2.range, [31, 64]);
  assert.deepEqual(by.xiang1.range, [1, 30]); assert.deepEqual(by.xiang2.range, [31, 64]);
  assert.deepEqual(by.xugua.range, [1, 64]); assert.deepEqual(by.zagua.range, [1, 64]);
  assert.deepEqual(by.wenyan.range, [1, 2]);
  for (const id of ['xici1', 'xici2', 'shuogua']) assert.equal(by[id].range, null, id);
});

test('renderWingSheet: campos, selos de natureza e aviso de autoria', () => {
  for (const w of data.wings) {
    const h = renderWingSheet(w);
    for (const k of ['title', 'hanzi', 'pinyin', 'pt', 'theme', 'context', 'content', 'hexagramRelation', 'philosophical', 'example', 'authorship']) assert.ok(h.includes(esc(w[k])), `${w.id}.${k}`);
    for (const c of w.concepts) assert.ok(h.includes(esc(c)), w.id + ' conceito');
  }
  const h = renderWingSheet(by.tuan1);
  assert.match(h, /doutrina da tradição/); assert.match(h, /interpretação/); assert.match(h, /fato/);
  assert.match(h, /autoria/i);
  assert.match(renderWingSheet(null), /indispon/i);
  assert.match(renderWingSheet({ ...by.tuan1, theme: '<b>x</b> tema com marca' }), /&lt;b&gt;/);
});

test('bloco wingsheet é despachado e validado por wingIds', () => {
  const html = renderBlocks([{ type: 'wingsheet', wing: 'wenyan' }], () => false, { wings: by });
  assert.ok(html.includes(esc(by.wenyan.pt)));
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const mk = w => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, { type: 'wingsheet', wing: w },
    { type: 'exercise', id: 'a', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }, { type: 'exercise', id: 'b', ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' }] } } });
  assert.deepEqual(validateLessons(ch, mk('xugua'), { wingIds: new Set(IDS) }), []);
  assert.ok(validateLessons(ch, mk('nada'), { wingIds: new Set(IDS) }).some(m => /wingsheet/.test(m)));
});
