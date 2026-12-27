import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';
import * as T from '../js/core/geomancy-tools.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[8];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 9: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch09'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 9: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 9: aulas cobrem construção, leitura, angularidade, oposição, trígono, significadores, repetição, contradição e tendência', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['mapa das casas', 'transferencia', 'angulares', 'sucedentes', 'cadentes', 'casas opostas', 'trigono', 'significador', 'repeticoes', 'contradic', 'tendenc', 'invertida', 'reversa', 'sem comprovacao', 'antes de olhar as figuras', 'testemunha', 'juiz']) assert.ok(txt.includes(t.replace('transferencia', 'distribui')), t);
  const blocks = Object.values(file.lessons).flatMap(l => l.blocks);
  const charts = blocks.filter(b => b.type === 'housechart'); assert.ok(charts.length >= 4);
  for (const c of charts) { assert.equal(c.mothers.length, 4); assert.equal(G.houseChart(G.shieldFromIds(c.mothers)).houses.length, 12); }
  const kinds = new Set(blocks.filter(b => b.type === 'exercise').map(b => b.ex));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 9: a tabela de leitura das aulas bate com o mapa calculado pelo motor', () => {
  const houses = j('content/data/geomancy-houses.json').houses;
  const c = G.houseChart(G.shieldFromIds(['puer', 'via', 'albus', 'carcer']));
  const txt = JSON.stringify(j(ch.lessonsFile));
  for (const h of c.houses) assert.ok(txt.includes(`["Casa ${houses[h.n - 1].roman}","${houses[h.n - 1].name}","${h.figure.la}"]`), 'casa ' + h.n);
  const c2 = G.houseChart(G.shieldFromIds(['acquisitio', 'laetitia', 'rubeus', 'populus']));
  for (const h of c2.houses) assert.ok(txt.includes(`["Casa ${houses[h.n - 1].roman}","${c.houses[h.n - 1].figure.la}","${h.figure.la}"]`), 'comparação ' + h.n);
});

test('Geomancia Cap. 9: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch09');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g09-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 9: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['casa', 'mapa', 'angular', 'sucedente', 'cadente', 'significador', 'combinacao', 'repet', 'mae', 'filha', 'sobrinha']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 9: prática de mapas, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile); const houses = j('content/data/geomancy-houses.json').houses;
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 20);
  const R = Object.fromEntries(houses.map(h => [h.roman, h.n])); const byLa = n => G.FIGURES.find(f => f.la === n);
  const mk = s => G.houseChart(G.shieldFromIds(s.split(', ').map(n => byLa(n).id)));
  const seen = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id); const ans = it.o[it.a]; let m;
    if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual figura fica na Casa (\w+)\?$/))) { seen.add('A'); assert.equal(ans, mk(m[1]).houses[R[m[2]] - 1].figure.la, it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Em qual casa está (.+)\?$/))) { seen.add('B'); const c = mk(m[1]); const hs = c.houses.filter(h => h.figure.la === m[2]); assert.equal(hs.length, 1, it.q); assert.equal(ans, `Casa ${houses[hs[0].n - 1].roman}`, it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual figura resulta da combinação das figuras das Casas (\w+) e (\w+)\?$/))) { seen.add('C'); const c = mk(m[1]); assert.equal(ans, G.combine(c.houses[R[m[2]] - 1].figure, c.houses[R[m[3]] - 1].figure).la, it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Quantas vezes (.+) aparece nas doze casas\?$/))) { seen.add('D'); assert.equal(ans, String(mk(m[1]).houses.filter(h => h.figure.la === m[2]).length), it.q); }
    else if ((m = it.q.match(/^Em qual grupo está a Casa (\w+)\?$/))) { seen.add('E'); assert.equal(ans, G.houseAngularity(R[m[1]]), it.q); }
    else if ((m = it.q.match(/^Mães, da 1ª à 4ª: (.+)\. Qual figura está na casa oposta à Casa (\w+)\?$/))) { seen.add('F'); assert.equal(ans, mk(m[1]).houses[T.houseOpposite(R[m[2]]) - 1].figure.la, it.q); }
    else assert.fail('formato desconhecido: ' + it.q);
  }
  for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
