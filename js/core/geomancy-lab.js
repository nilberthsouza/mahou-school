// Laboratório de Construção e Interpretação Geomântica (prova prática final, Cap. 13). Puro, sem DOM, sem IA.
// A parte estrutural é conferida pelo cálculo do escudo; os textos são avaliados por critérios verificáveis
// (citação das figuras, símbolos, ressalvas, linguagem de possibilidade) e aceitam interpretações diferentes.
import { RULES } from './rules.js';
import { normalize, tokens } from './grading.js';
import { METHODS, FIGURES, shieldFromIds, houseChart, houseAngularity, combine } from './geomancy.js';
import { perfections, witnessCase } from './geomancy-advanced.js';

export const GEO_LAB_WEIGHTS = Object.freeze({ question: 10, generation: 10, shield: 20, operations: 15, map: 15, symbolic: 15, synthesis: 15 });
export const SHIELD_FIELDS = Object.freeze(['d1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4', 'rw', 'lw', 'judge', 'reconciler']);

const words = t => tokens(t).length;
const hits = (text, terms) => { const n = normalize(text); return new Set((terms || []).filter(t => n.includes(normalize(t)))).size; };
const clamp = x => Math.max(0, Math.min(1, x));
const ids = new Set(FIGURES.map(f => f.id));
const validMothers = m => Array.isArray(m) && m.length === 4 && m.every(x => ids.has(x));

export function expectedLab(mothers, subjectHouse) {
  const sh = shieldFromIds(mothers); const ch = houseChart(sh);
  const fc = ch.houses[0].figure, fs = ch.houses[subjectHouse - 1].figure;
  const shield = Object.fromEntries(SHIELD_FIELDS.map(k => [k, sh.byId[k].id]));
  const w = witnessCase(ch.rw, ch.lw);
  return {
    shield,
    ops: { combine: combine(fc, fs).id, judgeParity: ch.judge.totalDots % 2 === 0 ? 'par' : 'ímpar', witnessCase: w.kind },
    map: { consultant: fc.id, subject: fs.id, angularity: houseAngularity(subjectHouse), perfections: perfections(ch, 1, subjectHouse).filter(p => p.holds).length },
    names: { consultant: fc.la, subject: fs.la, judge: ch.judge.la },
  };
}

export function gradeGeoLab(task, sub, ctx = {}) {
  const W = { ...GEO_LAB_WEIGHTS, ...Object.fromEntries((task.rubric || []).map(r => [r.id, r.weight])) };
  const s = sub || {}; const texts = s.texts || {};
  const okM = validMothers(s.mothers); const subjectHouse = task.subjectHouse;
  const e = okM ? expectedLab(s.mothers, subjectHouse) : null;

  const q = normalize(s.question || '').trim();
  const open = /^(como|o que|que |quais|qual|de que modo|em que)/.test(q);
  const future = /\b(vai|ira|serei|terei|conseguirei|sera)\b/.test(q);
  const fq = q ? 0.2 * (words(q) >= 8) + 0.2 * open + 0.2 * (hits(q, task.contextTerms) > 0) + 0.2 * !future + 0.2 * (s.subjectHouse === subjectHouse) : 0;

  const fg = 0.3 * METHODS.some(m => m.id === s.method) + 0.7 * okM;

  let fs = 0;
  if (e) fs = SHIELD_FIELDS.filter(k => (s.shield || {})[k] === e.shield[k]).length / SHIELD_FIELDS.length;

  let fo = 0;
  if (e) { const o = s.ops || {}; fo = ((o.combine === e.ops.combine) + (o.judgeParity === e.ops.judgeParity) + (o.witnessCase === e.ops.witnessCase)) / 3; }

  let fm = 0;
  if (e) { const m = s.map || {}; fm = ((m.consultant === e.map.consultant) + (m.subject === e.map.subject) + (m.angularity === e.map.angularity) + (Number(m.perfections) === e.map.perfections && m.perfections !== '' && m.perfections !== null && m.perfections !== undefined)) / 4; }

  const sym = texts.symbolic || '';
  let fy = 0;
  if (e) {
    const n = normalize(sym);
    const named = [e.names.consultant, e.names.subject, e.names.judge].filter((x, i, a) => a.indexOf(x) === i && n.includes(normalize(x))).length;
    fy = 0.4 * clamp(named / 2) + 0.2 * clamp(hits(sym, task.symbolTerms) / 2) + 0.2 * (hits(sym, task.contextTerms) > 0) + 0.2 * clamp(words(sym) / 40);
  }

  const syn = s.synthesis || '';
  const certain = /com certeza|garant|vai acontecer|certamente|inevitavel|sem duvida alguma/.test(normalize(syn));
  const fy2 = syn ? 0.25 * clamp(words(syn) / 40) + 0.2 * (hits(syn, task.hedgeTerms) > 0) + 0.2 * !certain + 0.2 * (hits(syn, task.cautionTerms) > 0) + 0.15 * (hits(syn, task.contextTerms) > 0) : 0;

  const defs = [
    ['question', 'Pergunta', fq, 'Pergunta aberta, com o contexto, sem pedir previsão, e casa do assunto escolhida.'],
    ['generation', 'Geração das Mães', fg, 'Método válido e quatro Mães válidas.'],
    ['shield', 'Escudo', fs, 'As 12 figuras derivadas: Filhas, Sobrinhas, Testemunhas, Juiz e Reconciliador.'],
    ['operations', 'Operações', fo, 'Combinação das figuras das Casas I e do assunto, paridade do Juiz e caso das Testemunhas.'],
    ['map', 'Mapa das casas', fm, 'Figura do consulente, do assunto, angularidade da casa e contagem de perfeições.'],
    ['symbolic', 'Interpretação simbólica', fy, 'Citação das figuras do consulente, do assunto e do Juiz, com símbolos e contexto.'],
    ['synthesis', 'Síntese', fy2, 'Síntese em linguagem de possibilidade, com ressalvas, tradição e contexto.'],
  ];
  const criteria = defs.map(([id, label, f, note]) => ({ id, label, max: W[id], earned: Math.round(clamp(f) * W[id] * 10) / 10, note }));
  const score = Math.round(criteria.reduce((x, c) => x + c.earned, 0));
  const totalWords = words(`${sym} ${syn}`);
  let status;
  if (totalWords < RULES.READING_MIN_WORDS) status = 'failed';
  else if (score >= RULES.PASS_SCORE) status = 'passed';
  else if (score >= RULES.PENDING_MIN) status = 'pending';
  else status = 'failed';
  return { score, status, criteria, words: totalWords, tooShort: totalWords < RULES.READING_MIN_WORDS, expected: e };
}
