import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';


const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[4];
const cat = JSON.parse(readFileSync(new URL('content/data/iching-hexagrams.json', root), 'utf8')).hexagrams;
import { hexagram, hexagramFromLines, relations } from '../js/core/iching.js';
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('I Ching Cap. 5: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch05'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 8);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('I Ching Cap. 5: disciplina marcada ready na trilha, e só os capítulos com conteúdo ready', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'iching');
  assert.equal(entry.status, 'ready'); assert.equal(entry.title, course.title);
  const firstPlanned = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(firstPlanned < 0 ? course.chapters.length : firstPlanned).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('I Ching Cap. 5: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, { hexagramIds: new Set(cat.map(h => h.n)) }), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), 'nota ' + k);
});

test('I Ching Cap. 5: aulas usam a terminologia das relações e dos trigramas, com os três tipos de exercício', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['sequencia','nuclear','complementar','invertid','superior','inferior','linha','hexagrama','king wen','par']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('I Ching Cap. 5: as aulas cobrem os 64 hexagramas, em ordem, oito por aula, e rotulam as fontes', () => {
  const file = j(ch.lessonsFile);
  const lists = Object.keys(file.lessons).sort().map(k => file.lessons[k].blocks.filter(b => b.type === 'hexagramlist').flatMap(b => b.hexagrams));
  assert.equal(lists.length, 8);
  lists.forEach((l, i) => assert.deepEqual(l, Array.from({ length: 8 }, (_, k) => i * 8 + k + 1)));
  const txt = JSON.stringify(file);
  assert.match(txt, /paráfrase/i); assert.match(txt, /sem comprova/i); assert.match(txt, /varia/i);
});

test('I Ching Cap. 5: prática confere com o motor (linhas, trigramas ou relações)', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 24);
  const names = Object.fromEntries(cat.map(h => [h.n, h.pt]));
  const kinds = new Set();
  for (const it of p.items) {
    kinds.add(it.kind);
    const right = it.o[it.a];
    let want;
    if (it.kind === 'lines') want = names[hexagramFromLines(it.lines).number];
    else if (it.kind === 'trigrams') want = names[Object.values(Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, hexagram(i + 1)]))).find(h => h.upper === it.upper && h.lower === it.lower).number];
    else if (it.kind === 'relation') want = names[relations(it.of)[it.rel]];
    else assert.fail('kind ' + it.kind);
    assert.equal(right, want, it.id);
    assert.equal(new Set(it.o).size, 5, it.id + ' opções únicas');
  }
  for (const k of ['lines', 'trigrams', 'relation']) assert.ok(kinds.has(k), k);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
});

test('I Ching Cap. 5: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch05');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i05-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('I Ching Cap. 5: as questões cobrem relações, trigramas e vários hexagramas, e conferem com o motor', () => {
  const bank = j(ch.questionsFile).questions;
  const txt = norm(JSON.stringify(bank));
  for (const t of ['sequencia', 'nuclear', 'complementar', 'invertid', 'superior', 'inferior', 'linha', 'hexagrama', 'king wen']) assert.ok(txt.includes(t), t);
  const names = new Set(cat.map(h => norm(h.pt)));
  const cited = new Set(); for (const h of cat) if (txt.includes(norm(h.pt))) cited.add(h.n);
  assert.ok(cited.size >= 30, 'hexagramas citados: ' + cited.size);
  for (const q of bank) if (q.check) {
    const c = q.check;
    if (c.rel) assert.equal(cat.find(h => h.n === relations(c.of)[c.rel]).pt, q.o[q.a], q.id);
    if (c.part) assert.equal(norm(q.o[q.a]).split(' ')[0], hexagram(c.of)[c.part], q.id);
    if (c.name) assert.equal(cat.find(h => h.n === c.name).pt, q.o[q.a], q.id);
  }
});
