import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';
import * as A from '../js/core/geomancy-advanced.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[10];
const adv = j('content/data/geomancy-advanced.json');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const byLa = n => G.FIGURES.find(f => f.la === n);
const mk = s => G.houseChart(G.shieldFromIds(s.split(', ').map(n => byLa(n).id)));
const roman = r => ({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 })[r];

test('Geomancia Cap. 11: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch11'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 5);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 11: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile); assert.deepEqual(V.validateLessons(ch, file), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 11: aulas cobrem perfeições, Via Puncti, Testemunhas e Juiz, dignidades e Golden Dawn', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['ocupacao', 'conjuncao', 'mutacao', 'translacao', 'ocupacao de casas', 'via puncti', 'modelo didatico', 'testemunhas iguais', 'populus', 'domicilio', 'exaltacao', 'detrimento', 'queda', 'peregrino', 'golden dawn', '1888', 'sigilo', 'cabala hermetica', 'os autores divergem']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 11: os mapas das aulas bate com o motor (perfeições e Via Puncti)', () => {
  const lessons = j(ch.lessonsFile).lessons;
  const shields = Object.values(lessons).flatMap(l => l.blocks).filter(b => b.type === 'shield');
  assert.ok(shields.length >= 5);
  for (const b of shields) assert.doesNotThrow(() => G.houseChart(G.shieldFromIds(b.mothers)));
  const l1 = lessons.l1.blocks.find(b => b.type === 'shield'); const c = G.houseChart(G.shieldFromIds(l1.mothers));
  assert.equal(A.perfections(c, 1, 7).find(x => x.id === 'ocupação').holds, true);
  const txt = JSON.stringify(lessons.l3);
  const v = A.viaPuncti(G.houseChart(G.shieldFromIds(['puer', 'via', 'albus', 'carcer'])), 1, 10);
  assert.ok(txt.includes(`termina em ${G.FIGURES.find(f => f.id === v.final).la}`));
  const t = lessons.l5.blocks.find(b => b.type === 'table' && b.head[0] === 'Figura');
  const sheets = Object.fromEntries(j('content/data/geomancy-figures.json').figures.map(f => [f.id, f]));
  assert.equal(t.rows.length, 16);
  for (const r of t.rows) { const s = sheets[byLa(r[0]).id]; assert.equal(r[3], A.figureDignity(s, adv).kind, r[0]); assert.equal(r[5], `${s.element}: ${A.elementDirection(s.element, adv)}`); }
});

test('Geomancia Cap. 11: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.chapterId, 'ch11'); assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g11-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 11: questões numéricas conferem com o motor', () => {
  for (const q of j(ch.questionsFile).questions) {
    let m; const ans = q.o[q.a];
    if ((m = q.q.match(/^Mães, da 1ª à 4ª: (.+)\. Quantas das cinco perfeições ocorrem entre a Casa (\w+) e a Casa (\w+)\?$/))) assert.equal(ans, String(A.perfections(mk(m[1]), roman(m[2]), roman(m[3])).filter(x => x.holds).length), q.q);
    else if ((m = q.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual perfeição ocorre entre a Casa (\w+) e a Casa (\w+)\?$/))) {
      const h = A.perfections(mk(m[1]), roman(m[2]), roman(m[3])).filter(x => x.holds); assert.equal(h.length, 1, q.q);
      assert.equal(norm(ans), norm(h[0].title.replace('Perfeição por ', '')), q.q);
    } else if ((m = q.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é a figura final da cadeia do curso, com o assunto na Casa (\w+)\?$/))) {
      assert.equal(ans, G.FIGURES.find(f => f.id === A.viaPuncti(mk(m[1]), 1, roman(m[2])).final).la, q.q);
    } else if ((m = q.q.match(/^Qual é a dignidade de (.+) em (.+)\?$/))) assert.equal(ans, A.dignityOf(m[1], m[2], adv).kind, q.q);
    else if ((m = q.q.match(/^Que dia a tradição associa ao planeta (.+)\?$/))) assert.equal(ans, A.planetDay(m[1], adv), q.q);
  }
});

test('Geomancia Cap. 11: prática, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []); assert.ok(p.items.length >= 20);
  const seen = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id); const ans = it.o[it.a]; let m;
    if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Quantas das cinco perfeições ocorrem entre a Casa I e a Casa (\w+)\?$/))) { seen.add('P'); assert.equal(ans, String(A.perfections(mk(m[1]), 1, roman(m[2])).filter(x => x.holds).length), it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é a figura final da cadeia do curso, com o assunto na Casa (\w+)\?$/))) { seen.add('V'); assert.equal(ans, G.FIGURES.find(f => f.id === A.viaPuncti(mk(m[1]), 1, roman(m[2])).final).la, it.q); }
    else if ((m = it.q.match(/^Qual é a dignidade de (.+) em (.+)\?$/))) { seen.add('D'); assert.equal(ans, A.dignityOf(m[1], m[2], adv).kind, it.q); }
    else if ((m = it.q.match(/^Que dia a tradição associa ao planeta (.+)\?$/))) { seen.add('T'); assert.equal(ans, A.planetDay(m[1], adv), it.q); }
    else if ((m = it.q.match(/^Qual direção a tabela do curso associa ao elemento (.+)\?$/))) { seen.add('E'); assert.equal(ans, A.elementDirection(m[1], adv), it.q); }
    else assert.fail('formato desconhecido: ' + it.q);
  }
  for (const k of ['P', 'V', 'D', 'T', 'E']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
