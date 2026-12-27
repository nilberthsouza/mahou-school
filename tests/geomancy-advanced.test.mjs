import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as A from '../js/core/geomancy-advanced.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const figs = j('content/data/geomancy-figures.json').figures;
const adv = j('content/data/geomancy-advanced.json');
const sheets = Object.fromEntries(figs.map(f => [f.id, f]));
const chartOf = ids => G.houseChart(G.shieldFromIds(ids));

test('catálogo: cinco perfeições e quatro etapas da Via Puncti', () => {
  assert.deepEqual(A.PERFECTIONS.map(p => p.id), ['ocupação', 'conjunção', 'mutação', 'translação', 'ocupação-de-casas']);
  for (const p of A.PERFECTIONS) assert.ok(p.title && p.definition.length > 30, p.id);
});

test('perfeições: ocupação quando a mesma figura está nas duas casas', () => {
  const c = chartOf(['via', 'via', 'puer', 'albus']);
  const r = A.perfections(c, 1, 2);
  assert.equal(r.find(x => x.id === 'ocupação').holds, true);
  assert.equal(A.perfections(chartOf(['puer', 'via', 'albus', 'carcer']), 1, 2).find(x => x.id === 'ocupação').holds, false);
});

test('perfeições: mutação exige figuras invertidas ou reversas entre si', () => {
  const c = chartOf(['laetitia', 'tristitia', 'puer', 'via']);
  assert.equal(G.figureRelation(c.houses[0].figure, c.houses[1].figure).kind, 'reversa');
  assert.equal(A.perfections(c, 1, 2).find(x => x.id === 'mutação').holds, true);
});

test('perfeições: translação e conjunção conferem com o mapa, para todas as casas de assunto', () => {
  for (const ids of [['puer', 'via', 'albus', 'carcer'], ['acquisitio', 'laetitia', 'rubeus', 'populus']]) {
    const c = chartOf(ids);
    for (let s = 2; s <= 12; s++) {
      const r = A.perfections(c, 1, s); assert.equal(r.length, 5);
      const comb = G.combine(c.houses[0].figure, c.houses[s - 1].figure).id;
      const third = c.houses.some(h => h.n !== 1 && h.n !== s && h.figure.id === comb);
      assert.equal(r.find(x => x.id === 'translação').holds, third, `${ids} ${s}`);
      const adj = n => [((n + 10) % 12) + 1, (n % 12) + 1];
      const conj = adj(s).some(n => c.houses[n - 1].figure.id === c.houses[0].figure.id) || adj(1).some(n => c.houses[n - 1].figure.id === c.houses[s - 1].figure.id);
      assert.equal(r.find(x => x.id === 'conjunção').holds, conj, `conj ${ids} ${s}`);
      const jd = c.judge.id === c.houses[0].figure.id || c.judge.id === c.houses[s - 1].figure.id;
      assert.equal(r.find(x => x.id === 'ocupação-de-casas').holds, jd);
    }
  }
  assert.throws(() => A.perfections(chartOf(['puer', 'via', 'albus', 'carcer']), 1, 13));
});

test('Via Puncti: cadeia de combinações do consulente ao Reconciliador', () => {
  const c = chartOf(['puer', 'via', 'albus', 'carcer']);
  const v = A.viaPuncti(c, 1, 10);
  assert.equal(v.steps.length, 4);
  assert.equal(v.steps[0].figure, c.houses[0].figure.id);
  let cur = c.houses[0].figure;
  cur = G.combine(cur, c.houses[9].figure); assert.equal(v.steps[1].figure, cur.id);
  cur = G.combine(cur, c.judge); assert.equal(v.steps[2].figure, cur.id);
  cur = G.combine(cur, c.reconciler); assert.equal(v.steps[3].figure, cur.id);
  assert.equal(v.final, cur.id);
});

test('Testemunhas e Juiz: casos extremos e invariante do Juiz', () => {
  const mult = G.FIGURES;
  for (const a of mult) for (const b of mult) {
    const j = G.combine(a, b);
    const k = A.witnessCase(a, b);
    assert.equal(k.judge, j.id);
    if (a.id === b.id) { assert.equal(k.kind, 'iguais'); assert.equal(k.judge, 'populus'); }
    else if (G.figureRelation(a, b).kind === 'invertida') { assert.equal(k.kind, 'invertidas'); assert.equal(k.judge, 'via'); }
    assert.equal(k.even, j.totalDots % 2 === 0);
  }
  // Em qualquer escudo montado pelas regras, o Juiz é uma figura par (4 ou 6 ou 8 pontos).
  for (const a of mult) for (const b of mult) {
    const ch = chartOf([a.id, b.id, 'via', 'puer']);
    assert.equal(ch.judge.totalDots % 2, 0, a.id + b.id);
    assert.equal(A.witnessCase(ch.rw, ch.lw).judge, ch.judge.id);
  }
});

test('dignidades: planeta no signo da ficha', () => {
  const d = id => A.figureDignity(sheets[id], adv).kind;
  assert.equal(d('puer'), 'domicílio');            // Marte em Áries
  assert.equal(d('fortuna-major'), 'domicílio');   // Sol em Leão
  assert.equal(d('via'), 'domicílio');             // Lua em Câncer
  assert.equal(d('acquisitio'), 'domicílio');      // Júpiter em Sagitário
  assert.equal(d('amissio'), 'domicílio');         // Vênus em Touro
  assert.equal(d('conjunctio'), 'domicílio');      // Mercúrio em Virgem (também exaltação)
  assert.equal(d('caput-draconis'), 'sem dignidade clássica');
  assert.equal(A.dignityOf('Marte', 'Câncer', adv).kind, 'queda');
  assert.equal(A.dignityOf('Marte', 'Libra', adv).kind, 'detrimento');
  assert.equal(A.dignityOf('Júpiter', 'Câncer', adv).kind, 'exaltação');
  assert.equal(A.dignityOf('Saturno', 'Leão', adv).kind, 'detrimento');
  assert.equal(A.dignityOf('Sol', 'Peixes', adv).kind, 'peregrino');
  assert.throws(() => A.dignityOf('Plutão', 'Áries', adv));
});

test('tempos e direções: dia do planeta, direção do elemento, estação do signo', () => {
  assert.equal(A.planetDay('Marte', adv), 'terça-feira');
  assert.equal(A.planetDay('Nodo Norte', adv), null);
  assert.equal(A.elementDirection('Fogo', adv), 'Sul');
  assert.equal(A.seasonOfSign('Escorpião', adv), 'outono');
  assert.throws(() => A.elementDirection('Éter', adv));
  const prof = A.advancedProfile(sheets.puer, adv);
  assert.equal(prof.dignity.kind, 'domicílio'); assert.equal(prof.day, 'terça-feira'); assert.equal(prof.direction, 'Leste'); assert.equal(prof.season, 'primavera');
});

test('dados avançados: 7 planetas com as quatro dignidades e as 16 fichas resolvem perfil', () => {
  assert.equal(Object.keys(adv.dignities).length, 7);
  for (const p of Object.values(adv.dignities)) for (const k of ['domicile', 'exaltation', 'detriment', 'fall']) assert.ok(p[k].length >= 1);
  for (const f of figs) { const p = A.advancedProfile(f, adv); assert.ok(p.dignity.kind && p.direction && p.season, f.id); }
});
