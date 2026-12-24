// Regras de progressão (Business_rules.md §2). Sem DOM.
import { RULES } from './rules.js';

export const lessonKey = (c, ch, l) => `${c}:${ch}:${l}`;
export const exerciseKey = (c, ch, l, e) => `${c}:${ch}:${l}:${e}`;
export const isLessonDone = (s, c, ch, l) => !!s.lessons[lessonKey(c, ch, l)];

export function canCompleteLesson(state, c, ch, l, requiredExerciseIds = []) {
  const missing = requiredExerciseIds.filter(e => !state.exercises[exerciseKey(c, ch, l, e)]);
  return { ok: missing.length === 0, missing };
}

export function bestResult(state, courseId, chapterId, kind) {
  const list = state.attempts.filter(a => a.courseId === courseId && a.chapterId === chapterId && a.kind === kind);
  const passed = list.some(a => a.status === 'passed');
  const pending = !passed && list.some(a => a.status === 'pending');
  const best = list.reduce((m, a) => Math.max(m, a.score), -1);
  return { attempts: list.length, best: best < 0 ? null : best, passed, pending };
}

export function chapterProgress(course, state, idx) {
  const ch = course.chapters[idx];
  const required = ch.lessons.filter(l => l.required !== false);
  const lessonsDone = required.filter(l => isLessonDone(state, course.id, ch.id, l.id)).length;
  const lessonsComplete = lessonsDone === required.length && required.length > 0;
  const theory = bestResult(state, course.id, ch.id, 'theory');
  const practical = bestResult(state, course.id, ch.id, 'practical');
  const base = { lessonsDone, lessonsTotal: required.length, lessonsComplete, theory, practical };
  if (ch.status !== 'ready') return { ...base, state: 'locked', reason: 'em desenvolvimento' };
  if (idx > 0 && chapterProgress(course, state, idx - 1).state !== 'completed') {
    return { ...base, state: 'locked', reason: 'conclua o capítulo anterior' };
  }
  const completed = lessonsComplete && theory.passed && practical.passed;
  return { ...base, state: completed ? 'completed' : 'in_progress', reason: null };
}

export function canTakeExam(course, state, idx) {
  const p = chapterProgress(course, state, idx);
  if (p.state === 'locked') return { ok: false, reason: p.reason };
  if (!p.lessonsComplete) return { ok: false, reason: 'conclua todas as aulas obrigatórias' };
  return { ok: true, reason: null };
}

export function courseCompleted(course, state) {
  return course.chapters.length > 0 && course.chapters.every((_, i) => chapterProgress(course, state, i).state === 'completed');
}

export function courseProgress(course, state) {
  const total = course.chapters.length;
  const done = course.chapters.filter((_, i) => chapterProgress(course, state, i).state === 'completed').length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

export function isCourseUnlocked(meta, completedCourseIds) {
  if (meta.status !== 'ready') return false;
  return (meta.prerequisites || []).every(id => completedCourseIds.includes(id));
}

export function achievements(state, courses) {
  const passed = state.attempts.some(a => a.status === 'passed' && a.kind !== 'quiz');
  const anyChapter = courses.some(c => c.chapters.some((_, i) => chapterProgress(c, state, i).state === 'completed'));
  const anyCourse = courses.some(c => courseCompleted(c, state));
  return [
    { id: 'first-lesson', title: 'Primeira aula', done: Object.keys(state.lessons).length > 0 },
    { id: 'first-pass', title: 'Primeira avaliação aprovada', done: passed },
    { id: 'first-chapter', title: 'Primeiro capítulo concluído', done: anyChapter },
    { id: 'first-course', title: 'Primeira disciplina concluída', done: anyCourse },
  ];
}

export { RULES };
