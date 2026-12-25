import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeLab, LAB_WEIGHTS } from '../js/core/iching-lab.js';
import { renderLabForm, renderLabResult } from '../js/ui/labview.js';
import { validatePractical } from '../js/core/content-validate.js';

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1) }]));
catalog[1].pt = 'O Criativo'; catalog[44].pt = 'Vir ao Encontro';
const trigrams = { qian: { pt: 'Céu', symbol: '☰' }, xun: { pt: 'Vento', symbol: '☴' } };
const ctx = { catalog, trigrams };
const task = {
  kind: 'iching-lab', title: 'Laboratório', scenario: 'Uma pessoa considera abandonar um projeto profissional com dificuldades e potencial.',
  rubric: [['question', 10], ['method', 15], ['construction', 15], ['changing', 15], ['texts', 20], ['relation', 15], ['synthesis', 10]].map(([id, weight]) => ({ id, label: id, weight })),
  contextTerms: ['projeto', 'profissional', 'dificuldade', 'potencial', 'decidir', 'decisão'],
  relationTerms: ['passa de', 'transforma', 'tendência', 'contrasta', 'em direção', 'enquanto'],
  hedgeTerms: ['pode', 'simbólic', 'reflex', 'hipótese', 'possível', 'talvez'],
  referenceNotes: 'Aceita interpretações fundamentadas.',
};
const good = {
  question: 'Como posso avaliar as dificuldades e o potencial do meu projeto profissional antes de decidir?',
  method: 'coins', values: [9, 7, 7, 7, 7, 7], originalNumber: 1, upperId: 'qian', lowerId: 'qian', changing: [1], resultingNumber: 44,
  texts: {
    original: 'O hexagrama original, O Criativo, reúne o Céu sobre o Céu. O julgamento e a imagem sugerem força e iniciativa na situação do projeto. A linha 1 é mutável e chama a atenção para o começo, com cautela diante das dificuldades e do potencial que ainda existe no trabalho.',
    resulting: 'O resultante, Vir ao Encontro, traz o Vento sob o Céu, e a tendência simbólica é de aproximação gradual.',
    relation: 'O original passa de Céu sobre Céu para Céu sobre Vento: o trigrama inferior se transforma, em direção a uma influência gradual, enquanto a força inicial do projeto permanece como contraste.',
  },
  synthesis: 'Em síntese, a leitura simbólica pode sugerir que o projeto profissional ainda tem potencial, mas pede atenção ao ponto de partida e aos pequenos ajustes antes de decidir. É uma hipótese para reflexão, e não uma previsão: convém conferir os dados concretos e talvez conversar com pessoas de confiança antes de tomar a decisão.',
};
const by = r => Object.fromEntries(r.criteria.map(c => [c.id, c]));

test('lab: pesos da rubrica somam 100 e seguem a especificação', () => {
  assert.deepEqual(LAB_WEIGHTS, { question: 10, method: 15, construction: 15, changing: 15, texts: 20, relation: 15, synthesis: 10 });
  assert.equal(Object.values(LAB_WEIGHTS).reduce((a, b) => a + b, 0), 100);
  assert.deepEqual(validatePractical(task), []);
  assert.ok(validatePractical({ ...task, rubric: task.rubric.slice(1) }).length);
});

test('lab: resposta completa e fundamentada é aprovada, com cada critério pontuado', () => {
  const r = gradeLab(task, good, ctx);
  assert.equal(r.status, 'passed'); assert.ok(r.score >= 90, String(r.score)); assert.equal(r.criteria.length, 7);
  const c = by(r); assert.equal(c.method.earned, 15); assert.equal(c.construction.earned, 15); assert.equal(c.changing.earned, 15);
  assert.ok(r.criteria.every(x => x.earned <= x.max && x.earned >= 0));
});

