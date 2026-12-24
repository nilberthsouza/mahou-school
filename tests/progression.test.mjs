import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../js/core/storage.js';
import * as P from '../js/core/progression.js';

const course = {
  id: 'c', chapters: [
    { id: 'ch1', status: 'ready', lessons: [{ id: 'a', required: true }, { id: 'b', required: true }, { id: 'opt', required: false }] },
    { id: 'ch2', status: 'ready', lessons: [{ id: 'a', required: true }] },
    { id: 'ch3', status: 'planned', lessons: [] },
  ],
};
const done = (s, ch, l) => { s.lessons[P.lessonKey('c', ch, l)] = { at: 1 }; };
const att = (s, ch, kind, score) => s.attempts.push({ id: Math.random() + '', courseId: 'c', chapterId: ch, kind, score, status: score >= 70 ? 'passed' : 'failed', at: 1 });

test('AT-PRG-01 cap. 1 em andamento, cap. 2 bloqueado', () => {
  const s = defaultState();
  assert.equal(P.chapterProgress(course, s, 0).state, 'in_progress');
  assert.equal(P.chapterProgress(course, s, 1).state, 'locked');
});

test('AT-PRG-02 provas indisponíveis com aula obrigatória pendente', () => {
  const s = defaultState();
  done(s, 'ch1', 'a');
  assert.equal(P.canTakeExam(course, s, 0).ok, false);
  done(s, 'ch1', 'b'); // opcional não é exigida
  assert.equal(P.canTakeExam(course, s, 0).ok, true);
});

test('AT-PRG-03 só teórica aprovada mantém em andamento e bloqueia o próximo', () => {
  const s = defaultState();
  done(s, 'ch1', 'a'); done(s, 'ch1', 'b'); att(s, 'ch1', 'theory', 90);
  assert.equal(P.chapterProgress(course, s, 0).state, 'in_progress');
  assert.equal(P.chapterProgress(course, s, 1).state, 'locked');
});

test('AT-PRG-04 teórica e prática aprovadas concluem e desbloqueiam', () => {
  const s = defaultState();
  done(s, 'ch1', 'a'); done(s, 'ch1', 'b'); att(s, 'ch1', 'theory', 70); att(s, 'ch1', 'practical', 100);
  assert.equal(P.chapterProgress(course, s, 0).state, 'completed');
  assert.equal(P.chapterProgress(course, s, 1).state, 'in_progress');
});

test('AT-PRG-05 reprovação posterior não revoga aprovação', () => {
  const s = defaultState();
  done(s, 'ch1', 'a'); done(s, 'ch1', 'b'); att(s, 'ch1', 'theory', 80); att(s, 'ch1', 'practical', 80); att(s, 'ch1', 'theory', 10);
  assert.equal(P.chapterProgress(course, s, 0).state, 'completed');
  assert.equal(P.chapterProgress(course, s, 0).theory.attempts, 2);
});

test('AT-PRG-06 capítulo planned fica bloqueado com motivo', () => {
  const s = defaultState();
  done(s, 'ch1', 'a'); done(s, 'ch1', 'b'); att(s, 'ch1', 'theory', 90); att(s, 'ch1', 'practical', 90);
  done(s, 'ch2', 'a'); att(s, 'ch2', 'theory', 90); att(s, 'ch2', 'practical', 90);
  const p = P.chapterProgress(course, s, 2);
  assert.equal(p.state, 'locked');
  assert.match(p.reason, /desenvolvimento/);
});

test('pendente não conta como aprovação', () => {
  const s = defaultState();
  done(s, 'ch1', 'a'); done(s, 'ch1', 'b'); att(s, 'ch1', 'theory', 90);
  s.attempts.push({ id: 'p', courseId: 'c', chapterId: 'ch1', kind: 'practical', score: 60, status: 'pending', at: 1 });
  const p = P.chapterProgress(course, s, 0);
  assert.equal(p.state, 'in_progress');
  assert.equal(p.practical.pending, true);
});

test('AT-PRG-07 pré-requisito de disciplina', () => {
  assert.equal(P.isCourseUnlocked({ status: 'ready', prerequisites: [] }, []), true);
  assert.equal(P.isCourseUnlocked({ status: 'ready', prerequisites: ['x'] }, []), false);
  assert.equal(P.isCourseUnlocked({ status: 'ready', prerequisites: ['x'] }, ['x']), true);
  assert.equal(P.isCourseUnlocked({ status: 'planned', prerequisites: [] }, []), false);
});

test('AT-PRG-08 aula não conclui com exercício obrigatório pendente', () => {
  const s = defaultState();
  assert.equal(P.canCompleteLesson(s, 'c', 'ch1', 'a', ['e1', 'e2']).ok, false);
  s.exercises[P.exerciseKey('c', 'ch1', 'a', 'e1')] = { at: 1 };
  assert.deepEqual(P.canCompleteLesson(s, 'c', 'ch1', 'a', ['e1', 'e2']).missing, ['e2']);
  s.exercises[P.exerciseKey('c', 'ch1', 'a', 'e2')] = { at: 1 };
  assert.equal(P.canCompleteLesson(s, 'c', 'ch1', 'a', ['e1', 'e2']).ok, true);
});

test('courseCompleted exige todos os capítulos concluídos', () => {
  const c2 = { id: 'c', chapters: course.chapters.slice(0, 2) };
  const s = defaultState();
  for (const ch of ['ch1', 'ch2']) { done(s, ch, 'a'); att(s, ch, 'theory', 80); att(s, ch, 'practical', 80); }
  done(s, 'ch1', 'b');
  assert.equal(P.courseCompleted(c2, s), true);
});
