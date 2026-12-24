import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const exists = p => existsSync(new URL(p, root));

test('AT-CNT-01 cinco trilhas válidas, ids de disciplina únicos', () => {
  const idx = j('content/index.json');
  assert.equal(idx.tracks.length, 5);
  const ids = [];
  for (const t of idx.tracks) {
    const tr = j(`content/tracks/${t}.json`);
    assert.ok(tr.title && tr.courses.length > 0, t);
    for (const c of tr.courses) { assert.ok(['ready', 'planned'].includes(c.status)); ids.push(c.id); }
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes('tarot'));
});

test('AT-CNT-03 78 cartas válidas', () => {
  assert.deepEqual(V.validateCards(j('content/data/tarot-cards.json')), []);
});

const sheetIds = new Set(j('content/data/tarot-major-arcana.json').sheets.map(s => s.id));

test('AT-CNT-02/04 disciplinas ready: arquivos existem e passam na validação', () => {
  const idx = j('content/index.json');
  const ready = [];
  for (const t of idx.tracks) for (const c of j(`content/tracks/${t}.json`).courses) if (c.status === 'ready') ready.push(c.id);
  assert.ok(ready.length >= 1);
  for (const id of ready) {
    assert.ok(exists(`content/courses/${id}.json`), `curso ${id}`);
    const course = j(`content/courses/${id}.json`);
    assert.deepEqual(V.validateCourse(course), []);
    for (const ch of course.chapters.filter(c => c.status === 'ready')) {
      for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(exists(ch[k]), ch[k]);
      assert.deepEqual(V.validateQuestions(j(ch.questionsFile).questions, { min: 40 }), []);
      assert.deepEqual(V.validateLessons(ch, j(ch.lessonsFile), { sheetIds }), []);
      assert.deepEqual(V.validatePractical(j(ch.practicalFile)), []);
    }
  }
});

test('capítulos planned não carregam aulas fictícias', () => {
  const course = j('content/courses/tarot.json');
  for (const ch of course.chapters.filter(c => c.status === 'planned')) assert.equal(ch.lessons.length, 0);
  assert.equal(course.chapters.length, 12);
});

test('prática reading sorteia de um pool de 78 cartas válido', () => {
  assert.deepEqual(V.validatePractical(j('content/practical-exams/tarot-practical-01.json')), []);
});

test('Cap. 2: prática de classificação concorda com o cadastro das 78 cartas', () => {
  const cards = Object.fromEntries(j('content/data/tarot-cards.json').cards.map(c => [c.id, c]));
  const p = j('content/practical-exams/tarot-chapter-02-classify.json');
  const idxOf = c => (c.arcana === 'major' ? 0 : { wands: 1, cups: 2, swords: 3, pentacles: 4 }[c.suit]);
  assert.ok(p.items.length >= p.count);
  for (const it of p.items) {
    assert.ok(cards[it.card], 'carta inexistente ' + it.card);
    assert.equal(it.a, idxOf(cards[it.card]), it.id);
    assert.ok(it.q.includes(cards[it.card].name), `${it.id}: enunciado deve citar "${cards[it.card].name}"`);
  }
});

test('capítulos ready são sequenciais (nenhum ready depois de planned)', () => {
  const ch = j('content/courses/tarot.json').chapters;
  const firstPlanned = ch.findIndex(c => c.status === 'planned');
  assert.ok(ch.slice(firstPlanned).every(c => c.status === 'planned'));
});

test('Cap. 3: prática de sistemas cobre as 5 categorias e usa opções fixas', () => {
  const p = j('content/practical-exams/tarot-chapter-03-classify.json');
  const cats = new Set(p.items.map(i => i.a));
  assert.equal(cats.size, 5, 'cada sistema deve aparecer como resposta ao menos uma vez');
  for (const it of p.items) assert.deepEqual(it.o, p.items[0].o);
  assert.ok(p.items.length >= p.count + 3);
});

test('Content_standards: posição da correta variada em cada banco (nenhuma > 40%)', () => {
  const course = j('content/courses/tarot.json');
  for (const ch of course.chapters.filter(c => c.status === 'ready')) {
    const qs = j(ch.questionsFile).questions;
    for (let k = 0; k < 5; k++) {
      const share = qs.filter(q => q.a === k).length / qs.length;
      assert.ok(share <= 0.4, `${ch.id}: alternativa ${k} correta em ${Math.round(share * 100)}%`);
    }
  }
});
