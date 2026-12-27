import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import { gradeGeoLab, GEO_LAB_WEIGHTS, expectedLab } from '../js/core/geomancy-lab.js';
import { renderGeoLabForm, renderGeoLabResult } from '../js/ui/geolabview.js';
import * as V from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const task = j('content/practical-exams/geomancy-chapter-13-lab.json');
const figs = j('content/data/geomancy-figures.json').figures, houses = j('content/data/geomancy-houses.json').houses;
const ctx = { sheets: Object.fromEntries(figs.map(f => [f.id, f])), houses };
const mothers = ['puer', 'via', 'albus', 'carcer'];
const exp = expectedLab(mothers, task.subjectHouse);
const good = () => ({
  question: 'Como posso avaliar a proposta de mudar de área profissional, considerando minha situação atual de trabalho?', subjectHouse: 10, method: 'pontos', mothers,
  shield: { ...exp.shield }, ops: { ...exp.ops }, map: { ...exp.map },
  texts: { symbolic: `O consulente (Casa I) tem ${exp.names.consultant}, com as palavras-chave da figura, e o assunto, na Casa X, tem ${exp.names.subject}. O Juiz, ${exp.names.judge}, resume a consulta. Cada figura traz o seu planeta, o signo e o elemento, e a perfeição entre as casas dá outro ponto de leitura simbólica da proposta profissional.` },
  synthesis: 'A síntese de estudo sugere que a proposta de mudar de área profissional pode trazer movimento e também pontos de atenção, conforme as figuras do consulente e do assunto. É uma hipótese de reflexão, e não é previsão: os autores divergem, outra leitura é possível, e a decisão sobre a carreira continua com a pessoa. Registro a tradição do curso e as ressalvas.',
});

test('rubrica da especificação: pergunta 10, geração 10, escudo 20, operações 15, mapa 15, simbólica 15, síntese 15', () => {
  assert.deepEqual(GEO_LAB_WEIGHTS, { question: 10, generation: 10, shield: 20, operations: 15, map: 15, symbolic: 15, synthesis: 15 });
  assert.equal(Object.values(GEO_LAB_WEIGHTS).reduce((a, b) => a + b), 100);
  assert.deepEqual(V.validatePractical(task), []);
  assert.equal(task.kind, 'geomancy-lab');
});

test('esperado: escudo, operações e mapa conferem com o motor', () => {
  const ch = G.houseChart(G.shieldFromIds(mothers)); const sh = G.shieldFromIds(mothers);
  assert.equal(Object.keys(exp.shield).length, 12);
  assert.equal(exp.shield.judge, ch.judge.id); assert.equal(exp.shield.reconciler, ch.reconciler.id);
  assert.equal(exp.ops.combine, G.combine(ch.houses[0].figure, ch.houses[9].figure).id);
  assert.equal(exp.ops.judgeParity, 'par'); assert.equal(exp.ops.witnessCase, 'outras');
  assert.equal(exp.map.consultant, ch.houses[0].figure.id); assert.equal(exp.map.subject, ch.houses[9].figure.id); assert.equal(exp.map.angularity, 'angular');
  assert.equal(typeof exp.map.perfections, 'number'); assert.ok(sh.byId.m1);
});

test('resposta completa e correta é aprovada, com os sete critérios somando 100', () => {
  const r = gradeGeoLab(task, good(), ctx);
  assert.equal(r.status, 'passed'); assert.ok(r.score >= 90, r.score);
  assert.deepEqual(r.criteria.map(c => c.id), ['question', 'generation', 'shield', 'operations', 'map', 'symbolic', 'synthesis']);
  assert.equal(r.criteria.reduce((a, c) => a + c.max, 0), 100);
});

test('resposta vazia é reprovada com zero em tudo', () => {
  const r = gradeGeoLab(task, { question: '', method: null, mothers: [], shield: {}, ops: {}, map: {}, texts: {}, synthesis: '' }, ctx);
  assert.equal(r.status, 'failed'); assert.equal(r.score, 0); assert.ok(r.tooShort);
});

