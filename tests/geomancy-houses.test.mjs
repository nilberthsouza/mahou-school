import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as T from '../js/core/geomancy-tools.js';
import { renderHouseCards, renderHouseReading } from '../js/ui/housesheet.js';

const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/data/geomancy-houses.json', root), 'utf8'));
const figs = JSON.parse(readFileSync(new URL('content/data/geomancy-figures.json', root), 'utf8')).figures;
const houses = data.houses;

test('dados: 12 casas em ordem, numeração romana, nomes da especificação, signos naturais na ordem do zodíaco', () => {
  assert.equal(houses.length, 12); assert.match(data.tradition, /doutrina/i); assert.match(data.tradition, /diverg/i);
  assert.deepEqual(houses.map(h => h.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(houses.map(h => h.roman), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']);
  assert.deepEqual(houses.map(h => h.name), ['O Consulente', 'Recursos', 'Comunicação', 'Lar', 'Prazer', 'Trabalho cotidiano e saúde', 'Relacionamentos', 'Transformação e patrimônio compartilhado', 'Conhecimento superior', 'Carreira', 'Amigos e projetos', 'Questões ocultas']);
  assert.deepEqual(houses.map(h => h.sign), ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes']);
  for (const h of houses) { assert.ok(h.themes.length >= 3 && h.themes.every(t => t.length > 2), h.n); assert.ok(h.summary.length > 15); assert.equal(h.questions.length, 2); T.signElement(h.sign); }
  assert.ok(houses[1].themes.includes('Dinheiro')); assert.ok(houses[6].themes.includes('Contratos')); assert.ok(houses[11].themes.includes('Inimigos secretos'));
});

test('relações entre casas: oposta, trígonos, aspectos por distância; recusa números inválidos', () => {
  assert.equal(T.houseOpposite(1), 7); assert.equal(T.houseOpposite(7), 1); assert.equal(T.houseOpposite(10), 4); assert.equal(T.houseOpposite(12), 6);
  for (let n = 1; n <= 12; n++) assert.equal(T.houseOpposite(T.houseOpposite(n)), n);
  assert.deepEqual(T.houseTrines(1), [5, 9]); assert.deepEqual(T.houseTrines(5), [9, 1]); assert.deepEqual(T.houseTrines(12), [4, 8]);
  assert.equal(T.houseRelation(1, 7).kind, 'oposição'); assert.equal(T.houseRelation(1, 5).kind, 'trígono'); assert.equal(T.houseRelation(1, 4).kind, 'quadratura');
  assert.equal(T.houseRelation(1, 3).kind, 'sextil'); assert.equal(T.houseRelation(1, 2).kind, 'contígua'); assert.equal(T.houseRelation(2, 2).kind, 'a mesma casa');
  assert.equal(T.houseRelation(1, 6).kind, 'sem aspecto principal');
  assert.equal(T.houseRelation(9, 1).kind, 'trígono'); assert.equal(T.houseRelation(11, 2).kind, 'quadratura'); assert.equal(T.houseRelation(12, 1).kind, 'contígua');
  assert.throws(() => T.houseOpposite(0)); assert.throws(() => T.houseOpposite(13)); assert.throws(() => T.houseRelation(1, 1.5));
  for (const h of houses) assert.equal(T.houseRelation(h.n, T.houseOpposite(h.n)).kind, 'oposição');
});

test('busca de casa por assunto: acentos e caixa são ignorados; o dinheiro está na Casa II, a carreira na X', () => {
  const ids = q => T.findHousesBySubject(houses, q).map(h => h.n);
  assert.deepEqual(ids('dinheiro'), [2]); assert.deepEqual(ids('PROFISSÃO'), [10]); assert.deepEqual(ids('profissao'), [10]);
  assert.ok(ids('heranca').includes(8)); assert.ok(ids('casamento').includes(7)); assert.deepEqual(ids('filhos'), [5]);
  assert.deepEqual(ids('irmaos'), [3]); assert.ok(ids('saude').includes(6)); assert.deepEqual(ids('   '), []); assert.deepEqual(ids('zzzzz'), []);
  assert.ok(ids('casa').includes(4) || ids('residencia').includes(4));
});

test('leitura de figura em casa: síntese rotulada, usa a tendência e as palavras da figura e os assuntos da casa', () => {
  const via = figs.find(f => f.id === 'via'); const carcer = figs.find(f => f.id === 'carcer'); const acq = figs.find(f => f.id === 'acquisitio');
  const r = T.readFigureInHouse(acq, houses[1]);
  assert.equal(r.kind, 'síntese de estudo'); assert.equal(r.tone, acq.tendency); assert.equal(r.figure, 'acquisitio'); assert.equal(r.house, 2);
  assert.match(r.text, /Acquisitio/); assert.match(r.text, /Casa II/); assert.match(r.text, /Recursos/); assert.match(r.text, /dinheiro/i);
  for (const k of acq.keywords) assert.ok(r.text.includes(k), k);
  assert.match(r.text, /síntese/i); assert.match(r.caution, /autores|tradição/i);
  const r2 = T.readFigureInHouse(carcer, houses[1]); assert.equal(r2.tone, carcer.tendency); assert.notEqual(r.text, r2.text);
  assert.notEqual(T.readFigureInHouse(via, houses[1]).text, T.readFigureInHouse(via, houses[9]).text);
  assert.throws(() => T.readFigureInHouse(null, houses[0])); assert.throws(() => T.readFigureInHouse(via, null));
  for (const f of figs) for (const h of houses) { const x = T.readFigureInHouse(f, h); assert.ok(x.text.length > 60); assert.ok(['favorável', 'neutra', 'desfavorável'].includes(x.tone)); }
});

test('visão: 12 cartas com número, nome, assuntos e relações; leitura escapa texto', () => {
  const html = renderHouseCards(houses);
  assert.equal((html.match(/class="hcard"/g) || []).length, 12);
  for (const t of ['Casa I', 'Casa XII', 'O Consulente', 'Questões ocultas', 'Dinheiro', 'Adversários declarados', 'Casa oposta']) assert.ok(html.includes(t), t);
  assert.equal(renderHouseCards([]), '');
  const rd = renderHouseReading(T.readFigureInHouse(figs[0], houses[0]));
  assert.match(rd, /Via/); assert.match(rd, /síntese/i); assert.equal(renderHouseReading(null), '');
  const evil = renderHouseReading({ ...T.readFigureInHouse(figs[0], houses[0]), text: '<img src=x onerror=1>' });
  assert.ok(!evil.includes('<img'));
});
