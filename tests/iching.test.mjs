import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/core/iching.js';
import { makeRng } from '../js/core/rng.js';

// linhas sempre de baixo para cima; 1 = yang (contínua), 0 = yin (interrompida)
const L = s => [...s].map(Number);

test('8 trigramas: 2^3, únicos, com símbolos Unicode e linhas corretas', () => {
  const keys = Object.keys(I.TRIGRAMS);
  assert.equal(keys.length, 8);
  const want = { qian: ['☰', '111'], kun: ['☷', '000'], zhen: ['☳', '100'], xun: ['☴', '011'], kan: ['☵', '010'], li: ['☲', '101'], gen: ['☶', '001'], dui: ['☱', '110'] };
  for (const [k, [sym, bits]] of Object.entries(want)) {
    assert.equal(I.TRIGRAMS[k].symbol, sym, k);
    assert.deepEqual(I.TRIGRAMS[k].lines, L(bits), k);
  }
  assert.equal(new Set(keys.map(k => I.TRIGRAMS[k].lines.join(''))).size, 8);
});

test('trigramOf identifica o trigrama a partir de três linhas e rejeita entradas inválidas', () => {
  assert.equal(I.trigramOf(L('111')), 'qian');
  assert.equal(I.trigramOf(L('100')), 'zhen');
  assert.throws(() => I.trigramOf(L('11')));
  assert.throws(() => I.trigramOf([1, 2, 0]));
});

test('64 hexagramas: sequência King Wen completa, única e coerente com os trigramas', () => {
  const all = Array.from({ length: 64 }, (_, i) => I.hexagram(i + 1));
  assert.equal(new Set(all.map(h => h.lines.join(''))).size, 64);
  for (const h of all) {
    assert.equal(h.lines.length, 6);
    assert.deepEqual(h.lines.slice(0, 3), I.TRIGRAMS[h.lower].lines);
    assert.deepEqual(h.lines.slice(3), I.TRIGRAMS[h.upper].lines);
    assert.equal(I.hexagramFromLines(h.lines).number, h.number);
  }
  assert.throws(() => I.hexagram(0)); assert.throws(() => I.hexagram(65));
});

test('hexagramas conhecidos (verificação direta)', () => {
  const eq = (n, upper, lower) => { const h = I.hexagram(n); assert.deepEqual([h.upper, h.lower], [upper, lower], 'hex ' + n); };
  eq(1, 'qian', 'qian'); eq(2, 'kun', 'kun'); eq(3, 'kan', 'zhen'); eq(11, 'kun', 'qian'); eq(12, 'qian', 'kun');
  eq(29, 'kan', 'kan'); eq(30, 'li', 'li'); eq(63, 'kan', 'li'); eq(64, 'li', 'kan'); eq(58, 'dui', 'dui'); eq(51, 'zhen', 'zhen');
  assert.deepEqual(I.hexagram(1).lines, L('111111')); assert.deepEqual(I.hexagram(2).lines, L('000000'));
  assert.deepEqual(I.hexagram(63).lines, L('101010')); assert.deepEqual(I.hexagram(64).lines, L('010101'));
});

test('propriedade da sequência King Wen: pares (1-2, 3-4…) são inversos, ou complementares quando simétricos', () => {
  const symmetric = new Set([1, 2, 27, 28, 29, 30, 61, 62]);
  for (let n = 1; n <= 64; n += 2) {
    const a = I.hexagram(n), b = I.hexagram(n + 1);
    const rel = symmetric.has(n) ? I.complement(a.lines) : I.reverse(a.lines);
    assert.deepEqual(rel, b.lines, `par ${n}-${n + 1}`);
  }
});

test('derivados: reverso (de cabeça para baixo) e complementar (todas as linhas trocadas)', () => {
  assert.deepEqual(I.reverse(L('110010')), L('010011'));
  assert.deepEqual(I.complement(L('110010')), L('001101'));
  assert.deepEqual(I.complement(L('111111')), L('000000'));
  assert.deepEqual(I.reverse(I.reverse(L('110010'))), L('110010'));
});

test('nuclear: hexagramas 63 e 64 se contêm mutuamente; 1 e 2 são o próprio nuclear', () => {
  assert.equal(I.hexagramFromLines(I.nuclear(I.hexagram(63).lines)).number, 64);
  assert.equal(I.hexagramFromLines(I.nuclear(I.hexagram(64).lines)).number, 63);
  assert.deepEqual(I.nuclear(I.hexagram(1).lines), L('111111'));
  assert.deepEqual(I.nuclear(I.hexagram(2).lines), L('000000'));
});