test('escudo: crédito parcial por posição, e erro derivado não é perdoado', () => {
  const by = r => Object.fromEntries(r.criteria.map(c => [c.id, c]));
  const s = { ...good().shield }; s.d1 = s.d1 === 'via' ? 'populus' : 'via';
  const c = by(gradeGeoLab(task, { ...good(), shield: s }, ctx)).shield; assert.ok(c.earned < 20 && c.earned >= 17, c.earned);
  assert.equal(by(gradeGeoLab(task, { ...good(), shield: {} }, ctx)).shield.earned, 0);
});

test('Mães inválidas zeram geração e dependentes; método válido vale só parte da geração', () => {
  const by = r => Object.fromEntries(r.criteria.map(c => [c.id, c]));
  const r = gradeGeoLab(task, { ...good(), mothers: ['puer', 'via', 'albus'] }, ctx);
  assert.equal(by(r).generation.earned, 3); assert.equal(by(r).shield.earned, 0); assert.equal(by(r).operations.earned, 0); assert.equal(by(r).map.earned, 0);
  assert.equal(by(gradeGeoLab(task, { ...good(), method: 'x' }, ctx)).generation.earned, 7);
});

test('operações e mapa: cada parte vale um terço ou um quarto', () => {
  const by = r => Object.fromEntries(r.criteria.map(c => [c.id, c]));
  const o = by(gradeGeoLab(task, { ...good(), ops: { ...good().ops, combine: exp.ops.combine === 'via' ? 'populus' : 'via' } }, ctx)).operations; assert.equal(o.earned, 10);
  const m = by(gradeGeoLab(task, { ...good(), map: { ...good().map, angularity: 'cadente' } }, ctx)).map; assert.equal(m.earned, 11.3);
  const k = by(gradeGeoLab(task, { ...good(), subjectHouse: 7 }, ctx)); assert.ok(k.question.earned < 10);
});

test('textos: linguagem de certeza e ausência de ressalvas reduzem a síntese; interpretações diferentes passam', () => {
  const by = r => Object.fromEntries(r.criteria.map(c => [c.id, c]));
  const base = by(gradeGeoLab(task, good(), ctx)).synthesis.earned;
  assert.ok(by(gradeGeoLab(task, { ...good(), synthesis: good().synthesis + ' Com certeza vai acontecer como previsto, garantido.' }, ctx)).synthesis.earned < base);
  assert.ok(by(gradeGeoLab(task, { ...good(), synthesis: 'A mudança vai acontecer.' }, ctx)).synthesis.earned < base);
  const alt = { ...good(), texts: { symbolic: `Leio ${exp.names.consultant}, na casa do consulente, como a condição atual, e ${exp.names.subject}, na Casa X, como a carreira; o planeta e o signo de cada figura dão símbolos para pensar a proposta de mudar de área profissional, e o Juiz ${exp.names.judge} funciona como uma testemunha final da leitura.` } };
  assert.equal(gradeGeoLab(task, alt, ctx).status, 'passed');
  assert.ok(by(gradeGeoLab(task, { ...good(), texts: { symbolic: 'Texto solto sem relação com nada, apenas palavras repetidas para completar tamanho e mais nada de útil aqui.' } }, ctx)).symbolic.earned < 6);
});

test('curtas demais são reprovadas mesmo com estrutura perfeita', () => {
  const r = gradeGeoLab(task, { ...good(), texts: { symbolic: 'Figuras.' }, synthesis: 'Pode ser.' }, ctx);
  assert.equal(r.status, 'failed'); assert.ok(r.tooShort);
});

test('interface: formulário e resultado trazem os sete blocos e a conferência', () => {
  const f = renderGeoLabForm(task, ctx);
  for (const id of ['glab-question', 'glab-house', 'glab-cast', 'glab-sh-d1', 'glab-sh-reconciler', 'glab-op-combine', 'glab-op-parity', 'glab-op-witness', 'glab-map-consultant', 'glab-map-angularity', 'glab-map-perf', 'glab-t-symbolic', 'glab-syn']) assert.ok(f.includes(`id="${id}"`), id);
  const r = gradeGeoLab(task, good(), ctx); const h = renderGeoLabResult(r, task, ctx);
  assert.match(h, /Aprovado/); assert.match(h, /Conferência/); assert.match(h, /Resposta de referência/);
});
