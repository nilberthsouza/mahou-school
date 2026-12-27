// Prática supervisionada (Cap. 12): estudos de caso, comparação de leituras e diário geomântico. Puro, sem DOM.
import { METHODS, FIGURES, shieldFromIds, houseChart, combine } from './geomancy.js';
import { interpretConsultation } from './geomancy-reading.js';
import { perfections, figureDignity } from './geomancy-advanced.js';
import { normalize } from './grading.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const listLa = (ids, sheets) => ids.map(i => sheets[i].la).join(', ');

export function buildCase(c, sheets, houses, adv) {
  if (!Number.isInteger(c.subjectHouse) || c.subjectHouse < 2 || c.subjectHouse > 12) throw new Error('casa do assunto inválida');
  const method = METHODS.find(m => m.id === c.method); if (!method) throw new Error('método desconhecido: ' + c.method);
  const ch = houseChart(shieldFromIds(c.mothers));
  const ids = a => ch.houses.slice(a, a + 4).map(h => h.figure.id);
  const mothers = ids(0), daughters = ids(4), nieces = ids(8);
  const perf = perfections(ch, 1, c.subjectHouse);
  const reading = interpretConsultation(ch, sheets, houses, { question: c.question, subjectHouse: c.subjectHouse, tradition: 'Curso Mahou School' });
  const held = perf.filter(p => p.holds).map(p => p.title.replace('Perfeição por ', ''));
  const houseMap = ch.houses.map(h => ({ n: h.n, roman: ROMAN[h.n - 1], figure: h.figure.id }));
  const synthesis = `Síntese de estudo (não é previsão): o consulente (Casa I) tem ${sheets[ch.houses[0].figure.id].la} e o assunto (Casa ${ROMAN[c.subjectHouse - 1]}, ${houses[c.subjectHouse - 1].name}) tem ${sheets[ch.houses[c.subjectHouse - 1].figure.id].la}; o Juiz é ${ch.judge.la}. ${held.length ? `Perfeições encontradas: ${held.join(', ')}.` : 'Nenhuma das cinco perfeições ocorre.'} Registre as ressalvas: os autores divergem e a leitura vale para a tradição do curso.`;
  const steps = [
    ['Pergunta', c.question], ['Método de geração', method.label],
    ['Quatro Mães', listLa(mothers, sheets)], ['Quatro Filhas', listLa(daughters, sheets)], ['Quatro Sobrinhas', listLa(nieces, sheets)],
    ['Testemunhas', `Direita: ${ch.rw.la}; Esquerda: ${ch.lw.la}`], ['Juiz', `${ch.judge.la}, figura par`],
    ['Mapa das casas', houseMap.map(h => `${h.roman} ${sheets[h.figure].la}`).join('; ')],
    ['Interpretação', reading.methods.simbólica.points.join(' ')], ['Síntese', synthesis],
  ].map(([label, text], i) => ({ n: i + 1, label, text }));
  return { id: c.id, theme: c.theme, question: c.question, subjectHouse: c.subjectHouse, method: { id: method.id, label: method.label }, mothers, daughters, nieces, witnesses: { right: ch.rw.id, left: ch.lw.id }, judge: ch.judge.id, judgeEven: ch.judge.totalDots % 2 === 0, reconciler: ch.reconciler.id, houseMap, perfections: perf, reading, synthesis, steps };
}

export function compareLenses(chart, sheets, houses, adv, { subjectHouse = 10 } = {}) {
  const cs = sheets[chart.houses[0].figure.id], ss = sheets[chart.houses[subjectHouse - 1].figure.id], js = sheets[chart.judge.id];
  const perf = perfections(chart, 1, subjectHouse).filter(p => p.holds).map(p => p.title.replace('Perfeição por ', ''));
  const dg = s => `${s.la}: ${s.planet} em ${s.sign}, ${figureDignity(s, adv).kind}`;
  const lenses = [
    { id: 'tradicional', title: 'Leitura tradicional', points: [
      `Perfeições: ${perf.length ? perf.join(', ') : 'nenhuma das cinco'}.`,
      `Casa do assunto: Casa ${ROMAN[subjectHouse - 1]} (${houses[subjectHouse - 1].name}), com ${ss.la}.`,
      `O Juiz, ${js.la}, é lido como síntese da consulta.`] },
    { id: 'astrológica', title: 'Leitura astrológica', points: [`Consulente — ${dg(cs)}.`, `Assunto — ${dg(ss)}.`, `Juiz — ${dg(js)}.`] },
    { id: 'simbólica', title: 'Leitura simbólica', points: [`Consulente, ${cs.la}: ${cs.keywords.join(', ')}.`, `Assunto, ${ss.la}: ${ss.keywords.join(', ')}.`, `Juiz, ${js.la}: ${js.keywords.join(', ')}.`] },
  ];
  return { lenses, note: 'As três leituras partem do mesmo escudo e podem destacar pontos diferentes; os autores divergem, e comparar leituras é um exercício de método, não de previsão.' };
}

