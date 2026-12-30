import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/palmistry.json');
const ready = course.chapters.filter(c => c.status === 'ready');
const CATS = ['Fato histórico ou anatômico', 'Doutrina da tradição', 'Interpretação', 'Prática contemporânea', 'Alegação sem comprovação'];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Quiromancia: curso de 14 capítulos, contrato válido, capítulos 1 a 12 prontos e o restante planned', () => {
  assert.equal(course.id, 'palmistry'); assert.equal(course.chapters.length, 14);
  assert.deepEqual(V.validateCourse(course), []);
  assert.deepEqual(course.chapters.map(c => c.status), [...Array(12).fill('ready'), ...Array(2).fill('planned')]);
  for (const c of course.chapters.filter(c => c.status === 'planned')) assert.deepEqual(c.lessons, [], c.id);
  const t = j('content/tracks/divination.json').courses.find(c => c.id === 'palmistry');
  assert.equal(t.status, 'ready');
});

test('Quiromancia: aulas válidas, 4 exercícios por aula e as cinco naturezas de nota em todas as aulas', () => {
  for (const ch of ready) {
    const file = j(ch.lessonsFile); assert.deepEqual(V.validateLessons(ch, file), []);
    assert.equal(ch.lessons.length, 5);
    for (const l of ch.lessons) {
      const bl = file.lessons[l.id].blocks;
      assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
      assert.equal(bl.filter(b => b.type === 'exercise').length, 4, ch.id + l.id);
      assert.deepEqual([...new Set(bl.filter(b => b.type === 'note').map(b => b.kind))].sort(), ['claim', 'doctrine', 'fact', 'interpretation', 'practice'], ch.id + l.id);
    }
  }
});

test('Quiromancia: 40 questões por capítulo, únicas, posições equilibradas, sem palavras absolutas na correta', () => {
  for (const ch of ready) {
    const bank = j(ch.questionsFile);
    assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
    assert.equal(bank.questions.length, 40); assert.equal(bank.courseId, 'palmistry');
    assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
    for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
    for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  }
});

test('Quiromancia: práticas de classificação com as cinco categorias e pelo menos 20 itens', () => {
  for (const ch of ready) {
    const p = j(ch.practicalFile); assert.equal(p.kind, 'classify');
    assert.deepEqual(V.validatePractical(p), []); assert.ok(p.items.length >= 20);
    for (const it of p.items) assert.deepEqual(it.o, CATS);
    assert.ok(new Set(p.items.map(i => i.a)).size === 5, 'todas as categorias aparecem');
  }
});

test('Quiromancia: o conteúdo separa anatomia, tradição e interpretação e não traz diagnóstico ou previsão', () => {
  const txt = norm(ready.map(c => JSON.stringify(j(c.lessonsFile))).join(' '));
  for (const t of ['alegacao sem comprovacao', 'anatomia', 'fisiognomonia', 'consentimento']) assert.ok(txt.includes(t), t);
  for (const bad of ['diagnostique','preveja a morte','receita de']) assert.ok(!txt.includes(bad), bad);
});

