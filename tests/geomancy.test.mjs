import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/core/geomancy.js';
import { makeRng } from '../js/core/rng.js';

const ids = G.FIGURES.map(f => f.id);

test('16 figuras na ordem da especificação, com latim, tradução e linhas únicas', () => {
  assert.deepEqual(ids, ['via', 'populus', 'fortuna-major', 'fortuna-minor', 'acquisitio', 'amissio', 'laetitia', 'tristitia', 'puer', 'puella', 'albus', 'rubeus', 'conjunctio', 'carcer', 'caput-draconis', 'cauda-draconis']);
  assert.equal(G.FIGURES.length, 16); assert.equal(2 ** 4, 16);
  assert.equal(new Set(G.FIGURES.map(f => f.bits)).size, 16);
  assert.equal(new Set(G.FIGURES.map(f => f.la)).size, 16);
  assert.equal(new Set(G.FIGURES.map(f => f.pt)).size, 16);
  assert.deepEqual(G.LINE_NAMES, ['Fogo', 'Ar', 'Água', 'Terra']);
  assert.equal(G.figure('caput-draconis').la, 'Caput Draconis'); assert.equal(G.figure('caput-draconis').pt, 'Cabeça do Dragão');
  assert.equal(G.figure('fortuna-major').pt, 'Grande Fortuna');
  assert.throws(() => G.figure('nada'));
});

test('convenção de pontos e bits: 1 ponto = 1 (ímpar), 2 pontos = 0 (par), de Fogo a Terra', () => {
  const T = { via: '1111', populus: '0000', laetitia: '1000', tristitia: '0001', albus: '0010', rubeus: '0100', conjunctio: '0110', carcer: '1001', 'caput-draconis': '0111', 'cauda-draconis': '1110', 'fortuna-major': '0011', 'fortuna-minor': '1100', acquisitio: '0101', amissio: '1010', puer: '1101', puella: '1011' };
  for (const [id, bits] of Object.entries(T)) { const f = G.figure(id); assert.equal(f.bits, bits, id); assert.deepEqual(f.dots, [...bits].map(b => (b === '1' ? 1 : 2)), id); assert.equal(G.figureFromBits(bits).id, id); assert.equal(G.figureFromDots(f.dots).id, id); assert.equal(f.value, parseInt(bits, 2)); }
  assert.equal(G.figure('via').totalDots, 4); assert.equal(G.figure('populus').totalDots, 8);
  assert.throws(() => G.figureFromBits('111')); assert.throws(() => G.figureFromBits('1112')); assert.throws(() => G.figureFromDots([1, 2, 3, 1])); assert.throws(() => G.figureFromDots([1, 2]));
});

test('pares tradicionais: invertida (de cabeça para baixo), oposta (linhas trocadas) e simétricas', () => {
  const rev = id => G.reverseFigure(G.figure(id)).id, inv = id => G.invertFigure(G.figure(id)).id;
  assert.equal(rev('laetitia'), 'tristitia'); assert.equal(rev('caput-draconis'), 'cauda-draconis'); assert.equal(rev('fortuna-major'), 'fortuna-minor');
  assert.equal(rev('acquisitio'), 'amissio'); assert.equal(rev('puer'), 'puella'); assert.equal(rev('albus'), 'rubeus');
  assert.deepEqual(['via', 'populus', 'carcer', 'conjunctio'].filter(i => rev(i) === i), ['via', 'populus', 'carcer', 'conjunctio']);
  assert.equal(G.FIGURES.filter(f => rev(f.id) === f.id).length, 4);
  assert.equal(inv('via'), 'populus'); assert.equal(inv('populus'), 'via'); assert.equal(inv('laetitia'), 'caput-draconis'); assert.equal(inv('puer'), 'albus');
  for (const f of G.FIGURES) { assert.equal(G.reverseFigure(G.reverseFigure(f)).id, f.id); assert.equal(G.invertFigure(G.invertFigure(f)).id, f.id); }
});

test('operações: combinação por paridade = XOR; Populus é o neutro; toda figura é sua própria inversa', () => {
  const c = (a, b) => G.combine(G.figure(a), G.figure(b)).id;
  assert.equal(c('via', 'populus'), 'via'); assert.equal(c('via', 'via'), 'populus'); assert.equal(c('populus', 'populus'), 'populus');
  assert.equal(c('puer', 'puella'), G.figureFromBits('0110').id); assert.equal(c('puer', 'puella'), 'conjunctio');
  // regras de paridade linha a linha: ímpar+ímpar=par, ímpar+par=ímpar, par+par=par
  assert.deepEqual(G.combine(G.figure('via'), G.figure('via')).dots, [2, 2, 2, 2]);
  assert.deepEqual(G.combine(G.figure('via'), G.figure('populus')).dots, [1, 1, 1, 1]);
  assert.deepEqual(G.combine(G.figure('populus'), G.figure('populus')).dots, [2, 2, 2, 2]);
  assert.equal(G.xorBits(1, 1), 0); assert.equal(G.xorBits(0, 1), 1); assert.equal(G.xorBits(1, 0), 1); assert.equal(G.xorBits(0, 0), 0);
  for (const a of G.FIGURES) {
    assert.equal(G.combine(a, G.figure('populus')).id, a.id); assert.equal(G.combine(a, a).id, 'populus');
    for (const b of G.FIGURES) { assert.equal(G.combine(a, b).id, G.combine(b, a).id); for (const d of G.FIGURES.slice(0, 4)) assert.equal(G.combine(G.combine(a, b), d).id, G.combine(a, G.combine(b, d)).id); }
  }
});

