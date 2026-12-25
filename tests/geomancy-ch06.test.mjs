import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[5];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 6: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch06'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 6: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), 'nota ' + k);
});

test('Geomancia Cap. 6: aulas cobrem Mães, Filhas, Sobrinhas, Testemunhas, Juiz, Reconciliador, transposição, paridade e a estrutura de 16 posições', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['maes', 'filhas', 'sobrinhas', 'testemunha direita', 'testemunha esquerda', 'juiz', 'reconciliador', 'transposicao', 'paridade', 'xor', '16 posicoes', 'da direita para a esquerda', 'numero par', 'tradicao adotada', 'sem comprovacao', 'escudo geomantico']) assert.ok(txt.includes(t), t);
  const shields = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'shield'));
  assert.ok(shields.length >= 3);
  for (const s of shields) { assert.equal(s.mothers.length, 4); assert.deepEqual(G.checkShield(G.shieldFromIds(s.mothers)), []); }
  const kinds = new Set(Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 6: o escudo de exemplo das aulas está calculado corretamente', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  const s = G.shieldFromIds(['puer', 'via', 'albus', 'carcer']);
  for (const id of ['d1', 'd2', 'd3', 'n1', 'n2', 'n3', 'rw', 'lw', 'judge', 'reconciler']) assert.ok(txt.includes(s.byId[id].la), id + ' ' + s.byId[id].la);
});

test('Geomancia Cap. 6: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch06');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g06-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 6: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['mae', 'filha', 'sobrinha', 'testemunha', 'juiz', 'reconciliador', 'transposicao', 'paridade', 'posic', 'escudo']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 6: prática de construção do escudo, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 16);
  const byLa = n => G.FIGURES.find(f => f.la === n);
  const lab = Object.fromEntries(G.SHIELD_POSITIONS.map(x => [x.label, x.id]));
  const kinds = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    const m = it.q.match(/^Mães, da 1ª à 4ª: (.+), (.+), (.+), (.+)\. Qual é (?:a|o) (.+)\?$/);
    assert.ok(m, it.q);
    const s = G.shieldFromIds(m.slice(1, 5).map(n => byLa(n).id));
    const id = lab[m[5]]; assert.ok(id, m[5]); kinds.add(G.SHIELD_POSITIONS.find(x => x.id === id).kind);
    assert.equal(it.o[it.a], s.byId[id].la, it.q);
  }
  for (const k of ['daughter', 'niece', 'witness', 'judge', 'reconciler']) assert.ok(kinds.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
