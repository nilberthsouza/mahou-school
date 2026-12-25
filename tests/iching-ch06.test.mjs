import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { analyzeLines, lineName, changedHexagram } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[5];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const pt = n => cat.find(h => h.n === n).pt;

test('I Ching Cap. 6: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch06'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 5);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 6: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, { hexagramIds: new Set(cat.map(h => h.n)) }), []);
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

test('I Ching Cap. 6: terminologia, análises de linhas e rótulo de que as posições são referências didáticas', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['posicao propria', 'central', 'corresponden', 'mutavel', 'fixa', 'yin', 'yang', 'didatic', 'comentario', 'zhouyi', 'contexto']) assert.ok(txt.includes(t), t);
  assert.match(JSON.stringify(file), /sem comprova/i); assert.match(JSON.stringify(file), /varia/i);
  const an = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'linesanalysis'));
  assert.ok(an.length >= 3);
  const nums = new Set(an.flatMap(b => b.hexagrams));
  for (const n of [1, 11, 63, 64]) assert.ok(nums.has(n), 'análise do ' + n);
});

test('I Ching Cap. 6: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch06');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i06-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['posicao', 'central', 'corresponden', 'mutavel', 'fixa', 'yin', 'yang', 'comentario']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 6: questões com campo check conferem com o motor', () => {
  const bank = j(ch.questionsFile).questions; const seen = new Set();
  for (const q of bank) if (q.check) {
    const c = q.check, right = q.o[q.a]; seen.add(Object.keys(c)[0]);
    if (c.name) assert.equal(right, lineName(c.name.pos, c.name.yang), q.id);
    if (c.properCount) assert.equal(right, String(analyzeLines(c.properCount.of).properCount), q.id);
    if (c.correspondCount) assert.equal(right, String(analyzeLines(c.correspondCount.of).correspondCount), q.id);
    if (c.changed) assert.equal(right, pt(changedHexagram(c.changed.of, c.changed.pos)), q.id);
    assert.equal(new Set(q.o).size, 5, q.id);
  }
  for (const k of ['name', 'properCount', 'correspondCount', 'changed']) assert.ok(seen.has(k), k);
});

test('I Ching Cap. 6: prática confere com o motor (nomes, contagens e linhas mutáveis)', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 24);
  const kinds = new Set();
  for (const it of p.items) {
    kinds.add(it.kind); const right = it.o[it.a];
    if (it.kind === 'name') assert.equal(right, lineName(it.pos, it.yang), it.id);
    else if (it.kind === 'count') assert.equal(right, String(analyzeLines(it.of)[it.what === 'proper' ? 'properCount' : 'correspondCount']), it.id);
    else if (it.kind === 'changed') assert.equal(right, pt(changedHexagram(it.of, it.positions)), it.id);
    else assert.fail('kind ' + it.kind);
    assert.equal(new Set(it.o).size, 5, it.id);
  }
  for (const k of ['name', 'count', 'changed']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
