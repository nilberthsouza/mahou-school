import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json'); const ch = course.chapters[12];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 13: ligado ao curso; todos os 13 capítulos prontos; prática é o laboratório', () => {
  assert.equal(ch.id, 'ch13'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 5);
  assert.equal(ch.practicalFile, 'content/practical-exams/geomancy-chapter-13-lab.json');
  assert.deepEqual(V.validateCourse(course), []);
  assert.equal(course.chapters.length, 13); assert.ok(course.chapters.every(c => c.status === 'ready'));
});

test('Geomancia Cap. 13: aulas válidas, com as cinco naturezas de nota, ética, limitações e revisão', () => {
  const file = j(ch.lessonsFile); assert.deepEqual(V.validateLessons(ch, file), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), k);
  const txt = norm(JSON.stringify(file));
  for (const t of ['consentimento', 'privacidade', 'responsabilidade interpretativa', 'limites da consulta', 'nao inducao de medo', 'nao criacao de dependencia', 'determinismo', 'comprovacao cientifica', 'medic', 'juridic', 'financeir', 'historia', 'matematica', 'dezesseis figuras', 'correspondencias', 'escudo', 'operacoes', 'doze casas', 'mapa', 'tecnicas avancadas', 'interpretacao', 'prova teorica', 'laboratorio de construcao e interpretacao geomantica', '70%', 'geomancia — a ciencia das figuras']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 13: a revisão cita figuras e códigos que batem com o motor', () => {
  const l3 = j(ch.lessonsFile).lessons.l3.blocks; const t = l3.find(b => b.type === 'table' && b.head[0] === 'Figura');
  assert.equal(t.rows.length, 16);
  for (const r of t.rows) { const f = G.FIGURES.find(x => x.la === r[0]); assert.equal(r[1], f.bits, r[0]); }
  const l4 = JSON.stringify(j(ch.lessonsFile).lessons.l4); const c = G.houseChart(G.shieldFromIds(['puer', 'via', 'albus', 'carcer']));
  assert.ok(l4.includes(`a 1ª Filha é ${c.houses[4].figure.la}`)); assert.ok(l4.includes(`o Juiz é ${c.judge.la}`));
  assert.ok(l4.includes(`dão ${G.combine(c.houses[0].figure, c.houses[9].figure).la}`));
});

test('Geomancia Cap. 13: 40 questões válidas, únicas, posições equilibradas, cobrindo os 11 temas da especificação', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.chapterId, 'ch13'); assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g13-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
  const T = {
    historia: /raml|termo geomancia|idris|passou do arabe/, matematica: /figuras geomanticas diferentes|codigo binario|0000|combinar puer e via/,
    figuras: /ficha do curso|tendencia|invertida|reversa/, corresp: /dignidade|que dia|direcao/, metodos: /pontos em papel|bits aleatorios|mesma semente/,
    escudo: /posicoes tem o escudo|derivadas as filhas|1ª filha|formadas as sobrinhas|juiz resume/, operacoes: /linha impar|linha par|com ela mesma/, casas: /assunto da casa|casas angulares|casa oposta/,
    mapa: /ficam as quatro filhas|fica na casa x|significador/, interp: /perfeicao por ocupacao|testemunhas sao a mesma|erro comum/, etica: /outra pessoa|diagnostico/ };
  const counts = { historia: 4, matematica: 4, figuras: 6, corresp: 3, metodos: 3, escudo: 5, operacoes: 3, casas: 4, mapa: 3, interp: 3, etica: 2 };
  const qs = bank.questions.map(q => norm(q.q));
  const used = new Set();
  for (const [k, n] of Object.entries(counts)) {
    const m = qs.map((s, i) => [s, i]).filter(([s, i]) => !used.has(i) && T[k].test(s)); assert.ok(m.length >= n, `${k}: ${m.length} < ${n}`);
    m.slice(0, n).forEach(([, i]) => used.add(i));
  }
  assert.equal(used.size, 40);
});

test('Geomancia Cap. 13: questões numéricas conferem com o motor', () => {
  const byLa = n => G.FIGURES.find(f => f.la === n);
  for (const q of j(ch.questionsFile).questions) {
    let m; const ans = q.o[q.a];
    if ((m = q.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é a 1ª Filha\?$/))) assert.equal(ans, G.houseChart(G.shieldFromIds(m[1].split(', ').map(n => byLa(n).id))).houses[4].figure.la);
    else if ((m = q.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual figura fica na Casa X\?$/))) assert.equal(ans, G.houseChart(G.shieldFromIds(m[1].split(', ').map(n => byLa(n).id))).houses[9].figure.la);
    else if ((m = q.q.match(/^Qual figura resulta de combinar (\w+) e (\w+)\?$/))) assert.equal(ans, G.combine(byLa(m[1]), byLa(m[2])).la);
  }
});

test('Geomancia Cap. 13: prova prática é o laboratório, válida e com a rubrica da especificação', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'geomancy-lab'); assert.deepEqual(V.validatePractical(p), []);
  assert.deepEqual(p.rubric.map(r => [r.id, r.weight]), [['question', 10], ['generation', 10], ['shield', 20], ['operations', 15], ['map', 15], ['symbolic', 15], ['synthesis', 15]]);
  assert.match(p.title, /Laboratório de Construção e Interpretação Geomântica/);
});
