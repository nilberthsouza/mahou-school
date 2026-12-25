import test from 'node:test';
import assert from 'node:assert/strict';
import { hexagram, analyzeLines, lineName, changedHexagram } from '../js/core/iching.js';

test('lineName: nomes tradicionais das linhas (valor e posição)', () => {
  assert.equal(lineName(1, true), '初九'); assert.equal(lineName(1, false), '初六');
  assert.equal(lineName(2, true), '九二'); assert.equal(lineName(2, false), '六二');
  assert.equal(lineName(5, true), '九五'); assert.equal(lineName(3, false), '六三');
  assert.equal(lineName(6, true), '上九'); assert.equal(lineName(6, false), '上六');
  assert.throws(() => lineName(0, true)); assert.throws(() => lineName(7, true));
});

test('analyzeLines: posição própria (yang em ímpar, yin em par) e centralidade', () => {
  const a = analyzeLines(1);
  assert.equal(a.lines.length, 6);
  assert.deepEqual(a.lines.map(l => l.proper), [true, false, true, false, true, false]);
  assert.deepEqual(a.lines.map(l => l.central), [false, true, false, false, true, false]);
  assert.equal(a.properCount, 3);
  assert.equal(a.lines[0].name, '初九');
});

test('analyzeLines: correspondência 1-4, 2-5, 3-6 exige uma yang e uma yin', () => {
  const a1 = analyzeLines(1); assert.ok(a1.lines.every(l => !l.corresponds)); assert.equal(a1.correspondCount, 0);
  const a11 = analyzeLines(11); assert.ok(a11.lines.every(l => l.corresponds)); assert.equal(a11.correspondCount, 6);
  assert.deepEqual(analyzeLines(11).lines.map(l => l.partner), [4, 5, 6, 1, 2, 3]);
});

test('analyzeLines: 63 tem as seis linhas em posição própria e 64, nenhuma', () => {
  assert.equal(analyzeLines(63).properCount, 6);
  assert.equal(analyzeLines(64).properCount, 0);
  assert.equal(analyzeLines(63).correspondCount, 6);
});

test('analyzeLines: linhas centrais próprias são yin na 2 e yang na 5', () => {
  for (let n = 1; n <= 64; n++) {
    const h = hexagram(n), a = analyzeLines(n);
    assert.equal(a.lines[1].proper, h.lines[1] === 0); assert.equal(a.lines[4].proper, h.lines[4] === 1);
    assert.equal(a.idealCenters, (a.lines[1].proper ? 1 : 0) + (a.lines[4].proper ? 1 : 0));
    assert.equal(a.lines.filter(l => l.corresponds).length, a.correspondCount);
    a.lines.forEach(l => { assert.equal(a.lines[l.partner - 1].partner, l.pos); assert.equal(a.lines[l.partner - 1].corresponds, l.corresponds); });
  }
});

test('analyzeLines: total de linhas próprias nos 64 é 192 (metade de 384)', () => {
  let t = 0; for (let n = 1; n <= 64; n++) t += analyzeLines(n).properCount;
  assert.equal(t, 192);
});

test('changedHexagram: inverte só as linhas indicadas', () => {
  assert.equal(changedHexagram(1, []), 1);
  assert.equal(changedHexagram(1, [1]), 44);
  assert.equal(changedHexagram(1, [1, 2, 3, 4, 5, 6]), 2);
  assert.equal(changedHexagram(2, [6]), 23);
  assert.equal(changedHexagram(11, [1, 2, 3, 4, 5, 6]), 12);
  assert.throws(() => changedHexagram(1, [7])); assert.throws(() => changedHexagram(1, [2, 2]));
});
