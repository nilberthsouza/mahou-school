import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/core/geomancy.js';
import { makeRng } from '../js/core/rng.js';

test('métodos de geração: pontos, sementes e digital, determinísticos com semente', () => {
  assert.deepEqual(G.METHODS.map(m => m.id), ['pontos', 'sementes', 'digital']);
  for (const m of G.METHODS) {
    const a = G.castMothersBy(makeRng(5), m.id), b = G.castMothersBy(makeRng(5), m.id), c = G.castMothersBy(makeRng(6), m.id);
    assert.deepEqual(a, b, m.id); assert.notDeepEqual(a, c, m.id);
    assert.equal(a.method, m.id); assert.equal(a.mothers.length, 4); assert.equal(a.bits.length, 4);
    a.bits.forEach((row, i) => { assert.equal(row.length, 4); assert.equal(G.figureFromBits(row.join('')).id, a.mothers[i].id); });
  }
  assert.throws(() => G.castMothersBy(makeRng(1), 'dados'));
});

test('pontos e sementes guardam as contagens; a paridade das contagens produz os bits', () => {
  for (const id of ['pontos', 'sementes']) {
    const r = G.castMothersBy(makeRng(9), id);
    assert.equal(r.counts.length, 4);
    r.counts.forEach((row, i) => { row.forEach((n, k) => { assert.ok(Number.isInteger(n) && n >= 1); assert.equal(G.parityOfDots(n), r.bits[i][k]); }); });
  }
  assert.ok(G.castMothersBy(makeRng(3), 'pontos').counts.flat().every(n => n >= 1 && n <= 12));
  assert.ok(G.castMothersBy(makeRng(3), 'sementes').counts.flat().every(n => n >= 1 && n <= 16));
  assert.equal(G.castMothersBy(makeRng(3), 'digital').counts, undefined);
});

test('distribuição: cada método dá as 16 figuras com frequência próxima de 1/16', () => {
  for (const id of ['pontos', 'sementes', 'digital']) {
    const rng = makeRng(77), tally = {};
    for (let i = 0; i < 12800; i++) { const f = G.castMothersBy(rng, id).mothers[0].id; tally[f] = (tally[f] || 0) + 1; }
    assert.equal(Object.keys(tally).length, 16, id);
    for (const n of Object.values(tally)) assert.ok(n > 640 && n < 960, id + ' ' + n);
  }
});

test('Mães: de bits para figura, verificação de validade e escudo a partir delas', () => {
  const rows = [[1, 1, 0, 1], [1, 1, 1, 1], [0, 0, 1, 0], [1, 0, 0, 1]];
  const m = G.mothersFromBits(rows);
  assert.deepEqual(m.map(x => x.id), ['puer', 'via', 'albus', 'carcer']);
  assert.deepEqual(G.validateMothers(m), []);
  assert.ok(G.validateMothers(m.slice(0, 3)).length >= 1);
  assert.ok(G.validateMothers([...m.slice(0, 3), { id: 'x', bits: '2222' }]).length >= 1);
  assert.throws(() => G.mothersFromBits([[1, 0, 1]]));
  assert.throws(() => G.mothersFromBits([[1, 0, 1, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]));
  assert.deepEqual(G.buildShield(m).byId.m3.id, 'albus');
});

test('preparação da consulta: pergunta, consulente, assunto e método são obrigatórios', () => {
  const ok = { question: 'Devo aceitar a proposta de trabalho?', querent: 'Eu mesma', subject: 'Trabalho', method: 'pontos' };
  assert.deepEqual(G.validateSetup(ok), []);
  assert.ok(G.validateSetup({ ...ok, question: '' }).some(e => /pergunta/i.test(e)));
  assert.ok(G.validateSetup({ ...ok, question: 'oi' }).some(e => /pergunta/i.test(e)));
  assert.ok(G.validateSetup({ ...ok, querent: ' ' }).some(e => /consulente/i.test(e)));
  assert.ok(G.validateSetup({ ...ok, subject: '' }).some(e => /assunto/i.test(e)));
  assert.ok(G.validateSetup({ ...ok, method: 'dados' }).some(e => /m[ée]todo/i.test(e)));
  assert.equal(G.validateSetup({}).length, 4);
});
