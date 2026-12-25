// Diário de consultas (I Ching, Cap. 13). Puro, sem DOM: verifica se uma entrada está completa
// e se evita tratar coincidência como prova de capacidade preditiva.
import { checkCastRecord } from './iching.js';

export const DIARY_ISSUE_TEXT = {
  'missing-date': 'Falta a data da consulta',
  'missing-question': 'Falta a pergunta',
  'invalid-method': 'O método de lançamento não foi registrado',
  'invalid-values': 'Os valores do lançamento estão incompletos ou inválidos',
  'missing-initial': 'Falta a interpretação inicial, escrita antes do acontecimento',
  'later-without-reflection': 'Há acontecimento posterior sem reflexão crítica',
  'prediction-claim': 'A entrada trata uma coincidência como prova de capacidade preditiva',
};

const CLAIM = /previu|acertou|adivinh|confirmou a previs|confirma a previs|provou que|prova que|comprovou|capacidade preditiva|dom de prever/i;
const blank = s => typeof s !== 'string' || !s.trim();

function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function diaryIssues(entry) {
  const e = entry || {}; const out = [];
  if (!validDate(e.date)) out.push('missing-date');
  if (blank(e.question)) out.push('missing-question');
  if (!['coins', 'yarrow'].includes(e.method)) out.push('invalid-method');
  if (checkCastRecord(e.values).length) out.push('invalid-values');
  if (blank(e.initial)) out.push('missing-initial');
  if (!blank(e.later) && blank(e.reflection)) out.push('later-without-reflection');
  if ([e.initial, e.later, e.reflection].some(t => typeof t === 'string' && CLAIM.test(t))) out.push('prediction-claim');
  return out;
}

// ---- Diário persistente (ferramenta do I Ching) ----
export const DIARY_BLOCKING = ['missing-date', 'missing-question', 'invalid-method', 'invalid-values'];
const FIELDS = ['date', 'question', 'method', 'values', 'initial', 'later', 'reflection'];

// Salva (ou edita, se houver id) uma entrada em state.diary. Falhas estruturais impedem o registro;
// as demais (interpretação inicial, reflexão, alegação de previsão) viram avisos.
export function saveDiaryEntry(state, entry, { now = Date.now } = {}) {
  const issues = diaryIssues(entry);
  const errors = issues.filter(i => DIARY_BLOCKING.includes(i));
  const warnings = issues.filter(i => !DIARY_BLOCKING.includes(i));
  if (errors.length) return { ok: false, errors, warnings };
  if (!Array.isArray(state.diary)) state.diary = [];
  const data = {};
  for (const k of FIELDS) data[k] = k === 'values' ? [...entry.values] : typeof entry[k] === 'string' ? entry[k].trim() : (entry[k] ?? '');
  const t = now();
  const existing = entry.id ? state.diary.find(e => e.id === entry.id) : null;
  if (existing) { Object.assign(existing, data, { updatedAt: t }); return { ok: true, id: existing.id, errors: [], warnings }; }
  const id = `d${t.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  state.diary.push({ id, ...data, createdAt: t, updatedAt: t });
  return { ok: true, id, errors: [], warnings };
}

export function deleteDiaryEntry(state, id) {
  if (!Array.isArray(state.diary)) return false;
  const i = state.diary.findIndex(e => e.id === id);
  if (i < 0) return false;
  state.diary.splice(i, 1);
  return true;
}

// Mais recente primeiro (data da consulta; empate pela criação).
export const diaryList = state => (Array.isArray(state.diary) ? state.diary : []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