test('escudo: filhas por transposição, sobrinhas, testemunhas, juiz e reconciliador, em 16 posições', () => {
  const M = ['puer', 'via', 'albus', 'carcer'].map(G.figure);
  const s = G.buildShield(M);
  assert.deepEqual(G.SHIELD_POSITIONS.map(p => p.id), ['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4', 'rw', 'lw', 'judge', 'reconciler']);
  assert.equal(s.positions.length, 16); assert.equal(Object.keys(s.byId).length, 16);
  // filhas: linha k de cada Mãe forma a Filha k (Fogo das Mães -> Filha 1, ..., Terra das Mães -> Filha 4)
  const bitsOf = id => s.byId[id].bits;
  for (let k = 0; k < 4; k++) assert.equal(bitsOf('d' + (k + 1)), M.map(m => m.bits[k]).join(''));
  const expect = { d1: 'puer', d2: 'fortuna-minor', d3: 'conjunctio', d4: 'puer', n1: 'albus', n2: 'puella', n3: 'tristitia', n4: 'puella', rw: 'carcer', lw: 'amissio', judge: 'fortuna-major', reconciler: 'cauda-draconis' };
  for (const [id, f] of Object.entries(expect)) assert.equal(s.byId[id].id, f, id);
  // sobrinhas, testemunhas, juiz: combinação (XOR) das figuras de origem
  const f = id => s.byId[id];
  assert.equal(G.combine(f('m1'), f('m2')).id, f('n1').id); assert.equal(G.combine(f('m3'), f('m4')).id, f('n2').id);
  assert.equal(G.combine(f('d1'), f('d2')).id, f('n3').id); assert.equal(G.combine(f('d3'), f('d4')).id, f('n4').id);
  assert.equal(G.combine(f('n1'), f('n2')).id, f('rw').id); assert.equal(G.combine(f('n3'), f('n4')).id, f('lw').id);
  assert.equal(G.combine(f('rw'), f('lw')).id, f('judge').id); assert.equal(G.combine(f('judge'), f('m1')).id, f('reconciler').id);
  assert.deepEqual(G.checkShield(s), []);
  assert.deepEqual(s.positions.map(p => p.kind), ['mother', 'mother', 'mother', 'mother', 'daughter', 'daughter', 'daughter', 'daughter', 'niece', 'niece', 'niece', 'niece', 'witness', 'witness', 'judge', 'reconciler']);
  assert.throws(() => G.buildShield(M.slice(0, 3))); assert.throws(() => G.buildShield([1, 2, 3, 4]));
});

test('o Juiz é sempre uma figura par (8 possíveis), para todas as 65 536 combinações de Mães', () => {
  const even = new Set(G.FIGURES.filter(f => f.totalDots % 2 === 0).map(f => f.id));
  assert.equal(even.size, 8);
  assert.deepEqual([...even].sort(), ['acquisitio', 'amissio', 'carcer', 'conjunctio', 'fortuna-major', 'fortuna-minor', 'populus', 'via']);
  const seen = new Set();
  for (let n = 0; n < 65536; n++) {
    const M = [0, 1, 2, 3].map(k => G.FIGURES.find(f => f.value === ((n >> (4 * k)) & 15)));
    const s = G.buildShield(M);
    assert.ok(even.has(s.byId.judge.id)); seen.add(s.byId.judge.id);
    if (n % 997 === 0) assert.deepEqual(G.checkShield(s), []);
  }
  assert.equal(seen.size, 8);
});

test('verificação do escudo aponta erros de construção', () => {
  const s = G.buildShield(['puer', 'via', 'albus', 'carcer'].map(G.figure));
  const bad = structuredClone(s); bad.byId.judge = G.figure('via'); bad.positions.find(p => p.id === 'judge').figure = G.figure('via');
  const errs = G.checkShield(bad); assert.ok(errs.length >= 1); assert.ok(errs.some(e => /judge|Juiz/i.test(e)));
  const bad2 = structuredClone(s); bad2.byId.d2 = G.figure('populus'); bad2.positions.find(p => p.id === 'd2').figure = G.figure('populus');
  assert.ok(G.checkShield(bad2).some(e => /d2|Filha/i.test(e)));
});

test('geração: linhas de pontos, paridade e quatro Mães determinísticas com semente', () => {
  assert.equal(G.parityOfDots(1), 1); assert.equal(G.parityOfDots(2), 0); assert.equal(G.parityOfDots(7), 1); assert.equal(G.parityOfDots(12), 0);
  assert.throws(() => G.parityOfDots(0)); assert.throws(() => G.parityOfDots(1.5));
  const m = G.motherFromCounts([3, 8, 5, 4]); assert.equal(m.id, G.figureFromBits('1010').id); assert.equal(m.id, 'amissio');
  const a = G.castMothers(makeRng(7)), b = G.castMothers(makeRng(7)), c = G.castMothers(makeRng(8));
  assert.deepEqual(a, b); assert.notDeepEqual(a, c);
  assert.equal(a.mothers.length, 4); assert.equal(a.counts.length, 4);
  a.counts.forEach((row, i) => { assert.equal(row.length, 4); row.forEach(n => assert.ok(Number.isInteger(n) && n >= 1 && n <= 12)); assert.equal(G.motherFromCounts(row).id, a.mothers[i].id); });
  const shield = G.castShield(makeRng(3)); assert.equal(shield.positions.length, 16); assert.deepEqual(G.checkShield(shield), []);
  // as figuras saem com a frequência esperada (cada uma 1/16), conferido de forma ampla
  const tally = {}; const rng = makeRng(11);
  for (let i = 0; i < 16000; i++) { const f = G.castMothers(rng).mothers[0].id; tally[f] = (tally[f] || 0) + 1; }
  assert.equal(Object.keys(tally).length, 16); for (const n of Object.values(tally)) assert.ok(n > 800 && n < 1200, String(n));
});
