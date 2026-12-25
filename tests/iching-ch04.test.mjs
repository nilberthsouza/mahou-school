import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';


const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/iching.json');
const ch = course.chapters[3];
const trig = JSON.parse(readFileSync(new URL('content/data/iching-trigrams.json', root), 'utf8')).trigrams;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('I Ching Cap. 4: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch04'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('I Ching Cap. 4: disciplina marcada ready na trilha, e só os capítulos com conteúdo ready', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'iching');
  assert.equal(entry.status, 'ready'); assert.equal(entry.title, course.title);
  const firstPlanned = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(firstPlanned < 0 ? course.chapters.length : firstPlanned).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('I Ching Cap. 4: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
  const file = j(ch.lessonsFile);
  assert.deepEqual(V.validateLessons(ch, file, { trigramIds: new Set(trig.map(t => t.id)) }), []);
  const kinds = new Set();
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.equal(bl[0].type, 'h'); assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
  }
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), 'nota ' + k);
});

test('I Ching Cap. 4: aulas cobrem personagens, camadas do texto, Ocidente e há linha do tempo e bibliografia', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['shuogua','daxiang','xiantian','houtian','bagua','qian','kun','zhen','xun','kan','li','gen','dui','familia','animal','direcao']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('I Ching Cap. 4: as aulas incluem a ficha de cada um dos oito trigramas e rotulam as atribuições', () => {
  const file = j(ch.lessonsFile);
  const sheets = Object.values(file.lessons).flatMap(l => l.blocks.filter(b => b.type === 'trigramsheet').map(b => b.trigram));
  assert.equal(new Set(sheets).size, 8); assert.equal(sheets.length, 8);
  const txt = JSON.stringify(file);
  assert.match(txt, /Shuogua/); assert.match(txt, /sem comprova/i); assert.match(txt, /Céu Anterior/); assert.match(txt, /Céu Posterior/);
  assert.ok(!/Fu Xi criou/.test(txt));
});

test('I Ching Cap. 4: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'iching'); assert.equal(bank.chapterId, 'ch04');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'i04-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('I Ching Cap. 4: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['shuogua','daxiang','xiantian','houtian','bagua','qian','kun','zhen','xun','kan','li','gen','dui','familia','animal','direcao']) assert.ok(txt.includes(t), t);
});

test('I Ching Cap. 4: prática "qual trigrama?" confere com os dados', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= 20);
  const by = Object.fromEntries(trig.map(t => [t.id, t]));
  const label = t => `${t.id[0].toUpperCase()}${t.id.slice(1)} (${t.pt})`;
  const fields = new Set();
  for (const it of p.items) {
    assert.ok(by[it.trigram] && it.field && it.value, it.id);
    fields.add(it.field);
    assert.equal(it.o[it.a], label(by[it.trigram]), it.id);
    assert.equal(by[it.trigram][it.field], it.value, it.id + ' valor');
    for (const o of it.o) { const t = trig.find(x => label(x) === o); assert.ok(t, o); if (t.id !== it.trigram) assert.notEqual(t[it.field], it.value, `${it.id} distrator ${t.id}`); }
  }
  for (const f of ['animal', 'body', 'family', 'direction']) assert.ok(fields.has(f), f);
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
  const used = new Set(p.items.map(i => i.trigram)); assert.equal(used.size, 8);
});
