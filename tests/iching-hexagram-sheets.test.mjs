import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hexagram, relations } from '../js/core/iching.js';
import { renderHexagramSheet, filterHexagrams } from '../js/ui/hexagramsheet.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const sheets = j('content/data/iching-hexagram-sheets.json');
const trig = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const S = Object.fromEntries(sheets.sheets.map(s => [s.n, s]));
const TEXT = ['theme', 'judgment', 'image', 'symbolism', 'philosophical', 'oracular', 'action', 'example', 'exercise'];
const IMG = { qian: ['ceu'], kun: ['terra'], zhen: ['trovao'], xun: ['vento', 'madeira'], kan: ['agua'], li: ['fogo', 'luz'], gen: ['montanha'], dui: ['lago'] };

test('fichas: 64 hexagramas, de 1 a 64, com nome e pinyin conferindo com o catálogo', () => {
  assert.equal(sheets.sheets.length, 64);
  assert.deepEqual(sheets.sheets.map(s => s.n), Array.from({ length: 64 }, (_, i) => i + 1));
  for (const h of cat) {
    const s = S[h.n];
    assert.equal(norm(s.pinyin).replace(/\s+/g, ''), norm(h.pinyin).replace(/\s+/g, ''), `pinyin ${h.n}`);
    assert.ok(s.hanzi && /^[\u4e00-\u9fff]+$/.test(s.hanzi), `hanzi ${h.n}`);
  }
  assert.ok(/Shuogua|paráfrase/i.test(sheets.note));
});

test('fichas: campos de texto preenchidos, sem repetição entre hexagramas', () => {
  for (const s of sheets.sheets) {
    for (const k of TEXT) assert.ok(typeof s[k] === 'string' && s[k].length >= (k === 'theme' ? 8 : 20), `${s.n}.${k}`);
  }
  for (const k of ['judgment', 'symbolism', 'philosophical', 'oracular', 'action', 'example', 'exercise']) {
    assert.equal(new Set(sheets.sheets.map(s => s[k])).size, 64, `${k} repetido`);
  }
});

test('fichas: a imagem de cada hexagrama cita as imagens dos trigramas superior e inferior', () => {
  for (const s of sheets.sheets) {
    const h = hexagram(s.n); const t = norm(s.image);
    assert.ok(IMG[h.upper].some(w => t.includes(w)), `${s.n} superior ${h.upper}`);
    assert.ok(IMG[h.lower].some(w => t.includes(w)), `${s.n} inferior ${h.lower}`);
  }
});

test('renderHexagramSheet: 17 elementos, linhas desenhadas, trigramas e relações com links', () => {
  const ctx = { catalog: Object.fromEntries(cat.map(h => [h.n, h])), sheets: S, trigrams: trig };
  for (const h of cat) {
    const s = S[h.n]; const g = hexagram(h.n); const r = relations(h.n);
    const html = renderHexagramSheet(s, h, ctx);
    for (const k of ['hanzi', 'pinyin', ...TEXT]) assert.ok(html.includes(esc(s[k])), `${h.n}.${k}`);
    assert.ok(html.includes(esc(h.pt)), h.n + ' nome');
    assert.equal((html.match(/class="ln yang"/g) || []).length, g.lines.filter(x => x).length, h.n + ' yang');
    assert.equal((html.match(/class="ln yin"/g) || []).length, g.lines.filter(x => !x).length, h.n + ' yin');
    assert.ok(html.includes(`href="#/trigram/${g.upper}"`) && html.includes(`href="#/trigram/${g.lower}"`), h.n + ' trigramas');
    for (const k of ['pair', 'reverse', 'complement', 'nuclear']) assert.ok(html.includes(`href="#/hexagram/${r[k]}"`) || r[k] === h.n, `${h.n} ${k}`);
    assert.match(html, /doutrina da tradição/); assert.match(html, /interpretação/); assert.match(html, /prática/);
  }
  assert.match(renderHexagramSheet(null, null, {}), /indispon/i);
});

test('filterHexagrams: busca por número, nome, pinyin e hanzi', () => {
  const list = cat.map(h => ({ ...h, hanzi: S[h.n].hanzi }));
  assert.deepEqual(filterHexagrams(list, '11').map(h => h.n), [11]);
  assert.ok(filterHexagrams(list, 'criativo').some(h => h.n === 1));
  assert.ok(filterHexagrams(list, 'ZHUN').some(h => h.n === 3));
  assert.deepEqual(filterHexagrams(list, '乾').map(h => h.n), [1]);
  assert.equal(filterHexagrams(list, '').length, 64);
  assert.equal(filterHexagrams(list, 'zzzz').length, 0);
});

test('bloco hexagramlist nas aulas e validação de hexagramas existentes', () => {
  const ctx = { catalog: Object.fromEntries(cat.map(h => [h.n, h])), sheets: S, trigrams: trig };
  const html = renderBlocks([{ type: 'hexagramlist', hexagrams: [1, 2, 3] }], () => false, ctx);
  assert.equal((html.match(/href="#\/hexagram\/\d+"/g) || []).length, 3);
  const ch = { lessons: [{ id: 'l1' }] };
  const file = { lessons: { l1: { blocks: [{ type: 'hexagramlist', hexagrams: [1, 99] }] } } };
  assert.ok(validateLessons(ch, file, { hexagramIds: new Set(cat.map(h => h.n)) }).some(e => /99/.test(e)));
  file.lessons.l1.blocks[0].hexagrams = [1, 2];
  assert.deepEqual(validateLessons(ch, file, { hexagramIds: new Set(cat.map(h => h.n)) }), []);
});
