// Montagem e correção de provas (Business_rules.md §3). Sem DOM, sem IA.
import { RULES } from './rules.js';
import { shuffle } from './rng.js';

export const statusFor = score => (score >= RULES.PASS_SCORE ? 'passed' : 'failed');

export function normalize(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
export function tokens(t) { return normalize(t).split(/[^a-z0-9]+/).filter(Boolean); }

export function buildObjectiveExam(bank, rng, count = RULES.THEORY_QUESTIONS) {
  if (!Array.isArray(bank) || bank.length < count) throw new Error(`banco insuficiente: ${bank ? bank.length : 0} < ${count}`);
  const picked = shuffle(bank, rng).slice(0, count);
  const questions = picked.map(q => {
    const order = shuffle(q.o.map((_, i) => i), rng);
    return { id: q.id, q: q.q, o: order.map(i => q.o[i]), a: order.indexOf(q.a), e: q.e };
  });
  return { questions };
}

export function gradeObjective(exam, answers) {
  const items = exam.questions.map(q => {
    const chosen = Number.isInteger(answers[q.id]) ? answers[q.id] : null;
    return { id: q.id, chosen, correct: q.a, ok: chosen === q.a };
  });
  const correct = items.filter(i => i.ok).length;
  const total = items.length;
  const score = total ? Math.round((correct / total) * 100) : 0;
  return { score, correct, total, status: statusFor(score), items };
}

export function drawReadingCards(pool, n, rng) {
  return shuffle(pool, rng).slice(0, n).map(card => ({ card, reversed: rng() < 0.25 }));
}

// ---- rubrica de leitura ----
const STOP = new Set(['o', 'a', 'os', 'as', 'de', 'do', 'da', 'dos', 'das', 'e', 'um', 'uma']);
function stem(word) { const w = tokens(word).sort((x, y) => y.length - x.length)[0] || ''; return w.slice(0, Math.min(w.length, 6)); }

function cardMentioned(toks, drawn) {
  const nameToks = tokens(drawn.card.name).filter(t => !STOP.has(t));
  if (nameToks.some(n => toks.includes(n))) return true;
  const kws = drawn.reversed ? (drawn.card.kw.rev || []) : (drawn.card.kw.up || []);
  const all = kws.concat(drawn.reversed ? [] : []);
  return all.map(stem).filter(s => s.length >= 4).some(s => toks.some(t => t.startsWith(s)));
}
function hasTerm(text, terms) { const n = normalize(text); return (terms || []).filter(t => n.includes(normalize(t))).length; }
const words = t => tokens(t).length;

export function gradeReading(task, drawn, response) {
  const W = Object.fromEntries((task.rubric || []).map(r => [r.id, r.weight]));
  const w = id => W[id] ?? { identification: 20, context: 25, relation: 25, coherence: 20, synthesis: 10 }[id];
  const pos = task.positions;
  const texts = pos.map(p => (response.positions && response.positions[p.id]) || '');
  const syn = response.synthesis || '';
  const allText = texts.join(' ') + ' ' + syn;
  const totalWords = words(allText);
  const n = pos.length;

  const ident = texts.filter((t, i) => cardMentioned(tokens(t), drawn[i])).length / n;
  const ctx = texts.reduce((a, t) => a + 0.5 * (hasTerm(t, task.contextTerms) > 0 ? 1 : 0) + 0.5 * (words(t) >= 15 ? 1 : 0), 0) / n;
  const referenced = new Set();
  [...texts, syn].forEach((t, ti) => {
    const tk = tokens(t);
    drawn.forEach((d, di) => { if (di !== ti && cardMentioned(tk, d)) referenced.add(di); });
  });
  const rel = 0.5 * Math.min(referenced.size, 2) / 2 + 0.5 * (hasTerm(allText, task.relationTerms) > 0 ? 1 : 0);
  const coh = 0.5 * Math.min(totalWords / 120, 1) + 0.5 * Math.min(hasTerm(allText, task.narrativeTerms) / 3, 1);
  const synTk = tokens(syn);
  const synCards = drawn.filter(d => cardMentioned(synTk, d)).length;
  const synth = 0.5 * Math.min(words(syn) / 40, 1) + 0.5 * Math.min(synCards / 2, 1);

  const defs = [
    ['identification', 'Identificação dos significados', ident, 'Posições em que a interpretação usa o simbolismo da carta sorteada.'],
    ['context', 'Interpretação contextual', ctx, 'Uso de termos do cenário e desenvolvimento mínimo de cada posição.'],
    ['relation', 'Relação entre as cartas', rel, 'Menção cruzada de outras cartas e termos de relação (contraste, reforço, tensão).'],
    ['coherence', 'Coerência da narrativa', coh, 'Extensão total e conectivos que encadeiam o raciocínio.'],
    ['synthesis', 'Síntese final', synth, 'Síntese com extensão mínima que retoma ao menos duas cartas.'],
  ];
  const criteria = defs.map(([id, label, f, note]) => ({ id, label, max: w(id), earned: Math.round(f * w(id) * 10) / 10, note }));
  const score = Math.round(criteria.reduce((a, c) => a + c.earned, 0));
  let status;
  if (totalWords < RULES.READING_MIN_WORDS) status = 'failed';
  else if (score >= RULES.PASS_SCORE) status = 'passed';
  else if (score >= RULES.PENDING_MIN) status = 'pending';
  else status = 'failed';
  return { score, status, criteria, words: totalWords, tooShort: totalWords < RULES.READING_MIN_WORDS };
}
