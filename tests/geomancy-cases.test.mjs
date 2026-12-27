import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as C from '../js/core/geomancy-cases.js';
import { defaultState, migrate, validateState } from '../js/core/storage.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const figs = j('content/data/geomancy-figures.json').figures, houses = j('content/data/geomancy-houses.json').houses;
const sheets = Object.fromEntries(figs.map(f => [f.id, f]));
const adv = j('content/data/geomancy-advanced.json'), data = j('content/data/geomancy-cases.json');

test('dados: oito estudos temáticos, Mães válidas e métodos conhecidos', () => {
  assert.equal(data.cases.length, 8);
  assert.deepEqual(data.cases.map(c => c.theme), ['Relacionamentos', 'Carreira', 'Finanças', 'Viagens', 'Projetos', 'Estudos', 'Mudanças', 'Conflitos']);
  for (const c of data.cases) {
    assert.equal(c.mothers.length, 4); assert.ok(c.question.length >= 20); assert.ok(c.subjectHouse >= 2 && c.subjectHouse <= 12);
    assert.ok(G.METHODS.some(m => m.id === c.method), c.id);
    assert.doesNotThrow(() => G.houseChart(G.shieldFromIds(c.mothers)));
  }
  assert.equal(new Set(data.cases.map(c => c.mothers.join())).size, 8);
});

test('consulta completa: as dez etapas da especificação, conferidas com o motor', () => {
  for (const c of data.cases) {
    const r = C.buildCase(c, sheets, houses, adv);
    assert.deepEqual(r.steps.map(s => s.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.deepEqual(r.steps.map(s => s.label), ['Pergunta', 'Método de geração', 'Quatro Mães', 'Quatro Filhas', 'Quatro Sobrinhas', 'Testemunhas', 'Juiz', 'Mapa das casas', 'Interpretação', 'Síntese']);
    const ch = G.houseChart(G.shieldFromIds(c.mothers));
    assert.deepEqual(r.mothers, ch.houses.slice(0, 4).map(h => h.figure.id));
    assert.deepEqual(r.daughters, ch.houses.slice(4, 8).map(h => h.figure.id));
    assert.deepEqual(r.nieces, ch.houses.slice(8).map(h => h.figure.id));
    assert.equal(r.witnesses.right, ch.rw.id); assert.equal(r.witnesses.left, ch.lw.id); assert.equal(r.judge, ch.judge.id);
    assert.equal(r.houseMap.length, 12); assert.equal(r.perfections.length, 5);
    assert.equal(r.judgeEven, true);
    assert.match(r.synthesis, /não é previsão|não prevê|síntese de estudo/i);
    assert.ok(r.steps[3].text.includes(sheets[r.daughters[0]].la));
    assert.equal(r.reading.setup.subjectHouse, c.subjectHouse);
  }
  assert.throws(() => C.buildCase({ ...data.cases[0], subjectHouse: 13 }, sheets, houses, adv));
});

test('comparação de leituras: tradicional, astrológica e simbólica, com aviso de divergência entre autores', () => {
  const c = data.cases[1]; const ch = G.houseChart(G.shieldFromIds(c.mothers));
  const l = C.compareLenses(ch, sheets, houses, adv, { subjectHouse: c.subjectHouse });
  assert.deepEqual(l.lenses.map(x => x.id), ['tradicional', 'astrológica', 'simbólica']);
  for (const x of l.lenses) assert.ok(x.points.length >= 3, x.id);
  assert.match(l.note, /autores divergem/i);
  const astro = l.lenses[1].points.join(' ');
  assert.match(astro, /domicílio|exaltação|detrimento|queda|peregrino|sem dignidade/);
});

test('diário geomântico: entrada completa, avisos e alegação de previsão', () => {
  const ok = { date: '2026-12-27', question: 'Pergunta de estudo longa', method: 'pontos', mothers: ['puer', 'via', 'albus', 'carcer'], subjectHouse: 10, tradition: 'Curso', initial: 'A leitura sugere atenção.', later: '', reflection: '' };
  assert.deepEqual(C.geoDiaryIssues(ok), []);
  assert.deepEqual(C.geoDiaryIssues({}).sort(), ['invalid-house', 'invalid-method', 'invalid-mothers', 'missing-date', 'missing-initial', 'missing-question'].sort());
  assert.ok(C.geoDiaryIssues({ ...ok, later: 'Aconteceu algo' }).includes('later-without-reflection'));
  assert.ok(C.geoDiaryIssues({ ...ok, initial: 'O mapa previu tudo, com certeza.' }).includes('prediction-claim'));
  assert.ok(C.geoDiaryIssues({ ...ok, method: 'x' }).includes('invalid-method'));
  assert.ok(C.geoDiaryIssues({ ...ok, mothers: ['puer', 'via', 'albus', 'zzz'] }).includes('invalid-mothers'));
  assert.ok(C.geoDiaryIssues({ ...ok, date: '2026-02-30' }).includes('missing-date'));
});

test('diário geomântico: salvar, editar, listar, excluir e exportar', () => {
  const st = defaultState(); assert.deepEqual(st.geoDiary, []);
  const e1 = { date: '2026-12-01', question: 'Primeira pergunta de estudo', method: 'digital', mothers: ['puer', 'via', 'albus', 'carcer'], subjectHouse: 7, initial: 'Leitura inicial.' };
  const r1 = C.saveGeoDiaryEntry(st, e1, { now: () => 1000 }); assert.equal(r1.ok, true); assert.equal(st.geoDiary.length, 1);
  assert.equal(st.geoDiary[0].judge, G.houseChart(G.shieldFromIds(e1.mothers)).judge.id);
  const r2 = C.saveGeoDiaryEntry(st, { ...e1, date: '2026-12-10', question: 'Segunda pergunta de estudo' }, { now: () => 2000 });
  assert.equal(C.geoDiaryList(st)[0].id, r2.id);
  const ed = C.saveGeoDiaryEntry(st, { ...e1, id: r1.id, later: 'Aconteceu algo', reflection: 'Coincidência possível.' }, { now: () => 3000 });
  assert.equal(ed.ok, true); assert.equal(st.geoDiary.length, 2); assert.equal(st.geoDiary.find(x => x.id === r1.id).updatedAt, 3000);
  const bad = C.saveGeoDiaryEntry(st, { ...e1, method: 'x' }); assert.equal(bad.ok, false); assert.deepEqual(bad.errors, ['invalid-method']);
  const warn = C.saveGeoDiaryEntry(st, { ...e1, initial: '' }); assert.equal(warn.ok, true); assert.deepEqual(warn.warnings, ['missing-initial']);
  const txt = C.geoDiaryToText(st.geoDiary.find(x => x.id === r1.id));
  assert.match(txt, /Pergunta: Primeira pergunta/); assert.match(txt, /Juiz:/); assert.match(txt, /Reflexão: Coincidência possível/);
  assert.equal(C.deleteGeoDiaryEntry(st, r1.id), true); assert.equal(C.deleteGeoDiaryEntry(st, 'nope'), false);
});

test('estado: geoDiary entra no estado padrão, na migração e na validação', () => {
  assert.deepEqual(defaultState().geoDiary, []);
  const m = migrate({ ...defaultState(), geoDiary: undefined }); assert.equal(m.ok, true); assert.deepEqual(m.state.geoDiary, []);
  assert.ok(validateState({ ...defaultState(), geoDiary: 'x' }).length > 0);
});
