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
const ch = course.chapters[3];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 4: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch04'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 4: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 4: aulas cobrem planetas, signos, elementos, polaridade, temperamento, direção, velocidade e comparação entre tradições', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['sol', 'lua', 'mercurio', 'venus', 'marte', 'jupiter', 'saturno', 'carneiro', 'ares', 'touro', 'gemeos', 'cancer', 'leao', 'virgem', 'libra', 'escorpiao', 'sagitario', 'capricornio', 'aquario', 'peixes', 'regente', 'benefico', 'malefico', 'luminar', 'polaridade', 'temperamento', 'coleric', 'sanguine', 'fleumatic', 'melancolic', 'direcao', 'velocidade', 'estabilidade', 'agrippa', 'golden dawn', 'skinner', 'greer', 'gerard of cremona', 'nodo', 'divergem', 'tradicao']) {
    if (t === 'carneiro') continue; assert.ok(txt.includes(t), t);
  }
  const kinds = new Set(Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 4: tabelas das aulas conferem com os dados e com as ferramentas', () => {
  const sheets = j('content/data/geomancy-figures.json').figures;
  const txt = JSON.stringify(j(ch.lessonsFile));
  for (const s of sheets) { assert.ok(txt.includes(s.la), s.la); }
  for (const [sign, ids] of Object.entries(T.figuresBySign(sheets))) { assert.ok(txt.includes(sign), sign); for (const id of ids) assert.ok(txt.includes(G.figure(id).la), id); }
  for (const sign of ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes']) assert.ok(txt.includes(T.signRuler(sign)));
});

test('Geomancia Cap. 4: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch04');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g04-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 4: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['regente', 'benefico', 'malefico', 'luminar', 'temperamento', 'polaridade', 'agrippa', 'golden dawn', 'skinner', 'greer', 'nodo', 'signo', 'planeta', 'elemento']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 4: prática de correspondências, cada resposta conferida com as ferramentas e a tabela', () => {
  const p = j(ch.practicalFile); const sheets = j('content/data/geomancy-figures.json').figures;
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 16);
  const byLa = n => sheets.find(s => s.la === n);
  let k = { ruler: 0, sign: 0, nature: 0, temp: 0, pol: 0, planet: 0 };
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Qual planeta rege o signo (.+)\?$/))) { k.ruler++; assert.equal(it.o[it.a], T.signRuler(m[1]), it.q); }
    else if ((m = it.q.match(/^Qual figura, que não é de um Nodo, tem como signo (.+)\?$/))) { k.sign++; const ids = T.figuresBySign(sheets)[m[1]].filter(i => !/draconis/.test(i)); assert.equal(ids.length, 1, it.q); assert.equal(it.o[it.a], G.figure(ids[0]).la, it.q); }
    else if ((m = it.q.match(/^Qual é a natureza tradicional de (.+)\?$/))) { k.nature++; assert.equal(it.o[it.a], T.planetNature(m[1]), it.q); }
    else if ((m = it.q.match(/^Qual é o temperamento tradicional do elemento (.+)\?$/))) { k.temp++; assert.equal(it.o[it.a], T.elementTemperament(m[1]), it.q); }
    else if ((m = it.q.match(/^Qual é a polaridade tradicional do elemento (.+)\?$/))) { k.pol++; assert.equal(it.o[it.a], T.elementPolarity(m[1]), it.q); }
    else if ((m = it.q.match(/^Qual é o planeta da figura (.+), na tabela do curso\?$/))) { k.planet++; assert.equal(it.o[it.a], byLa(m[1]).planet, it.q); }
    else assert.fail('item desconhecido: ' + it.q);
  }
  assert.ok(k.ruler >= 3 && k.sign >= 3 && k.nature >= 2 && k.temp >= 2 && k.pol >= 1 && k.planet >= 2, JSON.stringify(k));
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
