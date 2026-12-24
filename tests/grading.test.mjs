import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/rng.js';
import * as G from '../js/core/grading.js';

const bank = (n) => Array.from({ length: n }, (_, i) => ({ id: 'q' + i, q: 'Pergunta ' + i, o: ['a', 'b', 'c', 'd', 'e'], a: i % 5, e: 'porque sim' }));

test('AT-EXM-01 prova monta 40 questões × 5 alternativas, sem repetição', () => {
  const ex = G.buildObjectiveExam(bank(50), makeRng(1), 40);
  assert.equal(ex.questions.length, 40);
  assert.equal(new Set(ex.questions.map(q => q.id)).size, 40);
  for (const q of ex.questions) { assert.equal(q.o.length, 5); assert.ok(q.a >= 0 && q.a < 5); }
});

test('banco menor que o exigido lança erro', () => {
  assert.throws(() => G.buildObjectiveExam(bank(39), makeRng(1), 40), /banco/i);
});

test('embaralhamento preserva a alternativa correta', () => {
  const src = [{ id: 'x', q: 'q', o: ['A', 'B', 'C', 'D', 'E'], a: 2, e: 'e' }];
  for (let seed = 1; seed < 30; seed++) {
    const ex = G.buildObjectiveExam(src, makeRng(seed), 1);
    assert.equal(ex.questions[0].o[ex.questions[0].a], 'C');
  }
});

test('AT-EXM-05 mesma semente, mesma prova', () => {
  const a = G.buildObjectiveExam(bank(50), makeRng(7), 40);
  const b = G.buildObjectiveExam(bank(50), makeRng(7), 40);
  assert.deepEqual(a, b);
});

test('AT-EXM-02/03 nota arredondada, em branco = erro, 70 aprova e 69 reprova', () => {
  const ex = G.buildObjectiveExam(bank(10), makeRng(1), 10);
  const ans = (n) => Object.fromEntries(ex.questions.map((q, i) => [q.id, i < n ? q.a : (q.a + 1) % 5]));
  assert.equal(G.gradeObjective(ex, ans(7)).score, 70);
  assert.equal(G.gradeObjective(ex, ans(7)).status, 'passed');
  assert.equal(G.gradeObjective(ex, ans(6)).status, 'failed');
  assert.equal(G.gradeObjective(ex, {}).score, 0);
  const ex3 = G.buildObjectiveExam(bank(3), makeRng(1), 3);
  assert.equal(G.gradeObjective(ex3, { [ex3.questions[0].id]: ex3.questions[0].a }).score, 33);
});

test('69 reprova e 70 aprova (limite exato)', () => {
  assert.equal(G.statusFor(69), 'failed');
  assert.equal(G.statusFor(70), 'passed');
});

// ---------- rubrica reading ----------
const drawn = [
  { card: { name: 'O Louco', kw: { up: ['início', 'espontaneidade', 'risco'], rev: ['imprudência'] } }, reversed: false },
  { card: { name: 'O Mago', kw: { up: ['iniciativa', 'habilidade', 'vontade'], rev: ['manipulação'] } }, reversed: false },
  { card: { name: 'A Torre', kw: { up: ['ruptura', 'revelação', 'colapso'], rev: ['medo'] } }, reversed: false },
  { card: { name: 'A Estrela', kw: { up: ['esperança', 'renovação', 'serenidade'], rev: [] } }, reversed: false },
  { card: { name: 'O Sol', kw: { up: ['alegria', 'vitalidade', 'sucesso'], rev: [] } }, reversed: false },
];
const task = {
  rubric: [
    { id: 'identification', weight: 20 }, { id: 'context', weight: 25 }, { id: 'relation', weight: 25 },
    { id: 'coherence', weight: 20 }, { id: 'synthesis', weight: 10 },
  ],
  positions: ['p1', 'p2', 'p3', 'p4', 'p5'].map(id => ({ id, label: id })),
  contextTerms: ['carreira', 'emprego', 'decisão'],
  relationTerms: ['contrasta', 'reforça', 'em tensão', 'dialoga'],
  narrativeTerms: ['porque', 'portanto', 'assim', 'mas', 'então'],
};
const filler = 'xx '.repeat(14);

test('AT-EXM-04 rubrica soma 100 e resposta vazia reprova', () => {
  assert.equal(task.rubric.reduce((a, c) => a + c.weight, 0), 100);
  const r = G.gradeReading(task, drawn, { positions: {}, synthesis: '' });
  assert.equal(r.score, 0);
  assert.equal(r.status, 'failed');
});

test('AT-EXM-04 resposta mediana fica pendente', () => {
  const positions = {
    p1: 'O início na carreira ' + filler, p2: 'A iniciativa e emprego ' + filler, p3: 'Ruptura na carreira ' + filler,
    p4: 'Esperança no emprego ' + filler, p5: 'Alegria na decisão ' + filler,
  };
  const r = G.gradeReading(task, drawn, { positions, synthesis: '' });
  assert.equal(r.status, 'pending', 'score=' + r.score);
  assert.ok(r.score >= 50 && r.score < 70);
});

test('AT-EXM-04 resposta boa aprova', () => {
  const positions = {
    p1: 'O Louco indica início e espontaneidade na carreira, porque a pessoa deseja uma decisão nova sobre o emprego atual.',
    p2: 'O Mago mostra iniciativa e habilidade como oportunidade; reforça o início do Louco, então há recursos para agir na carreira.',
    p3: 'A Torre sugere ruptura como obstáculo, mas contrasta com a Estrela, pois a decisão de sair do emprego pode gerar colapso de rotinas.',
    p4: 'A Estrela aponta esperança e serenidade, algo não considerado, portanto vale olhar para a renovação além da carreira.',
    p5: 'O Sol traz alegria e vitalidade como tendência; assim a leitura dialoga com a esperança e fecha o ciclo da decisão no emprego.',
  };
  const synthesis = 'Em síntese, o Louco e o Mago mostram que há impulso e habilidade para mudar de emprego; a Torre alerta para uma ruptura, mas a Estrela e o Sol indicam renovação e sucesso, então a decisão tende a ser favorável se for tomada com cuidado, porque o caminho exige preparo e serenidade.';
  const r = G.gradeReading(task, drawn, { positions, synthesis });
  assert.equal(r.status, 'passed', 'score=' + r.score + JSON.stringify(r.criteria));
  assert.equal(r.criteria.reduce((a, c) => a + c.max, 0), 100);
});

test('resposta curtíssima reprova mesmo com palavras-chave', () => {
  const r = G.gradeReading(task, drawn, { positions: { p1: 'início espontaneidade carreira reforça porque' }, synthesis: '' });
  assert.equal(r.status, 'failed');
});

test('drawReadingCards sorteia sem repetir', () => {
  const pool = Array.from({ length: 78 }, (_, i) => ({ id: 'c' + i, name: 'C' + i }));
  const d = G.drawReadingCards(pool, 5, makeRng(3));
  assert.equal(d.length, 5);
  assert.equal(new Set(d.map(x => x.card.id)).size, 5);
});
