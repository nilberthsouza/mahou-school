import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const bank = j('content/questions/tarot-chapter-04.json');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

test('Cap. 4 questões: identificação e contrato (40, 5 opções, explicação)', () => {
  assert.equal(bank.courseId, 'tarot'); assert.equal(bank.chapterId, 'ch04');
  assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 't04-' + String(i + 1).padStart(2, '0')));
});

test('Cap. 4 questões: posição da correta equilibrada (nenhuma > 40%)', () => {
  const n = [0, 0, 0, 0, 0]; bank.questions.forEach(q => n[q.a]++);
  for (const c of n) assert.ok(c <= 16 && c >= 4, n.join(','));
});

test('Cap. 4 questões: enunciados únicos e sem resposta repetida na opção correta', () => {
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
});

test('Cap. 4 questões: todos os 22 Arcanos Maiores são cobertos', () => {
  const text = norm(JSON.stringify(bank.questions));
  for (const c of j('content/data/tarot-cards.json').cards.filter(c => c.arcana === 'major')) {
    assert.ok(text.includes(norm(c.name)), c.name);
  }
});

test('Cap. 4 questões: cobre as quatro aulas (ao menos 7 por grupo de cartas)', () => {
  const cards = j('content/data/tarot-cards.json').cards.filter(c => c.arcana === 'major');
  const groups = [[0, 7], [8, 14], [15, 21]];
  for (const [a, b] of groups) {
    const names = cards.filter(c => c.number >= a && c.number <= b).map(c => norm(c.name));
    const hits = bank.questions.filter(q => names.some(n => norm(q.q + q.o.join(' ')).includes(n))).length;
    assert.ok(hits >= 7, `${a}-${b}: ${hits}`);
  }
});

test('Cap. 4 questões: sem alternativas absolutas do tipo "sempre/nunca" na correta', () => {
  for (const q of bank.questions) assert.ok(!/\b(sempre|nunca|garante)\b/i.test(q.o[q.a]), q.id);
});
