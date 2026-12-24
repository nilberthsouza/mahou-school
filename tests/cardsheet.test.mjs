import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderCardSheet, filterCards, roman } from '../js/ui/cardsheet.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const cards = Object.fromEntries(j('content/data/tarot-cards.json').cards.map(c => [c.id, c]));
const sheets = Object.fromEntries(j('content/data/tarot-major-arcana.json').sheets.map(s => [s.id, s]));
const ctx = { cards, sheets };

test('roman: 0 vira "0" e 1–21 em algarismos romanos', () => {
  assert.equal(roman(0), '0'); assert.equal(roman(4), 'IV'); assert.equal(roman(9), 'IX');
  assert.equal(roman(14), 'XIV'); assert.equal(roman(19), 'XIX'); assert.equal(roman(21), 'XXI');
});

test('as 22 fichas renderizam todos os campos', () => {
  for (const id of Object.keys(sheets)) {
    const s = sheets[id]; const c = cards[id];
    const html = renderCardSheet(s, c, ctx);
    assert.ok(html.includes(c.name), id + ' nome');
    assert.ok(html.includes('>' + roman(c.number) + '<') || html.includes(roman(c.number)), id + ' número');
    for (const e of s.elements) assert.ok(html.includes(e.replace(/&/g, '&amp;')), `${id} elemento ${e}`);
    for (const k of ['symbolism', 'traditional', 'psychological', 'spiritual', 'upright', 'reversed', 'love', 'work', 'money', 'growth']) {
      assert.ok(html.includes(s[k].replace(/"/g, '&quot;').replace(/'/g, '&#39;')), `${id}.${k}`);
    }
    for (const ex of s.examples) assert.ok(html.includes(ex.slice(0, 30)), id + ' exemplo');
    for (const comb of s.combinations) assert.ok(html.includes(cards[comb.with].name), id + ' combinação nomeada');
    for (const k of ['marseille', 'rws', 'thoth']) assert.ok(html.includes(`data-school="${k}"`), `${id} escola ${k}`);
  }
});

test('abas de escola: três botões, só RWS ativo; painéis das outras ocultos', () => {
  const html = renderCardSheet(sheets['maj-00'], cards['maj-00'], ctx);
  assert.equal((html.match(/<button[^>]*data-school-tab=/g) || []).length, 3);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.match(html, /data-school-tab="rws"[^>]*aria-pressed="true"/);
  assert.equal((html.match(/data-school="[a-z]+"[^>]*hidden/g) || []).length, 2);
});

test('escapa HTML vindo do conteúdo', () => {
  const evil = { ...sheets['maj-00'], visual: '<script>alert(1)</script> ' + sheets['maj-00'].visual, elements: ['<img src=x onerror=1>', 'a', 'b', 'c'] };
  const html = renderCardSheet(evil, cards['maj-00'], ctx);
  assert.ok(!html.includes('<script>') && !html.includes('<img'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('ficha ausente mostra aviso de indisponível em vez de quebrar', () => {
  const html = renderCardSheet(undefined, cards['maj-00'], ctx);
  assert.match(html, /indispon[ií]vel/i);
  assert.doesNotThrow(() => renderCardSheet(undefined, undefined, ctx));
});

test('nota epistêmica e aviso de não-previsão aparecem na ficha', () => {
  const html = renderCardSheet(sheets['maj-13'], cards['maj-13'], ctx);
  assert.match(html, /não (é|são) previs/i);
  assert.match(html, /Interpretação/);
  assert.match(html, /Doutrina|Golden Dawn/);
});

test('filterCards: busca por nome sem acento/caixa e por número', () => {
  const list = Object.keys(sheets).map(id => cards[id]);
  assert.deepEqual(filterCards(list, 'sacerdotisa').map(c => c.id), ['maj-02']);
  assert.deepEqual(filterCards(list, 'JUSTICA').map(c => c.id), ['maj-08']);
  assert.deepEqual(filterCards(list, '13').map(c => c.id), ['maj-13']);
  assert.deepEqual(filterCards(list, 'xiii').map(c => c.id), ['maj-13']);
  assert.equal(filterCards(list, '').length, 22);
  assert.equal(filterCards(list, 'zzz').length, 0);
});

test('bloco cardsheet em renderBlocks usa o contexto; sem contexto não quebra', () => {
  const blocks = [{ type: 'cardsheet', card: 'maj-01' }];
  assert.ok(renderBlocks(blocks, () => false, ctx).includes(cards['maj-01'].name));
  assert.doesNotThrow(() => renderBlocks(blocks, () => false));
  assert.match(renderBlocks(blocks, () => false), /indispon[ií]vel/i);
});

test('validateLessons rejeita cardsheet com carta sem ficha', () => {
  const ch = { lessons: [{ id: 'l1' }] };
  const file = { lessons: { l1: { blocks: [{ type: 'p', text: 'x' }, { type: 'cardsheet', card: 'maj-99' }] } } };
  const ids = new Set(Object.keys(sheets));
  assert.ok(validateLessons(ch, file, { sheetIds: ids }).some(e => /maj-99/.test(e)));
  file.lessons.l1.blocks[1].card = 'maj-05';
  assert.deepEqual(validateLessons(ch, file, { sheetIds: ids }), []);
});
