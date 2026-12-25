import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as I from '../js/core/iching.js';
import * as P from '../js/core/progression.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[13];
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const pt = n => cat.find(h => h.n === n).pt;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const REL_TEXT = { same: 'Os dois trigramas têm o mesmo elemento', generates: 'O elemento do trigrama superior gera o do inferior', 'generated-by': 'O elemento do trigrama inferior gera o do superior', controls: 'O elemento do trigrama superior controla o do inferior', 'controlled-by': 'O elemento do trigrama inferior controla o do superior' };
const TOPICS = { history: 4, philosophy: 4, math: 5, trigrams: 4, hexagrams: 8, lines: 3, wings: 2, methods: 3, changing: 3, ethics: 4 };
const LEVELS = { basic: 12, intermediate: 18, advanced: 10 };

test('I Ching Cap. 14: último capítulo ligado ao curso com 6 aulas e três arquivos; todos os 14 ready', () => {
  assert.equal(ch.id, 'ch14'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 6);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
  assert.ok(course.chapters.every(c => c.status === 'ready'));
});

test('I Ching Cap. 14: aulas válidas, objetivos, exercícios obrigatórios, naturezas de nota e tipos de exercício', () => {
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

test('I Ching Cap. 14: ética, limitações, revisão e laboratório cobertos, com as ressalvas exigidas', () => {
  const raw = JSON.stringify(j(ch.lessonsFile)); const txt = norm(raw);
  for (const t of ['consentimento', 'privacidade', 'responsabilidade interpretativa', 'limites da consulta', 'medo', 'dependencia', 'simbolo', 'evidencia', 'determinis', 'medic', 'juridic', 'financeir', 'profecia autorrealizavel', 'efeito forer', 'sem comprova', 'previsao sobrenatural', 'revisao geral', 'laboratorio de consulta e interpretacao', 'rubrica', 'formulacao da pergunta', 'sintese contextualizada', 'interpretacoes fundamentadas', 'historia', 'dez asas', 'escolas', 'linhas mutaveis', 'localstorage']) assert.ok(txt.includes(t), t);
  assert.ok(!/previsão (garantida|certa)/i.test(raw) || /sem comprova/i.test(raw));
});

const TRI_PT = id => tri[id].pt;
function verify(c, q, id) {
  const right = q.o[q.a];
  if (c.tri) return assert.equal(right, TRI_PT(c.tri), id);
  if (c.values) {
    const a = I.analyzeConsultation(c.values);
    if (c.ask === 'original') return assert.equal(right, pt(a.original.number), id);
    if (c.ask === 'resulting') return assert.equal(right, pt(a.resulting.number), id);
    if (c.ask === 'rule') return assert.equal(right, I.ZHUXI_TEXT[a.rule.code], id);
    if (c.ask === 'count') return assert.equal(right, String(a.counts.changing), id);
    assert.fail('ask ' + c.ask);
  }
  const n = c.n; const h = I.hexagram(n); const L = h.lines;
  switch (c.ask) {
    case 'name': return assert.equal(right, pt(n), id);
    case 'number': return assert.equal(right, String(n), id);
    case 'trigrams': return assert.equal(right, `${TRI_PT(h.upper)} sobre ${TRI_PT(h.lower)}`, id);
    case 'pair': return assert.equal(right, pt(I.pairOf(n)), id);
    case 'nuclear': return assert.equal(right, pt(I.hexagramFromLines(I.nuclear(L)).number), id);
    case 'reverse': return assert.equal(right, pt(I.hexagramFromLines(I.reverse(L)).number), id);
    case 'complement': return assert.equal(right, pt(I.hexagramFromLines(I.complement(L)).number), id);
    case 'value': return assert.equal(right, String(I.toBinary(L)), id);
    case 'fuxi': return assert.equal(right, String(I.fuxiPosition(n)), id);
    case 'wuxing': return assert.equal(right, REL_TEXT[I.hexagramElements(n).relation], id);
    default: assert.fail('ask ' + c.ask);
  }
}

test('I Ching Cap. 14: prova teórica final com 40 questões, distribuição da especificação e níveis 30/45/25', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch14');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i14-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  const count = f => bank.questions.reduce((m, q) => ((m[q[f]] = (m[q[f]] || 0) + 1), m), {});
  assert.deepEqual(count('topic'), TOPICS); assert.deepEqual(count('level'), LEVELS);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  assert.ok(bank.questions.filter(q => q.check).length >= 12, 'aplicação conferida pelo motor');
  const applied = bank.questions.filter(q => q.check).length; assert.ok(applied <= 30, 'não só memorização nem só cálculo');
});

test('I Ching Cap. 14: questões com campo check conferem com o motor', () => {
  const qs = j(ch.questionsFile).questions;
  for (const q of qs) if (q.check) { verify(q.check, q, q.id); assert.equal(new Set(q.o).size, 5, q.id); }
});

test('I Ching Cap. 14: prática final é o Laboratório de Consulta e Interpretação, com a rubrica da especificação', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'iching-lab'); assert.match(p.title, /Laboratório de Consulta e Interpretação/);
  assert.deepEqual(V.validatePractical(p), []);
  assert.match(norm(p.scenario), /projeto profissional/); assert.match(norm(p.scenario), /dificuldades/);
  assert.deepEqual(Object.fromEntries(p.rubric.map(r => [r.id, r.weight])), { question: 10, method: 15, construction: 15, changing: 15, texts: 20, relation: 15, synthesis: 10 });
  assert.match(norm(p.referenceNotes), /interpretacoes/); assert.match(norm(p.instructions), /sete etapas|etapas/);
});

test('I Ching Cap. 14: concluir os 14 capítulos conclui a disciplina; sem o 14 ela fica incompleta', () => {
  const state = { lessons: {}, exercises: {}, attempts: [] };
  const finish = c => {
    for (const l of c.lessons) state.lessons[P.lessonKey(course.id, c.id, l.id)] = true;
    for (const kind of ['theory', 'practical']) state.attempts.push({ courseId: course.id, chapterId: c.id, kind, score: 100, status: 'passed' });
  };
  course.chapters.slice(0, 13).forEach(finish);
  assert.equal(P.courseCompleted(course, state), false);
  assert.equal(P.chapterProgress(course, state, 13).state, 'in_progress');
  finish(course.chapters[13]);
  assert.equal(P.courseCompleted(course, state), true);
});
