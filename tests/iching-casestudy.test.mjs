import test from 'node:test';
import assert from 'node:assert/strict';
import { diaryIssues, DIARY_ISSUE_TEXT } from '../js/core/diary.js';
import { renderCaseStudy, renderDiaryEntry } from '../js/ui/casestudy.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';
import { ZHUXI_TEXT } from '../js/core/iching.js';

const ok = { date: '2026-12-25', question: 'Como organizar meus estudos neste semestre?', method: 'coins', values: [7, 8, 8, 7, 7, 8], initial: 'Leitura inicial: tema de organização e paciência.', later: '', reflection: '' };

test('diário: entrada completa não tem problemas; sem acontecimento posterior não exige reflexão', () => {
  assert.deepEqual(diaryIssues(ok), []);
  assert.deepEqual(diaryIssues({ ...ok, later: 'Consegui terminar o plano.', reflection: 'Pode ser coincidência; guardo a nota sem tirar conclusão.' }), []);
});

test('diário: detecta campos faltantes, valores e método inválidos, data impossível', () => {
  assert.deepEqual(diaryIssues({ ...ok, date: '' }), ['missing-date']);
  assert.deepEqual(diaryIssues({ ...ok, date: '2026-13-40' }), ['missing-date']);
  assert.deepEqual(diaryIssues({ ...ok, question: '  ' }), ['missing-question']);
  assert.deepEqual(diaryIssues({ ...ok, method: 'dados' }), ['invalid-method']);
  assert.deepEqual(diaryIssues({ ...ok, values: [7, 7, 7] }), ['invalid-values']);
  assert.deepEqual(diaryIssues({ ...ok, values: [7, 7, 7, 7, 7, 5] }), ['invalid-values']);
  assert.deepEqual(diaryIssues({ ...ok, initial: '' }), ['missing-initial']);
});

test('diário: acontecimento sem reflexão crítica e alegação de capacidade preditiva', () => {
  assert.deepEqual(diaryIssues({ ...ok, later: 'Consegui terminar o plano.', reflection: '' }), ['later-without-reflection']);
  const claim = diaryIssues({ ...ok, later: 'Deu certo.', reflection: 'A consulta previu o resultado e comprovou minha intuição.' });
  assert.deepEqual(claim, ['prediction-claim']);
  assert.deepEqual(diaryIssues({ ...ok, later: 'Deu certo.', reflection: 'Pode ter sido coincidência; sem comprovação de efeito.' }), []);
  for (const c of Object.keys(DIARY_ISSUE_TEXT)) assert.ok(DIARY_ISSUE_TEXT[c].length > 10, c);
  assert.equal(Object.keys(DIARY_ISSUE_TEXT).length, 7);
});

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1) }]));
const trigrams = { qian: { pt: 'Céu', symbol: '☰' }, xun: { pt: 'Vento', symbol: '☴' } };
const ctx = { catalog, trigrams, schools: { confucian: { pt: 'Tradição confucionista' }, daoist: { pt: 'Tradição taoista' } } };
const cs = { theme: 'work', context: 'Uma proposta <b>nova</b> chegou.', question: 'Que aspectos considerar?', method: 'coins', values: [9, 7, 7, 7, 7, 7], expected: 'Leitura simbólica de início de mudança.', alternatives: ['Outra leitura A.', 'Outra leitura B.'], schoolReadings: [{ school: 'confucian', reading: 'Foco na conduta.' }, { school: 'daoist', reading: 'Foco no fluxo.' }] };

test('casestudy: nove partes na ordem, com cálculo, links e escape', () => {
  const h = renderCaseStudy([cs], ctx);
  const order = ['Contexto', 'Pergunta', 'Método de lançamento', 'Hexagrama original', 'Linhas mutáveis', 'Hexagrama resultante', 'Textos relevantes', 'Interpretação esperada', 'Discussão das alternativas'];
  let last = -1; for (const t of order) { const i = h.indexOf(t); assert.ok(i > last, t); last = i; }
  assert.ok(!h.includes('<b>nova')); assert.match(h, /&lt;b&gt;nova/);
  assert.ok(h.includes('#/hexagram/1')); assert.ok(h.includes('#/hexagram/44')); assert.match(h, /moedas/i); assert.match(h, /Trabalho/);
  assert.ok(h.includes(ZHUXI_TEXT['one-line'])); assert.match(h, /linha 1/);
  assert.match(h, /Tradição confucionista/); assert.match(h, /Foco no fluxo/);
  assert.match(renderCaseStudy([{ ...cs, method: 'yarrow', values: [7, 7, 7, 7, 7, 7] }], ctx), /varetas/i);
  assert.match(renderCaseStudy([{ ...cs, values: [7, 7, 7, 7, 7, 7] }], ctx), /sem linhas mutáveis/i);
  assert.equal(renderCaseStudy([{ ...cs, values: [7, 7, 7, 7, 7, 5] }], ctx), '');
});

test('diaryentry: mostra a entrada e a análise de problemas', () => {
  const h = renderDiaryEntry([{ ...ok, later: 'Deu certo.', reflection: '' }], ctx);
  assert.match(h, /2026-12-25/); assert.ok(h.includes(DIARY_ISSUE_TEXT['later-without-reflection']));
  assert.match(renderDiaryEntry([ok], ctx), /nenhum problema/i);
  assert.ok(renderDiaryEntry([{ ...ok, question: '<i>x</i>' }], ctx).includes('&lt;i&gt;x'));
});

test('blocos casestudy e diaryentry são despachados e validados', () => {
  assert.match(renderBlocks([{ type: 'casestudy', cases: [cs] }], () => false, ctx), /Nome 44/);
  assert.match(renderBlocks([{ type: 'diaryentry', entries: [ok] }], () => false, ctx), /2026-12-25/);
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const ex = id => ({ type: 'exercise', id, ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' });
  const mk = b => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, b, ex('a'), ex('b')] } } });
  const v = b => validateLessons(ch, mk(b), { schoolIds: new Set(['confucian', 'daoist']) });
  assert.deepEqual(v({ type: 'casestudy', cases: [cs] }), []);
  for (const bad of [{ ...cs, theme: 'x' }, { ...cs, method: 'dados' }, { ...cs, values: [7, 7] }, { ...cs, alternatives: ['uma só'] }, { ...cs, expected: '' }, { ...cs, schoolReadings: [{ school: 'zzz', reading: 'x' }] }])
    assert.ok(v({ type: 'casestudy', cases: [bad] }).some(m => /casestudy/.test(m)), JSON.stringify(bad).slice(0, 40));
  assert.deepEqual(v({ type: 'diaryentry', entries: [ok] }), []);
  assert.ok(v({ type: 'diaryentry', entries: [] }).some(m => /diaryentry/.test(m)));
});
