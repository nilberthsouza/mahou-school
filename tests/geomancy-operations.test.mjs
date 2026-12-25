import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/core/geomancy.js';
import { renderCombine } from '../js/ui/xorview.js';

const full = ids => { const s = G.shieldFromIds(ids); return Object.fromEntries(G.SHIELD_POSITIONS.map(p => [p.id, s.byId[p.id].id])); };
const ex = ['puer', 'via', 'albus', 'carcer'];

test('tabelas de paridade e XOR: 4 linhas cada, coerentes entre si', () => {
  assert.deepEqual(G.XOR_TABLE, [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]);
  assert.deepEqual(G.PARITY_RULES, [['par', 'par', 'par'], ['par', 'ímpar', 'ímpar'], ['ímpar', 'par', 'ímpar'], ['ímpar', 'ímpar', 'par']]);
  for (const [a, b, r] of G.XOR_TABLE) assert.equal(G.xorBits(a, b), r);
  G.XOR_TABLE.forEach(([a, b, r], i) => assert.deepEqual(G.PARITY_RULES[i], [a ? 'ímpar' : 'par', b ? 'ímpar' : 'par', r ? 'ímpar' : 'par']));
});

test('combineSteps mostra linha a linha e o resultado coincide com combine', () => {
  const a = G.figure('puer'), b = G.figure('via');
  const r = G.combineSteps(a, b);
  assert.equal(r.steps.length, 4); assert.equal(r.result.id, G.combine(a, b).id); assert.equal(r.result.id, 'albus');
  assert.deepEqual(r.steps.map(s => s.line), ['Fogo', 'Ar', 'Água', 'Terra']);
  assert.deepEqual(r.steps.map(s => [s.a, s.b, s.r]), [[1, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 0]]);
  assert.deepEqual(r.steps.map(s => s.rule), ['ímpar + ímpar = par', 'ímpar + ímpar = par', 'par + ímpar = ímpar', 'ímpar + ímpar = par']);
  for (const x of G.FIGURES) for (const y of G.FIGURES) assert.equal(G.combineSteps(x, y).result.id, G.combine(x, y).id);
});

test('propriedades da combinação: comutativa, Populus neutro, figura consigo mesma dá Populus, associativa', () => {
  const P = G.figure('populus');
  for (const x of G.FIGURES) {
    assert.equal(G.combine(x, P).id, x.id); assert.equal(G.combine(x, x).id, 'populus');
    for (const y of G.FIGURES) { assert.equal(G.combine(x, y).id, G.combine(y, x).id); for (const z of G.FIGURES.slice(0, 4)) assert.equal(G.combine(G.combine(x, y), z).id, G.combine(x, G.combine(y, z)).id); }
  }
  assert.equal(G.combine(G.figure('via'), G.figure('puer')).id, G.invertFigure(G.figure('puer')).id); // Via inverte tudo
});

test('findShieldErrors: escudo correto não tem erros; erro isolado aponta só a posição errada', () => {
  assert.deepEqual(G.findShieldErrors(full(ex)), []);
  const bad = { ...full(ex), n2: 'populus' };
  const e = G.findShieldErrors(bad);
  assert.deepEqual(e.map(x => x.id), ['n2', 'rw']); // rw, que não acompanhou a n2 errada, também fica incoerente
  assert.ok(e.some(x => x.id === 'n2' && x.kind === 'wrong' && x.expected === G.combine(G.figure('albus'), G.figure('carcer')).id && x.found === 'populus'));
});

test('findShieldErrors: a regra é local; erro propagado não é contado de novo', () => {
  const s = full(ex); const wrongN1 = 'rubeus';
  // se n1 está errada e tudo o que vem depois foi recalculado a partir dela, só n1 é apontada
  const rw = G.combine(G.figure(wrongN1), G.figure(s.n2)).id;
  const judge = G.combine(G.figure(rw), G.figure(s.lw)).id; const reconciler = G.combine(G.figure(judge), G.figure(s.m1)).id;
  const e = G.findShieldErrors({ ...s, n1: wrongN1, rw, judge, reconciler });
  assert.deepEqual(e.map(x => x.id), ['n1']);
  // Juiz ímpar é sempre erro
  const odd = G.findShieldErrors({ ...s, judge: 'laetitia' });
  assert.ok(odd.some(x => x.id === 'judge')); 
});

test('findShieldErrors: posição vazia é "missing" e posições que dependem dela são ignoradas; ids inválidos lançam erro', () => {
  const s = full(ex); const p = { ...s }; delete p.n3; p.n4 = s.n4;
  const e = G.findShieldErrors(p);
  assert.deepEqual(e.map(x => [x.id, x.kind]), [['n3', 'missing']]);
  assert.throws(() => G.findShieldErrors({ ...s, n1: 'xyz' }));
  assert.throws(() => G.findShieldErrors({ m1: 'puer' }), /Mães/);
});

test('completeShield preenche o que for calculável e lista o que falta', () => {
  const r = G.completeShield({ m1: 'puer', m2: 'via', m3: 'albus', m4: 'carcer' });
  assert.deepEqual(r.missing, []); assert.equal(r.byId.judge, full(ex).judge);
  assert.deepEqual(r.filled.slice(0, 4), ['d1', 'd2', 'd3', 'd4']); assert.equal(r.filled.length, 12);
  const part = G.completeShield({ m1: 'puer', m2: 'via', n3: 'caput-draconis', n4: 'albus', n2: 'populus' });
  assert.ok(part.filled.includes('n1')); assert.ok(part.filled.includes('rw')); assert.ok(part.filled.includes('lw'));
  assert.ok(part.filled.includes('judge') && part.filled.includes('reconciler'));
  assert.ok(part.missing.includes('m3') && part.missing.includes('d1'));
  // o que foi dado e não é recalculado permanece como dado; nada é inventado
  assert.equal(part.byId.n2, 'populus');
  const none = G.completeShield({ m1: 'puer' }); assert.equal(none.filled.length, 0); assert.equal(none.missing.length, 15);
});

test('judgeFromWitnesses: Juiz a partir das Testemunhas, com aviso se for ímpar', () => {
  const s = full(ex);
  const j = G.judgeFromWitnesses(G.figure(s.rw), G.figure(s.lw));
  assert.equal(j.judge.id, s.judge); assert.equal(j.even, true);
  const odd = G.judgeFromWitnesses(G.figure('puer'), G.figure('populus')); // testemunhas ímpar+par: Juiz ímpar, inválido no escudo
  assert.equal(odd.even, false);
});

test('visão da combinação escapa texto, mostra 4 linhas, regra e resultado', () => {
  const h = renderCombine(G.figure('puer'), G.figure('via'));
  assert.equal((h.match(/class="xrow"/g) || []).length, 4);
  for (const t of ['Fogo', 'Terra', 'ímpar + ímpar = par', 'Puer', 'Via', 'Albus', '1101', '1111', '0010']) assert.ok(h.includes(t), t);
  assert.equal(renderCombine(null, null), '');
});
