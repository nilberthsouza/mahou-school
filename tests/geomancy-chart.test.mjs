import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as T from '../js/core/geomancy-tools.js';
import { makeRng } from '../js/core/rng.js';
import { renderChart, renderSignificators } from '../js/ui/chartview.js';

const root = new URL('../', import.meta.url);
const figs = JSON.parse(readFileSync(new URL('content/data/geomancy-figures.json', root), 'utf8')).figures;
const houses = JSON.parse(readFileSync(new URL('content/data/geomancy-houses.json', root), 'utf8')).houses;
const sheets = Object.fromEntries(figs.map(f => [f.id, f]));
const ex = ['puer', 'via', 'albus', 'carcer'];
const shield = G.shieldFromIds(ex);
const chart = G.houseChart(shield);

test('mapa: casas I–IV recebem as Mães, V–VIII as Filhas e IX–XII as Sobrinhas, na ordem', () => {
  assert.deepEqual(G.HOUSE_POSITIONS, ['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4']);
  assert.equal(chart.houses.length, 12);
  chart.houses.forEach((h, i) => { assert.equal(h.n, i + 1); assert.equal(h.pos, G.HOUSE_POSITIONS[i]); assert.equal(h.figure.id, shield.byId[h.pos].id); });
  assert.deepEqual(chart.houses.slice(0, 4).map(h => h.figure.id), ex);
  for (const k of ['rw', 'lw', 'judge', 'reconciler']) assert.equal(chart[k].id, shield.byId[k].id);
  assert.throws(() => G.houseChart(null));
});

test('o mapa é determinado pelas Mães: mesmas Mães, mesmo mapa; Juiz sempre par (500 sorteios)', () => {
  const again = G.houseChart(G.shieldFromIds(ex));
  assert.deepEqual(again.houses.map(h => h.figure.id), chart.houses.map(h => h.figure.id));
  const rng = makeRng(99);
  for (let i = 0; i < 500; i++) { const c = G.houseChart(G.castShield(rng)); assert.equal(c.houses.length, 12); assert.equal(c.judge.totalDots % 2, 0); }
});

test('angularidade: angulares 1,4,7,10; sucedentes 2,5,8,11; cadentes 3,6,9,12', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(G.houseAngularity), ['angular', 'sucedente', 'cadente', 'angular', 'sucedente', 'cadente', 'angular', 'sucedente', 'cadente', 'angular', 'sucedente', 'cadente']);
  assert.throws(() => G.houseAngularity(13));
});

test('figuras repetidas: lista figuras que aparecem em mais de uma casa, com as casas', () => {
  const c = G.houseChart(G.shieldFromIds(['via', 'via', 'populus', 'populus']));
  const rep = G.repeatedFigures(c);
  const via = rep.find(r => r.figure === 'via'); assert.ok(via.houses.includes(1) && via.houses.includes(2));
  for (const r of rep) { assert.ok(r.houses.length >= 2); for (const n of r.houses) assert.equal(c.houses[n - 1].figure.id, r.figure); }
  assert.equal(G.repeatedFigures(chart).every(r => r.houses.length >= 2), true);
  const total = new Set(G.repeatedFigures(chart).flatMap(r => r.houses)); // consistente com contagem direta
  const direct = chart.houses.filter(h => chart.houses.filter(k => k.figure.id === h.figure.id).length > 1).map(h => h.n);
  assert.deepEqual([...total].sort((a, b) => a - b), direct);
});

test('relação entre figuras: igual, invertida (linhas trocadas), reversa (de cabeça para baixo), nenhuma', () => {
  const f = G.figure;
  assert.equal(G.figureRelation(f('puer'), f('puer')).kind, 'igual');
  assert.equal(G.figureRelation(f('laetitia'), f('caput-draconis')).kind, 'invertida');
  assert.equal(G.figureRelation(f('laetitia'), f('tristitia')).kind, 'reversa');
  assert.equal(G.figureRelation(f('via'), f('populus')).kind, 'invertida');
  assert.equal(G.figureRelation(f('puer'), f('carcer')).kind, 'nenhuma');
  for (const a of G.FIGURES) for (const b of G.FIGURES) { const k = G.figureRelation(a, b).kind; assert.ok(['igual', 'invertida', 'reversa', 'nenhuma'].includes(k)); assert.equal(G.figureRelation(a, b).kind, G.figureRelation(b, a).kind); }
});

test('significadores: consulente (Casa I) e assunto; combinação, relação entre casas e entre figuras', () => {
  const s = G.significators(chart, 1, 10);
  assert.equal(s.consultant.figure.id, 'puer'); assert.equal(s.subject.n, 10); assert.equal(s.subject.figure.id, chart.houses[9].figure.id);
  assert.equal(s.combined.id, G.combine(chart.houses[0].figure, chart.houses[9].figure).id);
  assert.equal(s.houseRelation.kind, T.houseRelation(1, 10).kind); assert.equal(s.same, false);
  assert.equal(G.significators(chart, 1, 1).same, true);
  assert.equal(G.significators(chart, 1, 7).houseRelation.kind, 'oposição');
  assert.throws(() => G.significators(chart, 0, 3)); assert.throws(() => G.significators(chart, 1, 13));
});

test('tendências e concordância: usa a tendência das fichas; contagem soma 12', () => {
  const t = T.chartTendencies(chart, sheets);
  assert.equal(t['favorável'] + t['neutra'] + t['desfavorável'], 12);
  const direct = { 'favorável': 0, neutra: 0, 'desfavorável': 0 }; for (const h of chart.houses) direct[sheets[h.figure.id].tendency]++;
  assert.deepEqual(t, direct);
  assert.throws(() => T.chartTendencies(chart, {}));
  const fav = figs.find(f => f.tendency === 'favorável'), un = figs.find(f => f.tendency === 'desfavorável'), ne = figs.find(f => f.tendency === 'neutra');
  assert.equal(T.significatorAgreement(fav, fav).kind, 'concordam'); assert.equal(T.significatorAgreement(fav, un).kind, 'contradizem');
  assert.equal(T.significatorAgreement(un, un).kind, 'concordam'); assert.equal(T.significatorAgreement(fav, ne).kind, 'um é neutro');
  assert.match(T.significatorAgreement(fav, un).text, /contrad/i);
});

test('visão: 12 casas com número, nome e figura; seleciona uma; significadores escapam texto', () => {
  const html = renderChart(chart, houses, { selected: 7 });
  assert.equal((html.match(/class="hcell/g) || []).length, 12);
  for (const t of ['Casa I', 'Casa XII', 'angular', 'sucedente', 'cadente', 'Puer', 'Juiz', 'Testemunha Direita']) assert.ok(html.includes(t), t);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1); assert.ok(html.includes('data-house="7"'));
  assert.equal(renderChart(null, houses), '');
  const sg = renderSignificators(G.significators(chart, 1, 7), T.significatorAgreement(sheets.puer, sheets[chart.houses[6].figure.id]), houses);
  assert.match(sg, /Casa I/); assert.match(sg, /Casa VII/); assert.match(sg, /oposição/);
  assert.equal(renderSignificators(null), '');
});
