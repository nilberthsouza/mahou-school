import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[2];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 3: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch03'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 3: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 3: as 16 fichas aparecem nas aulas, na ordem da especificação, e há tradição, tabela e memorização', () => {
  const file = j(ch.lessonsFile);
  const sheets = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'figuresheet').map(b => b.figure));
  assert.deepEqual(sheets, G.FIGURES.map(f => f.id));
  const txt = norm(JSON.stringify(file));
  for (const t of ['tradicao', 'divergem', 'planeta', 'signo', 'elemento', 'estavel', 'movel', 'favoravel', 'desfavoravel', 'de cabeca para baixo', 'invertida', 'codigo binario', 'gerard of cremona', 'nodo']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 3: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch03');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g03-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 3: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['via', 'populus', 'fortuna major', 'fortuna minor', 'acquisitio', 'amissio', 'laetitia', 'tristitia', 'puer', 'puella', 'albus', 'rubeus', 'conjunctio', 'carcer', 'caput draconis', 'cauda draconis', 'jupiter', 'saturno', 'marte', 'venus', 'mercurio', 'lua', 'sol']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 3: prática de reconhecimento, cada resposta conferida com o motor e com a tabela', () => {
  const p = j(ch.practicalFile); const sheets = j('content/data/geomancy-figures.json').figures;
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 16);
  const byLa = n => sheets.find(s => s.la === n);
  let k = { code: 0, word: 0, planet: 0, element: 0, quality: 0 };
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Qual figura tem o código (\d{4}), de Fogo a Terra\?$/))) { k.code++; assert.equal(it.o[it.a], G.figureFromBits(m[1]).la, it.q); }
    else if ((m = it.q.match(/^Qual figura se associa à palavra-chave (.+)\?$/))) { k.word++; assert.equal(it.o[it.a], sheets.find(s => s.keywords.includes(m[1])).la, it.q); }
    else if ((m = it.q.match(/^Qual é o planeta de (.+), na tabela do curso\?$/))) { k.planet++; assert.equal(it.o[it.a], byLa(m[1]).planet, it.q); }
    else if ((m = it.q.match(/^Qual é o elemento da figura (.+)\?$/))) { k.element++; assert.equal(it.o[it.a], byLa(m[1]).element, it.q); }
    else if ((m = it.q.match(/^A figura (.+) é estável ou móvel\?$/))) { k.quality++; assert.equal(it.o[it.a], byLa(m[1]).quality, it.q); }
    else assert.fail('item desconhecido: ' + it.q);
  }
  assert.ok(k.code >= 3 && k.word >= 4 && k.planet >= 3 && k.element >= 3, JSON.stringify(k));
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
