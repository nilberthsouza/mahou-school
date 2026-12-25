import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json');
const TITLES = ['História e origens da Geomancia', 'Fundamentos matemáticos e simbólicos', 'As 16 figuras geomânticas', 'Correspondências astrológicas', 'Geração das figuras: métodos de consulta', 'O escudo geomântico', 'As operações geomânticas', 'As doze casas geomânticas', 'O mapa das casas', 'Métodos de interpretação', 'Técnicas avançadas e correspondências', 'Prática supervisionada e estudos de caso', 'Ética, limites e avaliação final'];

test('Geomancia: 13 capítulos na ordem da especificação, contrato válido', () => {
  assert.equal(course.id, 'geomancy'); assert.match(course.title, /Geomancia/);
  assert.equal(course.chapters.length, 13);
  course.chapters.forEach((c, i) => { assert.equal(c.id, 'ch' + String(i + 1).padStart(2, '0')); assert.equal(c.title, TITLES[i]); assert.ok(c.summary && c.summary.length > 20, c.id); });
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia: capítulo sem conteúdo é planned; ready só com aulas e provas', () => {
  for (const c of course.chapters) {
    if (c.status === 'planned') assert.deepEqual(c.lessons, [], c.id);
    else { assert.equal(c.status, 'ready'); for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(c.lessonsFile && c[k], c.id + k); }
  }
  const first = course.chapters.findIndex(c => c.status === 'planned');
  assert.ok(course.chapters.slice(first < 0 ? course.chapters.length : first).every(c => c.status === 'planned'), 'ready deve ser sequencial');
});

test('Geomancia: a trilha só marca a disciplina como ready se houver capítulo ready', () => {
  const t = j('content/tracks/divination.json').courses.find(c => c.id === 'geomancy');
  assert.ok(t);
  const anyReady = course.chapters.some(c => c.status === 'ready');
  assert.equal(t.status === 'ready', anyReady);
});