test('nuclear de hexagrama arbitrário: usa linhas 2,3,4 e 3,4,5', () => {
  const lines = L('100110'); // l1..l6
  assert.deepEqual(I.nuclear(lines), [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]);
});

test('moedas: valores 6–9 (cara=3, coroa=2) mapeados para linha e mutabilidade', () => {
  assert.deepEqual(I.lineFromSum(6), { value: 6, yang: false, changing: true });
  assert.deepEqual(I.lineFromSum(7), { value: 7, yang: true, changing: false });
  assert.deepEqual(I.lineFromSum(8), { value: 8, yang: false, changing: false });
  assert.deepEqual(I.lineFromSum(9), { value: 9, yang: true, changing: true });
  assert.throws(() => I.lineFromSum(5)); assert.throws(() => I.lineFromSum(10));
  assert.equal(I.coinSum([true, true, true]), 9); assert.equal(I.coinSum([false, false, false]), 6);
  assert.equal(I.coinSum([true, false, false]), 7); assert.equal(I.coinSum([true, true, false]), 8);
});

test('três moedas: distribuição 1/8, 3/8, 3/8, 1/8 para 6, 7, 8, 9', () => {
  const rng = makeRng(2024); const n = 40000; const c = { 6: 0, 7: 0, 8: 0, 9: 0 };
  for (let i = 0; i < n; i++) c[I.castCoinLine(rng).value]++;
  const want = { 6: 1 / 8, 7: 3 / 8, 8: 3 / 8, 9: 1 / 8 };
  for (const k of [6, 7, 8, 9]) assert.ok(Math.abs(c[k] / n - want[k]) < 0.01, `${k}: ${c[k] / n}`);
});

test('varetas de milefólio: distribuição 1/16, 5/16, 7/16, 3/16 para 6, 7, 8, 9', () => {
  const rng = makeRng(99); const n = 40000; const c = { 6: 0, 7: 0, 8: 0, 9: 0 };
  for (let i = 0; i < n; i++) c[I.castYarrowLine(rng).value]++;
  const want = { 6: 1 / 16, 7: 5 / 16, 8: 7 / 16, 9: 3 / 16 };
  for (const k of [6, 7, 8, 9]) assert.ok(Math.abs(c[k] / n - want[k]) < 0.015, `${k}: ${c[k] / n}`);
});

test('varetas: cada mudança retira 5 ou 9 (1ª) e 4 ou 8 (2ª e 3ª); restam 24, 28, 32 ou 36', () => {
  const rng = makeRng(5);
  for (let i = 0; i < 2000; i++) {
    const t = I.yarrowTrace(rng);
    assert.equal(t.changes.length, 3);
    assert.ok([5, 9].includes(t.changes[0].removed));
    assert.ok([4, 8].includes(t.changes[1].removed) && [4, 8].includes(t.changes[2].removed));
    assert.ok([24, 28, 32, 36].includes(t.remaining));
    assert.equal(t.remaining, 49 - t.changes.reduce((s, c) => s + c.removed, 0));
    assert.equal(t.value, t.remaining / 4);
  }
});

test('leitura: hexagrama original, linhas mutáveis e hexagrama resultante', () => {
  // 7,8,7,7,8,9 -> yang, yin, yang, yang, yin, yang(mutável) | original 101101
  const lines = [7, 8, 7, 7, 8, 9].map(I.lineFromSum);
  const r = I.reading(lines);
  assert.deepEqual(r.original.lines, L('101101'));
  assert.deepEqual(r.changingPositions, [6]);
  assert.deepEqual(r.resulting.lines, L('101100'));
  assert.equal(r.original.number, I.hexagramFromLines(L('101101')).number);
  // sem linhas mutáveis: sem hexagrama resultante
  const fixed = I.reading([7, 8, 7, 8, 7, 8].map(I.lineFromSum));
  assert.deepEqual(fixed.changingPositions, []); assert.equal(fixed.resulting, null);
  // seis mutáveis: resultante é o complemento
  const all = I.reading([6, 9, 6, 9, 6, 9].map(I.lineFromSum));
  assert.deepEqual(all.resulting.lines, I.complement(all.original.lines));
  assert.throws(() => I.reading([7, 7]));
});

test('conversão binária: linhas ⇄ número 0–63 (linha 1 = bit menos significativo)', () => {
  assert.equal(I.toBinary(L('111111')), 63); assert.equal(I.toBinary(L('000000')), 0); assert.equal(I.toBinary(L('100000')), 1);
  assert.deepEqual(I.fromBinary(1), L('100000')); assert.deepEqual(I.fromBinary(63), L('111111'));
  for (let n = 0; n < 64; n++) assert.equal(I.toBinary(I.fromBinary(n)), n);
});
