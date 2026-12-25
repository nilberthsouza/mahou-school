import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRIGRAMS, trigramOf, complement } from '../js/core/iching.js';
import { renderTrigramSheet, filterTrigrams } from '../js/ui/trigramsheet.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const data = j('content/data/iching-trigrams.json');
const by = Object.fromEntries(data.trigrams.map(t => [t.id, t]));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

test('dados: oito trigramas, linhas e símbolos conferem com o motor', () => {
  assert.equal(data.trigrams.length, 8);
  assert.deepEqual(Object.keys(by).sort(), Object.keys(TRIGRAMS).sort());
  for (const t of data.trigrams) {
    assert.deepEqual(t.lines, TRIGRAMS[t.id].lines, t.id);
    assert.equal(t.symbol, TRIGRAMS[t.id].symbol, t.id);
    assert.equal(trigramOf(t.lines), t.id);
  }
  assert.deepEqual(data.trigrams.map(t => t.order).sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('dados: campos obrigatórios preenchidos', () => {
  const need = ['id', 'order', 'hanzi', 'pinyin', 'pronunciation', 'pt', 'symbol', 'image', 'quality', 'family', 'animal', 'body', 'direction', 'earlyDirection', 'season', 'element', 'description', 'symbolism', 'daxiang', 'psychological', 'practice'];
  for (const t of data.trigrams) {
    for (const k of need) assert.ok(t[k] !== undefined && t[k] !== '', `${t.id}.${k}`);
    assert.ok(Array.isArray(t.keywords) && t.keywords.length >= 4, t.id + ' palavras-chave');
    assert.ok(t.quality.pinyin && t.quality.pt, t.id + ' qualidade');
  }
});

test('família segue a regra do Shuogua: linha solitária define filho/filha e a ordem de nascimento', () => {
  const order = ['mais velh', 'do meio', 'mais nov'];
  for (const t of data.trigrams) {
    const ones = t.lines.filter(x => x === 1).length;
    if (ones === 3 || ones === 0) { assert.match(t.family, ones === 3 ? /^Pai/ : /^Mãe/, t.id); continue; }
    const odd = ones === 1 ? 1 : 0; // filho: um yang; filha: um yin
    const pos = t.lines.indexOf(odd);
    assert.match(t.family, ones === 1 ? /^Filho/ : /^Filha/, t.id);
    assert.ok(t.family.includes(order[pos]) || (pos === 1 && /meio/.test(t.family)), `${t.id}: ${t.family}`);
  }
});

test('pares complementares: cada trigrama tem o par com todas as linhas trocadas', () => {
  for (const t of data.trigrams) {
    const c = trigramOf(complement(t.lines));
    assert.equal(t.complement, c, t.id);
    assert.equal(by[c].complement, t.id);
  }
});

test('atribuições do Shuogua (animais e partes do corpo) são únicas por trigrama', () => {
  assert.equal(new Set(data.trigrams.map(t => t.animal)).size, 8);
  assert.equal(new Set(data.trigrams.map(t => t.body)).size, 8);
  assert.equal(new Set(data.trigrams.map(t => t.direction)).size, 8);
  assert.equal(new Set(data.trigrams.map(t => t.earlyDirection)).size, 8);
  assert.ok(data.note && /Shuogua/.test(data.note));
});

test('renderTrigramSheet: todos os campos, seis linhas desenhadas por trigrama de três e rótulos de natureza', () => {
  for (const t of data.trigrams) {
    const html = renderTrigramSheet(t, { trigrams: by });
    for (const k of ['pt', 'hanzi', 'pinyin', 'pronunciation', 'symbol', 'image', 'family', 'animal', 'body', 'direction', 'earlyDirection', 'season', 'element', 'description', 'symbolism', 'daxiang', 'psychological', 'practice']) {
      assert.ok(html.includes(esc(t[k])), `${t.id}.${k}`);
    }
    assert.equal((html.match(/class="ln yang"/g) || []).length, t.lines.filter(x => x === 1).length, t.id + ' yang');
    assert.equal((html.match(/class="ln yin"/g) || []).length, t.lines.filter(x => x === 0).length, t.id + ' yin');
    for (const w of t.keywords) assert.ok(html.includes(esc(w)), t.id + ' ' + w);
    assert.ok(html.includes(`href="#/trigram/${t.complement}"`), t.id + ' link para o par');
    assert.match(html, /doutrina da tradição/); assert.match(html, /interpretação/);
  }
  assert.match(renderTrigramSheet(null, {}), /indispon/i);
});

test('filterTrigrams: busca por nome, hanzi, pinyin e número', () => {
  const list = data.trigrams;
  assert.deepEqual(filterTrigrams(list, 'trovao').map(t => t.id), ['zhen']);
  assert.deepEqual(filterTrigrams(list, 'KUN').map(t => t.id), ['kun']);
  assert.deepEqual(filterTrigrams(list, '乾').map(t => t.id), ['qian']);
  assert.equal(filterTrigrams(list, '').length, 8);
  assert.equal(filterTrigrams(list, 'zzz').length, 0);
});

test('bloco trigramsheet nas aulas: renderiza a ficha e o validador exige trigrama existente', () => {
  const html = renderBlocks([{ type: 'trigramsheet', trigram: 'li' }], () => false, { trigrams: by });
  assert.ok(html.includes('data-trigram="li"'));
  const ch = { lessons: [{ id: 'l1' }] };
  const file = { lessons: { l1: { blocks: [{ type: 'trigramsheet', trigram: 'xx' }] } } };
  const ids = new Set(Object.keys(by));
  assert.ok(validateLessons(ch, file, { trigramIds: ids }).some(e => /xx/.test(e)));
  file.lessons.l1.blocks[0].trigram = 'li';
  assert.deepEqual(validateLessons(ch, file, { trigramIds: ids }), []);
});
