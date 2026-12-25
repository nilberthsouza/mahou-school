import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { lineFromSum, reading, lineProbabilities, checkCastRecord, coinSum } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[7];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const pt = n => cat.find(h => h.n === n).pt;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ORD = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'];

test('I Ching Cap. 8: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch08'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 8: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, {}), []);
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

test('I Ching Cap. 8: terminologia, ressalvas sobre reconstruções e distinção entre documentado e moderno', () => {
  const raw = JSON.stringify(j(ch.lessonsFile)); const txt = norm(raw);
  for (const t of ['pergunta', 'contexto', 'registro', 'moeda', 'vareta', 'milefolio', 'soma', 'mutavel', 'dados', 'gerador', 'documentad', 'adaptac', 'simulador', 'erro', 'probabilidade', 'reconstruc', 'sem comprova']) assert.ok(txt.includes(t), t);
  assert.match(raw, /varia/i);
});

test('I Ching Cap. 8: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch08');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i08-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['pergunta', 'moeda', 'vareta', 'mutavel', 'soma', 'registro', 'dados']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 8: questões com campo check conferem com o motor', () => {
  const qs = j(ch.questionsFile).questions; const seen = new Set();
  for (const q of qs) if (q.check) {
    const c = q.check, right = q.o[q.a]; seen.add(Object.keys(c)[0]);
    if (c.hex) assert.equal(right, pt(reading(c.hex.values.map(lineFromSum)).original.number), q.id);
    if (c.resulting) assert.equal(right, pt(reading(c.resulting.values.map(lineFromSum)).resulting.number), q.id);
    if (c.mutable) assert.equal(right, String(c.mutable.values.filter(v => v === 6 || v === 9).length), q.id);
    if (c.prob) { const p = lineProbabilities(c.prob.method)[c.prob.value]; const [a, b] = right.split('/').map(Number); assert.equal(a / b, p, q.id); }
    if (c.record) { const e = checkCastRecord(c.record); assert.equal(e.length, 1, q.id); assert.ok(norm(right).includes(e[0].problem === 'count' ? String(e[0].count) : ORD[e[0].pos - 1]), q.id); }
    assert.equal(new Set(q.o).size, 5, q.id);
  }
  for (const k of ['hex', 'resulting', 'mutable', 'prob', 'record']) assert.ok(seen.has(k), k);
});

test('I Ching Cap. 8: prática confere com o motor (soma, tipo de linha, hexagrama e resultante)', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 28);
  const kinds = new Set();
  for (const it of p.items) {
    kinds.add(it.kind); const right = it.o[it.a];
    if (it.kind === 'sum') assert.equal(right, String(coinSum(it.faces)), it.id);
    else if (it.kind === 'line') { const l = lineFromSum(it.value); assert.equal(right, `${l.yang ? 'Yang' : 'Yin'} ${l.changing ? 'mutável' : 'fixa'}`, it.id); }
    else if (it.kind === 'build') assert.equal(right, pt(reading(it.values.map(lineFromSum)).original.number), it.id);
    else if (it.kind === 'resulting') assert.equal(right, pt(reading(it.values.map(lineFromSum)).resulting.number), it.id);
    else assert.fail('kind ' + it.kind);
    assert.equal(new Set(it.o).size, 5, it.id);
  }
  for (const k of ['sum', 'line', 'build', 'resulting']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
