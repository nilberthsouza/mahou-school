import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[6];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 7: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch07'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 7: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 7: aulas cobrem paridade, combinação, XOR, propriedades, verificação, Juiz e correção de escudos', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['paridade', 'impar', 'combinacao', 'xor', 'comutativa', 'populus', 'associativ', 'binari', 'verificacao', 'conferencia', 'testemunha', 'juiz', 'origem do erro', 'consistente', 'sem comprovacao', 'completar']) assert.ok(txt.includes(t), t);
  const blocks = Object.values(file.lessons).flatMap(l => l.blocks);
  const combos = blocks.filter(b => b.type === 'combine'); assert.ok(combos.length >= 2);
  for (const c of combos) { G.figure(c.a); G.figure(c.b); }
  assert.ok(blocks.filter(b => b.type === 'shield').length >= 2);
  const kinds = new Set(blocks.filter(b => b.type === 'exercise').map(b => b.ex));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 7: os exemplos numéricos das aulas batem com o motor', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.ok(txt.includes('0010, que é Albus')); // Puer ⊕ Via
  assert.equal(G.combine(G.figure('puer'), G.figure('via')).id, 'albus');
  assert.equal(G.combine(G.figure('acquisitio'), G.figure('rubeus')).bits, '0001');
  assert.ok(txt.includes('0101 ⊕ 0100 = 1, Tristitia') || txt.includes('0101 ⊕ 0100 = 0001') || txt.includes('Tristitia'));
});

test('Geomancia Cap. 7: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch07');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g07-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 7: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['paridade', 'xor', 'combin', 'juiz', 'testemunha', 'populus', 'binari', 'sobrinha', 'impar']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 7: prática de operações, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 18);
  const byLa = n => G.FIGURES.find(f => f.la === n);
  const lab = Object.fromEntries(G.SHIELD_POSITIONS.map(x => [x.label, x.id]));
  const seen = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Combine (.+) com (.+)\. Qual é a figura resultante\?$/))) { seen.add('A'); assert.equal(it.o[it.a], G.combine(byLa(m[1]), byLa(m[2])).la, it.q); }
    else if ((m = it.q.match(/^Testemunha Direita: (.+); Testemunha Esquerda: (.+)\. Qual é o Juiz\?$/))) { seen.add('B'); assert.equal(it.o[it.a], G.combine(byLa(m[1]), byLa(m[2])).la, it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Sobrinhas escritas, da 1ª à 4ª: (.+)\. Qual Sobrinha foi escrita errada\?$/))) {
      seen.add('C'); const s = G.shieldFromIds(m[1].split(', ').map(n => byLa(n).id)); const w = m[2].split(', ');
      const bad = [1, 2, 3, 4].filter(k => w[k - 1] !== s.byId['n' + k].la);
      assert.ok(bad.length <= 1); assert.equal(it.o[it.a], bad.length ? `${bad[0]}ª Sobrinha` : 'Nenhuma', it.q);
      const e = G.findShieldErrors({ ...Object.fromEntries(['m1', 'm2', 'm3', 'm4'].map((id, i) => [id, byLa(m[1].split(', ')[i]).id])), n1: byLa(w[0]).id, n2: byLa(w[1]).id });
      assert.equal(e.filter(x => x.kind === 'wrong' && ['n1', 'n2'].includes(x.id)).length, bad.filter(k => k <= 2).length);
    } else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é (?:a|o) (.+)\?$/))) {
      seen.add('E'); const s = G.shieldFromIds(m[1].split(', ').map(n => byLa(n).id)); assert.equal(it.o[it.a], s.byId[lab[m[2]]].la, it.q);
    } else assert.fail('formato desconhecido: ' + it.q);
  }
  for (const k of ['A', 'B', 'C', 'E']) assert.ok(seen.has(k), k);
  assert.ok(p.items.some(it => it.o[it.a] === 'Nenhuma'));
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
