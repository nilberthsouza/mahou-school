import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[1];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('I Ching Cap. 2: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch02'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('I Ching Cap. 2: disciplina marcada ready na trilha, e só os capítulos com conteúdo ready', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'iching');
  assert.equal(entry.status, 'ready'); assert.equal(entry.title, course.title);
  const firstPlanned = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(firstPlanned < 0 ? course.chapters.length : firstPlanned).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('I Ching Cap. 2: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('I Ching Cap. 2: aulas cobrem personagens, camadas do texto, Ocidente e há linha do tempo e bibliografia', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['yin','yang','dao','qi','taiji','wuji','xici','laozi','sancai','wuxing','yili','xiangshu','zhou dunyi','mudanca','facilidade','constancia','estacoes','correspondencias','junzi']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('I Ching Cap. 2: conceitos tardios não são projetados sobre o texto antigo', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.match(txt, /n[ãa]o aparece/i);
  assert.match(txt, /Dez Asas/);
  assert.match(txt, /Cinco Fases|Wuxing/);
  assert.ok(!/Yin e yang aparecem no Zhouyi/i.test(txt));
});

test('I Ching Cap. 2: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch02');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i02-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('I Ching Cap. 2: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['yin','yang','dao','qi','taiji','wuji','xici','laozi','sancai','wuxing','yili','xiangshu','zhou dunyi','facilidade','constancia','estacoes','junzi','ciclo']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 2: prática classifica situações em cinco conceitos fixos', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= p.count + 6);
  for (const it of p.items) assert.deepEqual(it.o, p.items[0].o);
  assert.equal(new Set(p.items.map(i => i.a)).size, 5, 'todas as categorias aparecem');
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
  assert.ok(p.items.filter(i => i.a === 3).length >= 2 && p.items.filter(i => i.a === 4).length >= 2);
});
