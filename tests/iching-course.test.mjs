import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import * as I from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const hex = j('content/data/iching-hexagrams.json');

const TITLES = ['História e origens do I Ching', 'Fundamentos filosóficos', 'A matemática e a estrutura do I Ching', 'Os oito trigramas (Bagua)', 'Os 64 hexagramas',
  'As seis linhas e seus significados', 'As Dez Asas (Shi Yi)', 'Métodos de consulta e lançamento', 'Hexagramas mutáveis e transformação', 'Relações e estruturas avançadas',
  'Métodos de interpretação', 'Escolas e tradições interpretativas', 'Prática avançada e estudos de caso', 'Ética, limites e avaliação final'];

test('I Ching: 14 capítulos na ordem da especificação, contrato válido', () => {
  assert.equal(course.id, 'iching');
  assert.equal(course.chapters.length, 14);
  course.chapters.forEach((c, i) => { assert.equal(c.id, 'ch' + String(i + 1).padStart(2, '0')); assert.equal(c.title, TITLES[i]); assert.ok(c.summary); });
  assert.deepEqual(V.validateCourse(course), []);
});

test('I Ching: capítulos sem conteúdo continuam planned e sem aulas fictícias', () => {
  for (const c of course.chapters.filter(c => c.status === 'planned')) assert.equal(c.lessons.length, 0, c.id);
});

test('I Ching: status na trilha é coerente com os capítulos (ready só se houver capítulo ready)', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'iching');
  const anyReady = course.chapters.some(c => c.status === 'ready');
  assert.equal(entry.status === 'ready', anyReady);
});

test('I Ching: catálogo dos 64 hexagramas (sequência King Wen, nomes de referência)', () => {
  assert.equal(hex.hexagrams.length, 64);
  hex.hexagrams.forEach((h, i) => { assert.equal(h.n, i + 1); assert.ok(h.pinyin && h.pt); });
  const by = n => hex.hexagrams[n - 1];
  assert.deepEqual([by(1).pinyin, by(1).pt], ['Qian', 'O Criativo']);
  assert.deepEqual([by(2).pinyin, by(2).pt], ['Kun', 'O Receptivo']);
  assert.deepEqual([by(11).pinyin, by(11).pt], ['Tai', 'A Paz']);
  assert.deepEqual([by(63).pinyin, by(63).pt], ['Ji Ji', 'Depois da Conclusão']);
  assert.deepEqual([by(64).pinyin, by(64).pt], ['Wei Ji', 'Antes da Conclusão']);
});

test('I Ching: nomes que coincidem com o do trigrama duplo batem com a estrutura (Qian, Kun, Kan, Li, Zhen, Gen, Xun, Dui)', () => {
  const dbl = { 1: 'qian', 2: 'kun', 29: 'kan', 30: 'li', 51: 'zhen', 52: 'gen', 57: 'xun', 58: 'dui' };
  for (const [n, t] of Object.entries(dbl)) {
    const h = I.hexagram(Number(n));
    assert.deepEqual([h.upper, h.lower], [t, t], 'hex ' + n);
    assert.equal(hex.hexagrams[n - 1].pinyin.toLowerCase(), t);
  }
});

test('I Ching: o hexagrama 58 usa o nome de Dui (lago, alegre), não "O Abismal" (que é o 29)', () => {
  assert.ok(!/abismal/i.test(hex.hexagrams[57].pt));
  assert.match(hex.hexagrams[28].pt, /Abismal/);
});
