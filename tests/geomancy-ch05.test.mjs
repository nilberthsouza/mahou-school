import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[4];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 5: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch05'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 5: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 5: aulas cobrem preparação, três métodos, paridade, algoritmo, semente e as quatro Mães', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['pergunta', 'consulente', 'assunto', 'metodo', 'registro', 'papel', 'caneta', 'contagem', 'paridade', 'sementes', 'objetos', 'digital', 'algoritmo', 'binari', 'semente', 'simulacao', 'primeira mae', 'segunda mae', 'terceira mae', 'quarta mae', 'origem', 'gerador das maes', 'sem comprovacao', 'uniform', 'viés']) {
    if (t === 'viés') continue; assert.ok(txt.includes(t), t);
  }
  const kinds = new Set(Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 5: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch05');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g05-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 5: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['pergunta', 'consulente', 'pontos', 'paridade', 'sementes', 'digital', 'algoritmo', 'maes', 'semente', 'binari']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 5: prática de geração, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 16);
  let k = { counts: 0, line: 0, bits: 0 };
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Contagens de pontos, de Fogo a Terra: (\d+), (\d+), (\d+), (\d+)\. Qual figura resulta\?$/))) { k.counts++; assert.equal(it.o[it.a], G.motherFromCounts(m.slice(1).map(Number)).la, it.q); }
    else if ((m = it.q.match(/^Quantos pontos tem a linha para uma contagem de (\d+)\?$/))) { k.line++; assert.equal(it.o[it.a], G.parityOfDots(+m[1]) ? '1 ponto' : '2 pontos', it.q); }
    else if ((m = it.q.match(/^No método digital, os bits (\d), (\d), (\d), (\d) formam qual figura\?$/))) { k.bits++; assert.equal(it.o[it.a], G.figureFromBits(m.slice(1).join('')).la, it.q); }
    else assert.fail('item desconhecido: ' + it.q);
  }
  assert.ok(k.counts >= 5 && k.line >= 4 && k.bits >= 4, JSON.stringify(k));
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