// ---- Diário geomântico (state.geoDiary) ----
export const GEO_DIARY_ISSUE_TEXT = {
  'missing-date': 'Falta a data (AAAA-MM-DD)', 'missing-question': 'Falta a pergunta', 'invalid-method': 'O método de geração não foi registrado',
  'invalid-mothers': 'As quatro Mães estão incompletas ou inválidas', 'invalid-house': 'A casa do assunto é inválida',
  'missing-initial': 'Falta a interpretação inicial, escrita antes do acontecimento', 'later-without-reflection': 'Há acontecimento posterior sem reflexão crítica',
  'prediction-claim': 'A entrada trata uma coincidência como prova de capacidade preditiva',
};
export const GEO_DIARY_BLOCKING = ['missing-date', 'missing-question', 'invalid-method', 'invalid-mothers', 'invalid-house'];
const CLAIM = /previu|acertou|adivinh|confirmou a previs|provou que|prova que|comprovou|capacidade preditiva|dom de prever|com certeza|garantido/;
const blank = s => typeof s !== 'string' || !s.trim();
const validDate = s => { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; };
const ids = new Set(FIGURES.map(f => f.id));

export function geoDiaryIssues(entry) {
  const e = entry || {}, out = [];
  if (!validDate(e.date)) out.push('missing-date');
  if (blank(e.question)) out.push('missing-question');
  if (!METHODS.some(m => m.id === e.method)) out.push('invalid-method');
  if (!Array.isArray(e.mothers) || e.mothers.length !== 4 || !e.mothers.every(m => ids.has(m))) out.push('invalid-mothers');
  if (!Number.isInteger(e.subjectHouse) || e.subjectHouse < 1 || e.subjectHouse > 12) out.push('invalid-house');
  if (blank(e.initial)) out.push('missing-initial');
  if (!blank(e.later) && blank(e.reflection)) out.push('later-without-reflection');
  if ([e.initial, e.later, e.reflection].some(t => typeof t === 'string' && CLAIM.test(normalize(t)))) out.push('prediction-claim');
  return out;
}
const FIELDS = ['date', 'question', 'method', 'tradition', 'initial', 'later', 'reflection'];
export function saveGeoDiaryEntry(state, entry, { now = Date.now } = {}) {
  const issues = geoDiaryIssues(entry);
  const errors = issues.filter(i => GEO_DIARY_BLOCKING.includes(i)), warnings = issues.filter(i => !GEO_DIARY_BLOCKING.includes(i));
  if (errors.length) return { ok: false, errors, warnings };
  if (!Array.isArray(state.geoDiary)) state.geoDiary = [];
  const data = {}; for (const k of FIELDS) data[k] = typeof entry[k] === 'string' ? entry[k].trim() : '';
  data.mothers = [...entry.mothers]; data.subjectHouse = entry.subjectHouse;
  const ch = houseChart(shieldFromIds(entry.mothers)); data.judge = ch.judge.id; data.houses = ch.houses.map(h => h.figure.id);
  const t = now(), existing = entry.id ? state.geoDiary.find(x => x.id === entry.id) : null;
  if (existing) { Object.assign(existing, data, { updatedAt: t }); return { ok: true, id: existing.id, errors: [], warnings }; }
  const id = `g${t.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  state.geoDiary.push({ id, ...data, createdAt: t, updatedAt: t });
  return { ok: true, id, errors: [], warnings };
}
export function deleteGeoDiaryEntry(state, id) {
  if (!Array.isArray(state.geoDiary)) return false;
  const i = state.geoDiary.findIndex(x => x.id === id); if (i < 0) return false;
  state.geoDiary.splice(i, 1); return true;
}
export const geoDiaryList = state => (Array.isArray(state.geoDiary) ? state.geoDiary : []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
export function geoDiaryToText(e) {
  const name = id => (FIGURES.find(f => f.id === id) || { la: id }).la;
  return [`Data: ${e.date}`, `Pergunta: ${e.question}`, `Método: ${(METHODS.find(m => m.id === e.method) || {}).label || e.method}`, `Mães: ${e.mothers.map(name).join(', ')}`,
    `Casa do assunto: ${e.subjectHouse}`, `Juiz: ${name(e.judge)}`, `Mapa: ${(e.houses || []).map((f, i) => `${ROMAN[i]} ${name(f)}`).join('; ')}`,
    `Interpretação inicial: ${e.initial || '—'}`, `Observações posteriores: ${e.later || '—'}`, `Reflexão: ${e.reflection || '—'}`].join('\n');
}
