import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { analyzeConsultation, ZHUXI_TEXT, wuxingRelation } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[10];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const pt = n => cat.find(h => h.n === n).pt;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ASKS = ['original', 'resulting', 'nuclear', 'rule', 'elements'];
const REL_TEXT = { same: 'Os dois trigramas têm o mesmo elemento', generates: 'O elemento do trigrama superior gera o do inferior', 'generated-by': 'O elemento do trigrama inferior gera o do superior', controls: 'O elemento do trigrama superior controla o do inferior', 'controlled-by': 'O elemento do trigrama inferior controla o do superior' };

test('I Ching Cap. 11: ligado ao curso com 6 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch11'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'));
});

test('I Ching Cap. 11: aulas válidas, objetivos, exercícios obrigatórios, cinco naturezas de nota e três tipos de exercício', () => {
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

test('I Ching Cap. 11: terminologia, blocos de consulta e ressalvas', () => {
  const file = j(ch.lessonsFile); const raw = JSON.stringify(file); const txt = norm(raw);
  for (const t of ['nome', 'julgamento', 'imagem', 'comentarios', 'trigrama superior', 'trigrama inferior', 'linhas mutaveis', 'contextual', 'relacionamentos', 'trabalho', 'estudos', 'decisoes', 'conflitos', 'desenvolvimento pessoal', 'sintese', 'orientac', 'erros comuns', 'literal', 'mesma pergunta', 'original e resultante', 'previsoes', 'certezas', 'sem comprova', 'escolas']) assert.ok(txt.includes(t), t);
  assert.match(raw, /varia/i);
  const cons = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'consultation'));
  assert.ok(cons.length >= 4);
  const counts = new Set(cons.flatMap(b => b.cases.map(c => analyzeConsultation(c.values).counts.changing)));
  for (const k of [0, 1, 2, 3]) assert.ok(counts.has(k), 'caso com ' + k + ' mutáveis');
  assert.ok([...counts].some(k => k >= 4), 'caso com 4 ou mais');
});

test('I Ching Cap. 11: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch11');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i11-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const txt = norm(JSON.stringify(bank.questions));
  for (const t of ['julgamento', 'imagem', 'trigrama', 'mutavel', 'resultante', 'contexto', 'sintese']) assert.ok(txt.includes(t), t);
});

function verify(c, right, id) {
  const a = analyzeConsultation(c.values);
  assert.ok(ASKS.includes(c.ask), id);
  if (c.ask === 'original') assert.equal(right, pt(a.original.number), id);
  if (c.ask === 'resulting') assert.equal(right, pt(a.resulting.number), id);
  if (c.ask === 'nuclear') assert.equal(right, pt(a.nuclear), id);
  if (c.ask === 'rule') assert.equal(right, ZHUXI_TEXT[a.rule.code], id);
  if (c.ask === 'elements') assert.equal(right, REL_TEXT[wuxingRelation(a.elements.upper, a.elements.lower)], id);
}

test('I Ching Cap. 11: questões com campo check conferem com o motor', () => {
  const qs = j(ch.questionsFile).questions; const seen = new Set();
  for (const q of qs) if (q.check) { seen.add(q.check.ask); verify(q.check, q.o[q.a], q.id); assert.equal(new Set(q.o).size, 5, q.id); }
  for (const k of ASKS) assert.ok(seen.has(k), k);
});

test('I Ching Cap. 11: prática de consultas completas confere com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 28);
  const kinds = new Set();
  for (const it of p.items) { assert.ok(it.check, it.id); kinds.add(it.check.ask); verify(it.check, it.o[it.a], it.id); assert.equal(new Set(it.o).size, 5, it.id); }
  for (const k of ['original', 'resulting', 'nuclear', 'rule']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});
