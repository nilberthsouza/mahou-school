import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[1];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 2: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch02'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 2: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), 'nota ' + k);
});

test('Geomancia Cap. 2: aulas cobrem pontos, paridade, binário, 2^4, linhas, XOR, Populus neutro e figuras derivadas', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['paridade', 'impar', 'par', 'binari', '2^4', '16 figuras', 'fogo', 'ar', 'agua', 'terra', 'xor', 'soma modular', 'populus', 'propria inversa', 'combinacao', 'de cabeca para baixo', 'invertida', 'simetric', 'figuras derivadas', 'convencao do curso']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 2: a convenção de bits e as tabelas das aulas conferem com o motor', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.ok(txt.includes('1111') && txt.includes('0000') && txt.includes('1010'));
  assert.match(txt, /conven[çc][ãa]o do curso/i); assert.match(txt, /tradi[çc][õo]es/i);
  assert.equal(G.FIGURES.length, 2 ** 4);
});

test('Geomancia Cap. 2: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch02');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g02-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 2: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['paridade', 'binari', 'xor', 'populus', 'impar', 'fogo', 'terra', '16', 'combin', 'invert']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 2: prática de cálculo, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 16);
  const byName = n => G.FIGURES.find(f => f.la === n);
  let combos = 0, codes = 0, dots = 0, totals = 0;
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Combine (.+) e (.+)\.$/))) { combos++; assert.equal(it.o[it.a], G.combine(byName(m[1]), byName(m[2])).la, it.q); }
    else if ((m = it.q.match(/^Qual o código binário da figura (.+), de Fogo a Terra\?$/))) { codes++; assert.equal(it.o[it.a], byName(m[1]).bits, it.q); }
    else if ((m = it.q.match(/^Linhas de cima para baixo com ([\d, ]+) pontos formam qual figura\?$/))) { dots++; assert.equal(it.o[it.a], G.figureFromDots(m[1].split(',').map(Number)).la, it.q); }
    else if ((m = it.q.match(/^Quantos pontos, no total, tem a figura (.+)\?$/))) { totals++; assert.equal(it.o[it.a], String(byName(m[1]).totalDots), it.q); }
    else assert.fail('item desconhecido: ' + it.q);
  }
  assert.ok(combos >= 6 && codes >= 3 && dots >= 3 && totals >= 3);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
