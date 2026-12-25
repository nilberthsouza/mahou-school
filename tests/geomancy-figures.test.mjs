import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as T from '../js/core/geomancy-tools.js';
import { renderFigureSheet, figureDotsHtml } from '../js/ui/figuresheet.js';

const data = JSON.parse(readFileSync(new URL('../content/data/geomancy-figures.json', import.meta.url), 'utf8'));
const sheets = data.figures;
const ELEMENT_LINE = { Fogo: 0, Ar: 1, Água: 2, Terra: 3 };
const SIGN_ELEMENT = { Áries: 'Fogo', Leão: 'Fogo', Sagitário: 'Fogo', Touro: 'Terra', Virgem: 'Terra', Capricórnio: 'Terra', Gêmeos: 'Ar', Libra: 'Ar', Aquário: 'Ar', Câncer: 'Água', Escorpião: 'Água', Peixes: 'Água' };

test('dados: 16 fichas, uma por figura do motor, na ordem da especificação, com fonte e aviso de tradição', () => {
  assert.deepEqual(sheets.map(s => s.id), G.FIGURES.map(f => f.id));
  assert.match(data.tradition, /tradi[çc][ãa]o/i); assert.match(data.warning, /diverg/i);
  for (const s of sheets) {
    const f = G.figure(s.id);
    assert.equal(s.la, f.la); assert.equal(s.pt, f.pt);
    for (const k of ['planet', 'sign', 'element', 'quality', 'movement', 'tendency', 'summary', 'context']) assert.ok(s[k] && String(s[k]).length >= 2, s.id + k);
    assert.equal(s.keywords.length, 5, s.id);
    assert.ok(['estável', 'móvel'].includes(s.quality)); assert.ok(['entrando', 'saindo', 'ambos'].includes(s.movement));
    assert.ok(['favorável', 'neutra', 'desfavorável'].includes(s.tendency), s.id);
    assert.ok(SIGN_ELEMENT[s.sign], s.sign);
  }
});

test('dados: o elemento da figura é a linha ativa (um ponto) correspondente; Populus, sem linha ativa, é Água', () => {
  for (const s of sheets) {
    const f = G.figure(s.id);
    if (s.id === 'populus') { assert.equal(s.element, 'Água'); continue; }
    assert.equal(f.bits[ELEMENT_LINE[s.element]], '1', `${s.id}: linha de ${s.element} deve ser ímpar`);
  }
  // quatro figuras para cada elemento
  for (const el of ['Fogo', 'Ar', 'Água', 'Terra']) assert.equal(sheets.filter(s => s.element === el).length, 4, el);
  assert.equal(sheets.filter(s => s.quality === 'estável').length, 8);
});

test('dados: Fortuna Major/Minor (Sol, Leão), Via/Populus (Lua, Câncer) e Nodos sem planeta próprio', () => {
  const by = Object.fromEntries(sheets.map(s => [s.id, s]));
  assert.equal(by['fortuna-major'].planet, 'Sol'); assert.equal(by['fortuna-minor'].sign, 'Leão');
  assert.equal(by.via.sign, 'Câncer'); assert.equal(by.populus.planet, 'Lua');
  assert.match(by['caput-draconis'].planet, /Nodo/i); assert.match(by['cauda-draconis'].planet, /Nodo/i);
  assert.equal(by['caput-draconis'].sign, 'Sagitário'); assert.equal(by['cauda-draconis'].sign, 'Virgem');
  assert.match(by['caput-draconis'].signNote, /Gerard of Cremona/);
});

test('ferramentas: elemento do signo, tendência e filtros por nome, planeta, elemento e qualidade', () => {
  assert.equal(T.signElement('Leão'), 'Fogo'); assert.equal(T.signElement('Peixes'), 'Água');
  assert.throws(() => T.signElement('Ofiúco'));
  assert.equal(T.filterFigures(sheets, {}).length, 16);
  assert.deepEqual(T.filterFigures(sheets, { query: 'rapaz' }).map(s => s.id), ['puer']);
  assert.deepEqual(T.filterFigures(sheets, { query: 'CAMINHO' }).map(s => s.id), ['via']);
  assert.deepEqual(T.filterFigures(sheets, { planet: 'Sol' }).map(s => s.id), ['fortuna-major', 'fortuna-minor']);
  assert.equal(T.filterFigures(sheets, { element: 'Terra' }).length, 4);
  assert.equal(T.filterFigures(sheets, { element: 'Terra', quality: 'móvel' }).length, 0);
  assert.equal(T.filterFigures(sheets, { quality: 'móvel' }).length, 8);
  assert.deepEqual(T.filterFigures(sheets, { query: 'xyz' }), []);
});

test('ferramentas: identificar figura por código, por linhas e por palavra-chave', () => {
  assert.equal(T.identifyByCode('1101').id, 'puer'); assert.equal(T.identifyByCode('0000').id, 'populus');
  assert.equal(T.identifyByCode('11'), null); assert.equal(T.identifyByCode('abcd'), null);
  assert.equal(T.identifyByKeyword(sheets, 'Alegria').id, 'laetitia');
  assert.equal(T.identifyByKeyword(sheets, 'xyzzy'), null);
});

test('ficha: HTML mostra pontos, código, correspondências, aviso de tradição e figuras relacionadas; escapa texto', () => {
  const s = sheets.find(x => x.id === 'laetitia');
  const html = renderFigureSheet(s, { figures: Object.fromEntries(sheets.map(x => [x.id, x])) });
  for (const t of ['Laetitia', 'Alegria', '1000', 'Júpiter', 'Peixes', 'Fogo', 'Tristitia', 'Caput Draconis', 'tradição']) assert.ok(html.includes(t), t);
  assert.match(html, /class="figdots"/);
  assert.equal((figureDotsHtml(G.figure('via')).match(/class="pt"/g) || []).length, 4);
  assert.equal((figureDotsHtml(G.figure('populus')).match(/class="pt"/g) || []).length, 8);
  assert.match(renderFigureSheet(undefined), /indispon/i);
  assert.ok(!renderFigureSheet({ ...s, summary: '<script>x</script>' }, {}).includes('<script>'));
});
