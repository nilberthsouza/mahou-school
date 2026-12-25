import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { transformation, changingCountWeights, zhuXiRule } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[8];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const pt = n => cat.find(h => h.n === n).pt;
const lab = id => `${id[0].toUpperCase()}${id.slice(1)} (${tri[id].pt})`;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RULE_TEXT = {
  'original-judgment': 'O julgamento do hexagrama original',
  'one-line': 'O texto da linha mutável, no hexagrama original',
  'two-lines': 'Os textos das duas linhas mutáveis, com a superior como principal',
  'both-judgments': 'Os julgamentos do hexagrama original e do resultante',
  'resulting-two-lines': 'Os textos das duas linhas fixas, no hexagrama resultante',
  'resulting-line': 'O texto da única linha fixa, no hexagrama resultante',
  'resulting-judgment': 'O julgamento do hexagrama resultante',
};

test('I Ching Cap. 9: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch09'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 9: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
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

test('I Ching Cap. 9: terminologia, blocos de transformação e ressalvas sobre convenções', () => {
  const file = j(ch.lessonsFile); const raw = JSON.stringify(file); const txt = norm(raw);
  for (const t of ['linha fixa', 'mutavel', 'resultante', 'original', 'trigrama', 'zhu xi', 'convenc', 'escolas', 'nenhuma linha', 'seis linhas mutaveis', 'sem comprova', 'probabilidade', '4096']) assert.ok(txt.includes(t), t);
  assert.match(raw, /varia/i);
  const tr = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'transformation'));
  assert.ok(tr.length >= 4);
  const counts = new Set(tr.flatMap(b => b.cases.map(c => c.positions.length)));
  for (const k of [0, 1, 2, 3, 4, 5, 6]) assert.ok(counts.has(k), 'caso com ' + k + ' linhas');
});

test('I Ching Cap. 9: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch09');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i09-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['mutavel', 'resultante', 'original', 'trigrama', 'fixa', 'zhu xi', 'convenc']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 9: questões com campo check conferem com o motor', () => {
  const qs = j(ch.questionsFile).questions; const seen = new Set();
  for (const q of qs) if (q.check) {
    const c = q.check, right = q.o[q.a]; seen.add(Object.keys(c)[0]);
    if (c.resulting) assert.equal(right, pt(transformation(c.resulting.of, c.resulting.pos).resulting.number), q.id);
    if (c.trigram) { const t = transformation(c.trigram.of, c.trigram.pos).resulting; assert.equal(right, lab(t[c.trigram.part]), q.id); }
    if (c.count !== undefined) assert.equal(right, `${changingCountWeights()[c.count]}/4096`, q.id);
    if (c.rule) assert.equal(right, RULE_TEXT[zhuXiRule(c.rule.positions).code], q.id);
    assert.equal(new Set(q.o).size, 5, q.id);
  }
  for (const k of ['resulting', 'trigram', 'count', 'rule']) assert.ok(seen.has(k), k);
});

test('I Ching Cap. 9: prática confere com o motor (resultante, trigrama novo e convenção)', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 28);
  const kinds = new Set();
  for (const it of p.items) {
    kinds.add(it.kind); const right = it.o[it.a];
    if (it.kind === 'resulting') assert.equal(right, pt(transformation(it.of, it.positions).resulting.number), it.id);
    else if (it.kind === 'trigram') { const t = transformation(it.of, it.positions); assert.equal(right, lab(t.resulting[it.part]), it.id); assert.ok(t.trigramsChanged[it.part], it.id + ' trigrama muda'); }
    else if (it.kind === 'rule') assert.equal(right, RULE_TEXT[zhuXiRule(it.positions).code], it.id);
    else assert.fail('kind ' + it.kind);
    assert.equal(new Set(it.o).size, 5, it.id);
  }
  for (const k of ['resulting', 'trigram', 'rule']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
