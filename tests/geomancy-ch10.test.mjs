import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';
import * as T from '../js/core/geomancy-tools.js';
import * as RD from '../js/core/geomancy-reading.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[9];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 10: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch10'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 10: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 10: aulas cobrem Mães, Testemunhas, Juiz, casas, cinco métodos e seis erros comuns', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['condicao do consulente', 'testemunha direita', 'testemunha esquerda', 'juiz', 'sintese da consulta', 'resultado tradicional', 'coerencia', 'significadores', 'leitura temporal', 'astrologica', 'contextual', 'simbolica', 'estrutural', 'sem comprovacao', 'linguagem de possibilidade', 'declarar a tradicao']) assert.ok(txt.includes(t), t);
  for (const e of RD.COMMON_ERRORS) assert.ok(txt.includes(norm(e.title)), e.id);
  const blocks = Object.values(file.lessons).flatMap(l => l.blocks);
  const reads = blocks.filter(b => b.type === 'reading'); assert.ok(reads.length >= 2);
  const sheets = Object.fromEntries(j('content/data/geomancy-figures.json').figures.map(f => [f.id, f])); const houses = j('content/data/geomancy-houses.json').houses;
  for (const r of reads) { const x = RD.interpretConsultation(G.houseChart(G.shieldFromIds(r.mothers)), sheets, houses, r); assert.equal(x.judge.even, true); }
  const kinds = new Set(blocks.filter(b => b.type === 'exercise').map(b => b.ex));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 10: o exemplo numérico das aulas bate com o motor', () => {
  const c = G.houseChart(G.shieldFromIds(['puer', 'via', 'albus', 'carcer']));
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.ok(txt.includes(`A combinação delas é ${G.combine(c.rw, c.lw).la}`));
  assert.ok(txt.includes(`o Juiz é ${c.judge.la}`));
  assert.ok(txt.includes(`é ${G.figureRelation(c.judge, c.houses[0].figure).kind}`));
});

test('Geomancia Cap. 10: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch10');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g10-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 10: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['juiz', 'testemunha', 'tendencia', 'elemento', 'metodo', 'erro', 'tradicao', 'certeza', 'possibilidade', 'mae']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 10: prática de interpretação, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile); const sheets = Object.fromEntries(j('content/data/geomancy-figures.json').figures.map(f => [f.id, f]));
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 18);
  const byLa = n => G.FIGURES.find(f => f.la === n); const sheetByLa = n => sheets[byLa(n).id];
  const mk = s => G.houseChart(G.shieldFromIds(s.split(', ').map(n => byLa(n).id)));
  const scen = [['não registra a pergunta', 'ignorar-pergunta', { question: '', subjectHouse: 0 }], ['só a figura da Casa I', 'figuras-isoladas', { layersRead: ['maes'] }], ['como se fosse a Testemunha', 'confundir-testemunhas-juiz', { layersRead: ['maes', 'juiz', 'casas'] }], ['nunca diz em que casa', 'ignorar-casas', { layersRead: ['maes', 'testemunhas', 'juiz'] }], ['sem citar tradição', 'significado-universal', { tradition: '' }], ['certamente vai acontecer', 'tratar-como-certeza', { conclusion: 'Certamente vai acontecer.' }]];
  const good = { question: 'Pergunta de teste longa', subjectHouse: 5, tradition: 'x', layersRead: ['maes', 'testemunhas', 'juiz', 'casas'], conclusion: 'A leitura sugere atenção.' };
  const seen = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id); const ans = it.o[it.a]; let m;
    if ((m = it.q.match(/^Testemunha Direita: (.+); Testemunha Esquerda: (.+)\. Qual é o Juiz\?$/))) { seen.add('A'); assert.equal(ans, G.combine(byLa(m[1]), byLa(m[2])).la, it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é a relação entre o Juiz e a figura da Casa I\?$/))) { seen.add('B'); const c = mk(m[1]); assert.equal(ans, G.figureRelation(c.judge, c.houses[0].figure).kind, it.q); }
    else if ((m = it.q.match(/^Qual é a tendência de (.+) segundo as fichas\?$/))) { seen.add('C'); assert.equal(ans, sheetByLa(m[1]).tendency, it.q); }
    else if ((m = it.q.match(/^Qual é o elemento de (.+) segundo as fichas\?$/))) { seen.add('D'); assert.equal(ans, sheetByLa(m[1]).element, it.q); }
    else if ((m = it.q.match(/^Cenário: (.+) Qual é o erro comum\?$/))) {
      seen.add('E'); const s = scen.find(x => m[1].includes(x[0])); assert.ok(s, m[1]);
      const ids = RD.auditReading({ ...good, ...s[2] }).map(i => i.id); assert.deepEqual(ids.includes(s[1]), true, s[1]);
      assert.equal(ans, RD.COMMON_ERRORS.find(e => e.id === s[1]).title, it.q);
    } else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual é (?:a|o) (Testemunha Direita|Testemunha Esquerda|Juiz)\?$/))) {
      seen.add('F'); const c = mk(m[1]); const f = { 'Testemunha Direita': c.rw, 'Testemunha Esquerda': c.lw, Juiz: c.judge }[m[2]]; assert.equal(ans, f.la, it.q);
    } else assert.fail('formato desconhecido: ' + it.q);
  }
  for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
