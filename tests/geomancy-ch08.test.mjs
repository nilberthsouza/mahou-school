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
const ch = course.chapters[7];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 8: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch08'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 5); assert.equal(course.chapters[0].status, 'ready');
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 8: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 8: aulas cobrem origem astrológica, as doze casas, casa do consulente e do assunto, oposição, trígono e síntese de estudo', () => {
  const file = j(ch.lessonsFile); const txt = norm(JSON.stringify(file));
  for (const t of ['astrologia', 'signo natural', 'casa do consulente', 'casa do assunto', 'casas opostas', 'trigono', 'sintese de estudo', 'sem comprovacao', 'dinheiro', 'heranca', 'reputacao', 'inimigos secretos', 'casas i a iv', 'mapa das casas', 'divergem']) assert.ok(txt.includes(t), t);
  const blocks = Object.values(file.lessons).flatMap(l => l.blocks);
  const sheets = blocks.filter(b => b.type === 'housesheet');
  const covered = new Set(sheets.flatMap(b => b.houses)); assert.equal(covered.size, 12);
  const kinds = new Set(blocks.filter(b => b.type === 'exercise').map(b => b.ex));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 8: as tabelas das aulas (opostas e trígonos) batem com o motor', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  for (let n = 1; n <= 12; n++) {
    const [a, b] = T.houseTrines(n);
    assert.ok(txt.includes(`["${R[n - 1]}","${R[T.houseOpposite(n) - 1]}","${R[a - 1]} e ${R[b - 1]}"]`), 'casa ' + n);
  }
});

test('Geomancia Cap. 8: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch08');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g08-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 8: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['casa', 'astrologia', 'consulente', 'oposta', 'trigono', 'assunto', 'sintese', 'signo natural', 'dinheiro']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 8: prática de casas, cada resposta conferida com os dados e o motor', () => {
  const p = j(ch.practicalFile); const houses = j('content/data/geomancy-houses.json').houses;
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 20);
  const R = Object.fromEntries(houses.map(h => [h.roman, h])); const lab = h => `Casa ${h.roman} — ${h.name}`;
  const norm2 = s => norm(s);
  const seen = new Set();
  for (const it of p.items) {
    assert.equal(new Set(it.o).size, 5, it.id);
    let m;
    if ((m = it.q.match(/^Assunto da pergunta: (.+)\. Qual casa trata dele\?$/))) {
      seen.add('A'); const found = houses.filter(h => h.themes.some(x => norm2(x) === norm2(m[1])));
      assert.equal(found.length, 1, m[1]); assert.equal(it.o[it.a], lab(found[0]), it.q);
    } else if ((m = it.q.match(/^Qual é a casa oposta à Casa (\w+)\?$/))) {
      seen.add('B'); assert.equal(it.o[it.a], lab(houses[T.houseOpposite(R[m[1]].n) - 1]), it.q);
    } else if ((m = it.q.match(/^Quais casas formam trígono com a Casa (\w+)\?$/))) {
      seen.add('C'); const [a, b] = T.houseTrines(R[m[1]].n); assert.equal(it.o[it.a], `Casas ${houses[a - 1].roman} e ${houses[b - 1].roman}`, it.q);
    } else if ((m = it.q.match(/^Qual é a relação entre a Casa (\w+) e a Casa (\w+)\?$/))) {
      seen.add('D'); assert.equal(it.o[it.a], T.houseRelation(R[m[1]].n, R[m[2]].n).kind, it.q);
    } else if ((m = it.q.match(/^Qual é o signo natural da Casa (\w+)\?$/))) {
      seen.add('E'); assert.equal(it.o[it.a], R[m[1]].sign, it.q);
    } else assert.fail('formato desconhecido: ' + it.q);
  }
  for (const k of ['A', 'B', 'C', 'D', 'E']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
