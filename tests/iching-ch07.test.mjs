import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[6];
const wings = j('content/data/iching-ten-wings.json').wings;
const titles = new Set(wings.map(w => w.title));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('I Ching Cap. 7: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch07'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 7: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, { wingIds: new Set(wings.map(w => w.id)) }), []);
  const kinds = new Set(), ex = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
    bl.filter(b => b.type === 'exercise').forEach(b => ex.add(b.ex));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), 'nota ' + k);
  for (const k of ['mcq', 'match', 'order']) assert.ok(ex.has(k), k);
});

test('I Ching Cap. 7: as aulas cobrem as dez asas, cada uma com sua ficha, e discutem autoria e datação', () => {
  const file = j(ch.lessonsFile);
  const used = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'wingsheet').map(b => b.wing));
  assert.deepEqual(used.slice().sort(), wings.map(w => w.id).sort());
  const raw = JSON.stringify(file); const txt = norm(raw);
  for (const t of ['zhouyi', 'confucio', 'autoria', 'datacao', 'mawangdui', 'comentario', 'sem comprova', 'shiyi', 'tuanzhuan', 'xiangzhuan', 'xici', 'wenyan', 'shuogua', 'xugua', 'zagua']) assert.ok(txt.includes(t), t);
  assert.match(raw, /paráfrase/i); assert.match(raw, /varia/i);
});

test('I Ching Cap. 7: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch07');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i07-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['zhouyi', 'tuanzhuan', 'xiangzhuan', 'xici', 'wenyan', 'shuogua', 'xugua', 'zagua', 'autoria', 'comentario']) assert.ok(txt.includes(t), t);
  for (const q of bank.questions) if (q.check) assert.equal(q.o[q.a], wings.find(w => w.id === q.check.wing).title, q.id);
  assert.ok(bank.questions.filter(q => q.check).length >= 8);
});

test('I Ching Cap. 7: prática associa descrições (pistas dos dados) ao segmento correto', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 24);
  const seen = new Set();
  for (const it of p.items) {
    const w = wings.find(x => x.id === it.wing); assert.ok(w, it.id);
    assert.ok(w.clues.includes(it.clue), it.id + ' pista'); assert.ok(it.q.includes(it.clue), it.id + ' enunciado');
    assert.equal(it.o[it.a], w.title, it.id); assert.equal(new Set(it.o).size, 5, it.id);
    for (const o of it.o) assert.ok(titles.has(o), it.id + ' opção ' + o);
    seen.add(it.wing);
  }
  assert.equal(seen.size, 10);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
