import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const ch = course.chapters[0];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Geomancia Cap. 1: ligado ao curso com 4 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch01'); assert.equal(ch.status, 'ready');
  assert.equal(ch.lessons.length, 4);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 1: disciplina marcada ready na trilha, e só os capítulos com conteúdo ready', () => {
  const entry = j('content/tracks/divination.json').courses.find(c => c.id === 'geomancy');
  assert.equal(entry.status, 'ready'); assert.equal(entry.title, course.title);
  const firstPlanned = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(firstPlanned < 0 ? course.chapters.length : firstPlanned).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('Geomancia Cap. 1: aulas válidas, com objetivos, exercícios obrigatórios e as cinco naturezas de nota', () => {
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

test('Geomancia Cap. 1: aulas cobrem etimologia, origens árabes, Europa, Renascimento e ocultismo moderno, com linha do tempo e bibliografia', () => {
  const txt = norm(JSON.stringify(j(ch.lessonsFile)));
  for (const t of ['geomanteia', 'raml', 'al-raml', 'khatt al-raml', 'ciencia da areia', 'feng shui', 'mundo islamico', 'astrologia', 'manuscritos', 'peninsula iberica', 'seculos xii e xiii', 'hugh of santalla', 'gerard of cremona', 'agrippa', 'cattan', 'heydon', 'golden dawn', 'cabala hermetica', 'skinner', 'greer', 'linha do tempo', 'bibliografia', 'sikidy']) assert.ok(txt.includes(t), t);
  const kinds = new Set(Object.values(j(ch.lessonsFile).lessons).flatMap(l => l.blocks.filter(b => b.type === 'exercise').map(b => b.ex)));
  for (const k of ['mcq', 'match', 'order']) assert.ok(kinds.has(k), k);
});

test('Geomancia Cap. 1: lenda e história são rotuladas, e a geomancia divinatória não se confunde com o feng shui', () => {
  const txt = JSON.stringify(j(ch.lessonsFile));
  assert.match(txt, /tradi[çc][ãa]o/i); assert.match(txt, /lend[aá]ri/i); assert.match(txt, /debat/i);
  assert.ok(!/Idris criou|Hermes criou|Tumtum criou|Agrippa escreveu a Geomantia/.test(txt));
  assert.match(txt, /feng shui[^"]{0,200}(outra|diferente|n[ãa]o se confunde|distint)/i);
  assert.match(txt, /sem comprova/i);
});

test('Geomancia Cap. 1: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.courseId, 'geomancy'); assert.equal(bank.chapterId, 'ch01');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g01-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

test('Geomancia Cap. 1: as questões cobrem os assuntos do capítulo', () => {
  const txt = norm(JSON.stringify(j(ch.questionsFile).questions));
  for (const t of ['geomanteia', 'raml', 'khatt', 'areia', 'arabe', 'xii', 'latim', 'hugh of santalla', 'gerard of cremona', 'agrippa', 'cattan', 'heydon', 'golden dawn', 'skinner', 'greer', 'feng shui', 'astrologia', 'manuscrito']) assert.ok(txt.includes(t), t);
});

test('Geomancia Cap. 1: prática classifica afirmações em cinco categorias fixas, sem tornar lenda em fato', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10);
  assert.deepEqual(V.validatePractical(p), []);
  assert.ok(p.items.length >= p.count + 6);
  for (const it of p.items) assert.deepEqual(it.o, p.items[0].o);
  assert.equal(new Set(p.items.map(i => i.a)).size, 5, 'todas as categorias aparecem');
  for (let k = 0; k < 5; k++) assert.ok(p.items.filter(i => i.a === k).length / p.items.length <= 0.4);
  const legend = p.items.filter(i => /teria|segundo a tradi[çc][ãa]o/i.test(i.q));
  assert.ok(legend.length >= 3 && legend.every(i => i.a === 1), 'atribuições "teria" devem ser lendárias');
});
