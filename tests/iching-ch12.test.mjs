import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[11];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const pt = n => cat.find(h => h.n === n).pt;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const schools = j('content/data/iching-schools.json').schools;
const S = Object.fromEntries(schools.map(s => [s.id, s]));

test('I Ching Cap. 12: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch12'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 12: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, { schoolIds: new Set(schools.map(s => s.id)) }), []);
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

test('I Ching Cap. 12: terminologia, fichas de escolas e ressalvas', () => {
  const file = j(ch.lessonsFile); const raw = JSON.stringify(file); const txt = norm(raw);
  for (const t of ['confuc', 'dao', 'naturalidade', 'xiangshu', 'yili', 'wilhelm', 'jung', 'sincronicidade', 'traduc', 'sem comprova', 'escolas', 'doutrinari', 'wu wei', 'ordem social']) assert.ok(txt.includes(t), t);
  assert.match(raw, /varia/i);
  const sheets = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'schoolsheet').map(b => b.school));
  for (const s of schools) assert.ok(sheets.includes(s.id), 'ficha ' + s.id);
});

test('I Ching Cap. 12: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch12');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i12-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['xiangshu', 'yili', 'wilhelm', 'jung', 'confuc', 'traduc']) assert.ok(txt.includes(t), t);
});

// check: { school, marker } ou { school, statement }; a correta é o nome da escola e o enunciado cita o dado.
function verify(c, q, id) {
  const s = S[c.school]; assert.ok(s, id);
  assert.equal(q.o[q.a], s.pt, id);
  if (c.marker) { assert.ok(s.markers.includes(c.marker), id); assert.ok(q.q.includes(c.marker), id); }
  else if (c.statement) { assert.ok(s.statements.includes(c.statement), id); assert.ok(q.q.includes(c.statement), id); }
  else assert.fail('check sem marker/statement em ' + id);
  assert.deepEqual([...q.o].sort(), [...new Set(q.o)].sort(), id);
}

test('I Ching Cap. 12: questões com campo check conferem com as fichas', () => {
  const qs = j(ch.questionsFile).questions; let m = 0, st = 0;
  for (const q of qs) if (q.check) { verify(q.check, q, q.id); assert.equal(new Set(q.o).size, 5, q.id); if (q.check.marker) m++; else st++; }
  assert.ok(m >= 10 && st >= 8, `marcadores ${m}, afirmações ${st}`);
});

test('I Ching Cap. 12: prática de atribuição confere com as fichas', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 28);
  const seen = new Set();
  for (const it of p.items) { assert.ok(it.check, it.id); verify(it.check, it, it.id); seen.add(it.check.school); assert.equal(new Set(it.o).size, 5, it.id); }
  for (const s of schools) assert.ok(seen.has(s.id), 'escola ' + s.id);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
