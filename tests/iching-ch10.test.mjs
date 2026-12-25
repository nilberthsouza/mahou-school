import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { relations, fuxiOrder, fuxiPosition, orbitOf, hexagramElements } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[9];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const pt = n => cat.find(h => h.n === n).pt;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const REL_TEXT = {
  same: 'Os dois trigramas têm o mesmo elemento',
  generates: 'O elemento do trigrama superior gera o do inferior',
  'generated-by': 'O elemento do trigrama inferior gera o do superior',
  controls: 'O elemento do trigrama superior controla o do inferior',
  'controlled-by': 'O elemento do trigrama inferior controla o do superior',
};

test('I Ching Cap. 10: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch10'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 10: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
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

test('I Ching Cap. 10: terminologia, blocos de estrutura e ressalvas sobre escolas', () => {
  const file = j(ch.lessonsFile); const raw = JSON.stringify(file); const txt = norm(raw);
  for (const t of ['nuclear', 'invertido', 'complementar', 'oposto', 'king wen', 'ceu anterior', 'ceu posterior', 'binari', 'wu xing', 'cinco fases', 'geracao', 'controle', 'direco', 'estaco', 'calendario', 'sem comprova', 'escolas', 'combinatori', 'orbita']) assert.ok(txt.includes(t), t);
  assert.match(raw, /varia/i);
  const bl = Object.values(file.lessons).flatMap(l => l.blocks);
  assert.ok(bl.filter(b => b.type === 'relations').length >= 3);
  assert.ok(bl.filter(b => b.type === 'sequence').length >= 2);
  const kinds = new Set(bl.filter(b => b.type === 'sequence').map(b => b.kind));
  assert.ok(kinds.has('fuxi') && kinds.has('kingwen'));
});

test('I Ching Cap. 10: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch10');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i10-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['nuclear', 'invertido', 'complementar', 'king wen', 'ceu anterior', 'wu xing']) assert.ok(txt.includes(t), t);
});

function verify(c, right, id) {
  if (c.nuclear) assert.equal(right, pt(relations(c.nuclear).nuclear), id);
  else if (c.reverse) assert.equal(right, pt(relations(c.reverse).reverse), id);
  else if (c.complement) assert.equal(right, pt(relations(c.complement).complement), id);
  else if (c.fuxi) assert.equal(right, pt(fuxiOrder()[c.fuxi - 1]), id);
  else if (c.fuxiPos) assert.equal(right, String(fuxiPosition(c.fuxiPos)), id);
  else if (c.orbit) assert.equal(right, `${orbitOf(c.orbit).length} hexagramas`, id);
  else if (c.wuxing) assert.equal(right, REL_TEXT[hexagramElements(c.wuxing).relation], id);
  else assert.fail('check desconhecido em ' + id);
}

test('I Ching Cap. 10: questões com campo check conferem com o motor', () => {
  const qs = j(ch.questionsFile).questions; const seen = new Set();
  for (const q of qs) if (q.check) { seen.add(Object.keys(q.check)[0]); verify(q.check, q.o[q.a], q.id); assert.equal(new Set(q.o).size, 5, q.id); }
  for (const k of ['nuclear', 'reverse', 'complement', 'fuxi', 'fuxiPos', 'orbit', 'wuxing']) assert.ok(seen.has(k), k);
});

test('I Ching Cap. 10: prática confere com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 28);
  const kinds = new Set();
  for (const it of p.items) { assert.ok(it.check, it.id); kinds.add(Object.keys(it.check)[0]); verify(it.check, it.o[it.a], it.id); assert.equal(new Set(it.o).size, 5, it.id); }
  for (const k of ['nuclear', 'reverse', 'complement', 'fuxi', 'wuxing']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