test('lab: envio vazio é reprovado; estrutura certa sem texto é reprovada por resposta curta', () => {
  const e = gradeLab(task, { question: '', method: null, values: [], originalNumber: null, upperId: '', lowerId: '', changing: [], resultingNumber: null, texts: {}, synthesis: '' }, ctx);
  assert.equal(e.status, 'failed'); assert.ok(e.score <= 5); assert.ok(e.tooShort);
  const s = gradeLab(task, { ...good, texts: {}, synthesis: '' }, ctx);
  assert.equal(s.status, 'failed'); assert.ok(s.tooShort); assert.ok(s.score <= 60);
});

test('lab: construção e linhas mutáveis comparam com o cálculo dos valores lançados', () => {
  let c = by(gradeLab(task, { ...good, originalNumber: 2 }, ctx)); assert.ok(c.construction.earned < 15 && c.construction.earned >= 5);
  c = by(gradeLab(task, { ...good, upperId: 'xun' }, ctx)); assert.ok(c.construction.earned < 15);
  c = by(gradeLab(task, { ...good, changing: [2] }, ctx)); assert.ok(c.changing.earned < 15);
  c = by(gradeLab(task, { ...good, resultingNumber: 12 }, ctx)); assert.ok(c.changing.earned < 15 && c.changing.earned > 5);
  const none = { ...good, values: [7, 7, 7, 7, 7, 7], changing: [], resultingNumber: null };
  assert.equal(by(gradeLab(task, none, ctx)).changing.earned, 15);
  assert.ok(by(gradeLab(task, { ...none, resultingNumber: 44 }, ctx)).changing.earned < 15);
  assert.equal(by(gradeLab(task, { ...good, values: [9, 7, 7] }, ctx)).construction.earned, 0);
});

test('lab: pergunta fechada ou de previsão perde pontos; certeza na síntese também', () => {
  const full = by(gradeLab(task, good, ctx)).question.earned;
  assert.ok(by(gradeLab(task, { ...good, question: 'O projeto vai dar certo?' }, ctx)).question.earned < full);
  assert.ok(by(gradeLab(task, { ...good, question: 'Devo abandonar o projeto profissional ou continuar?' }, ctx)).question.earned < full);
  const sy = by(gradeLab(task, good, ctx)).synthesis.earned;
  assert.ok(by(gradeLab(task, { ...good, synthesis: good.synthesis + ' Com certeza o projeto vai acontecer como previsto.' }, ctx)).synthesis.earned < sy);
});

test('lab: aceita interpretações diferentes desde que fundamentadas (nome, trigramas, linhas)', () => {
  const alt = { ...good, texts: { original: 'O Criativo mostra o Céu duplicado; a imagem e o julgamento pedem firmeza, e a linha 1 mutável indica um início delicado diante das dificuldades do projeto profissional e do potencial que resta nele, a ser avaliado com calma.', resulting: 'Vir ao Encontro, com Vento sob o Céu, aponta uma tendência de aproximação.', relation: 'A estrutura passa de Céu a Vento embaixo, uma transformação em direção ao suave, enquanto o alto permanece.' } };
  const r = gradeLab(task, alt, ctx); assert.equal(r.status, 'passed');
  assert.ok(by(gradeLab(task, { ...good, texts: { original: 'Texto sem relação com nada, apenas palavras soltas para completar o tamanho mínimo da resposta e nada mais, repetindo palavras soltas e vazias.', resulting: '', relation: '' } }, ctx)).texts.earned < 12);
});

test('labview: formulário traz as etapas e resultado traz rubrica e notas', () => {
  const f = renderLabForm(task, ctx);
  for (const t of [/Formulação/i, /método/i, /Lançar/i, /Construção/i, /Transformação/i, /Interpretação/i, /Síntese/i, /Entregar/i]) assert.match(f, t);
  assert.ok(f.includes('Uma pessoa considera abandonar'));
  assert.equal((f.match(/<option value="\d+"/g) || []).length >= 64, true);
  const r = gradeLab(task, good, ctx);
  const h = renderLabResult(r, task, { ...ctx, sub: good });
  assert.match(h, /Aprovado/); assert.match(h, /Aceita interpretações fundamentadas/); assert.ok(h.includes('#/hexagram/1')); assert.ok(h.includes('#/hexagram/44'));
});
