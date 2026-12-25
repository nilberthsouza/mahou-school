import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import { hexagram, hexagramFromLines, trigramOf, toBinary, fromBinary, TRIGRAMS } from '../js/core/iching.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[2];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('I Ching Cap. 3: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch03'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('I Ching Cap. 3: disciplina marcada ready na trilha, e só os capítulos com conteúdo ready', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'iching');
  assert.equal(entry.status, 'ready'); assert.equal(entry.title, course.title);
  const firstPlanned = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(firstPlanned < 0 ? course.chapters.length : firstPlanned).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('I Ching Cap. 3: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('I Ching Cap. 3: aulas cobrem personagens, camadas do texto, Ocidente e há linha do tempo e bibliografia', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['linha','trigrama','hexagrama','base','topo','binari','king wen','shao yong','leibniz','inferior','superior','sobreposicao','xugua','fu xi','anacron']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('I Ching Cap. 3: o binário é tratado como leitura moderna, sem anacronismo', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.match(txt, /anacr[ôo]nic/i);
  assert.match(txt, /Leibniz/);
  assert.ok(!/Os chineses inventaram o bin[áa]rio/i.test(txt));
  assert.match(txt, /111000/);
});

test('I Ching Cap. 3: a matemática das aulas confere com o motor', () => {
  assert.equal(2 ** 3, Object.keys(TRIGRAMS).length);
  const seen = new Set();
  for (let n = 1; n <= 64; n++) seen.add(toBinary(hexagram(n).lines));
  assert.equal(seen.size, 64);
  assert.deepEqual(fromBinary(toBinary([1, 1, 1, 0, 0, 0])), [1, 1, 1, 0, 0, 0]);
  assert.equal(hexagramFromLines([1, 1, 1, 0, 0, 0]).number, 11);
  assert.equal(toBinary(hexagram(11).lines), 7);
  assert.equal(toBinary(hexagram(12).lines), 56);
});

test('I Ching Cap. 3: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch03');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i03-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('I Ching Cap. 3: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['linha','trigrama','hexagrama','base','topo','binari','king wen','shao yong','leibniz','inferior','superior','sobreposi','xugua','64']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 3: prática de trigramas confere com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= p.count + 6);
  for (const it of p.items) assert.deepEqual(it.o, p.items[0].o);
  assert.equal(new Set(p.items.map(i => i.a)).size, 5, 'todas as categorias aparecem');
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
  const keys = ['qian', 'kun', 'zhen', 'kan', 'li'];
  for (const it of p.items) {
    const t = it.lines ? trigramOf(it.lines) : hexagram(it.hex)[it.part];
    assert.equal(keys[it.a], t, it.id);
  }
});
