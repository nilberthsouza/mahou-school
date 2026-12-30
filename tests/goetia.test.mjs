import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/goetia.json');
const ready = course.chapters.filter(c => c.status === 'ready');
const CATS = ['Fato histórico', 'Doutrina da tradição', 'Interpretação', 'Prática contemporânea', 'Alegação sem comprovação'];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Goécia: curso de 14 capítulos, contrato válido, capítulos 1 a 11 prontos e o restante planned', () => {
  assert.equal(course.id, 'goetia'); assert.equal(course.chapters.length, 14);
  assert.deepEqual(V.validateCourse(course), []);
  assert.deepEqual(course.chapters.map(c => c.status), [...Array(11).fill('ready'), ...Array(3).fill('planned')]);
  for (const c of course.chapters.filter(c => c.status === 'planned')) assert.deepEqual(c.lessons, [], c.id);
  const t = j('content/tracks/ceremonial-magic.json').courses.find(c => c.id === 'goetia');
  assert.equal(t.status, 'ready');
});

test('Goécia: aulas válidas, 4 exercícios por aula e as cinco naturezas de nota em todas as aulas', () => {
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

test('Goécia: 40 questões por capítulo, únicas, posições equilibradas, sem palavras absolutas na correta', () => {
  for (const ch of ready) {
    const bank = j(ch.questionsFile);
    assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
    assert.equal(bank.questions.length, 40); assert.equal(bank.courseId, 'goetia');
    assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
    for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
    for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  }
});

test('Goécia: práticas de classificação com as cinco categorias e pelo menos 20 itens', () => {
  for (const ch of ready) {
    const p = j(ch.practicalFile); assert.equal(p.kind, 'classify');
    assert.deepEqual(V.validatePractical(p), []); assert.ok(p.items.length >= 20);
    for (const it of p.items) assert.deepEqual(it.o, CATS);
    assert.ok(new Set(p.items.map(i => i.a)).size === 5, 'todas as categorias aparecem');
  }
});

test('Goécia: o conteúdo se declara descritivo e não traz instruções operacionais', () => {
  const txt = norm(ready.map(c => JSON.stringify(j(c.lessonsFile))).join(' '));
  for (const t of ['alegacao sem comprovacao', 'pseudepigraf', 'ars goetia', 'lemegeton']) assert.ok(txt.includes(t), t);
  for (const bad of ['passo a passo','receita de','como evocar','dose de','como fazer um trabalho']) assert.ok(!txt.includes(bad), bad);
});

test('Goécia: imagens do Commons com autoria, licença livre e arquivo existente', async () => {
  const { statSync } = await import('node:fs');
  const d = j('content/data/reference-images-goetia.json');
  assert.ok(d.images.length >= 4);
  for (const i of d.images) {
    for (const k of ['file', 'title', 'author', 'license', 'source', 'caption']) assert.ok(i[k], i.file + k);
    assert.ok(['Domínio público', 'CC BY 4.0'].includes(i.license));
    assert.match(i.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.ok(statSync(new URL(i.file, root)).size > 1000);
  }
});
