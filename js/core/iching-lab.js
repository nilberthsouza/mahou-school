// Laboratório de Consulta e Interpretação do I Ching (prova prática final, Cap. 14). Puro, sem DOM, sem IA.
// A parte estrutural é conferida pelo cálculo dos valores lançados; os textos são avaliados por critérios
// verificáveis (fundamentação, relação entre símbolos, linguagem de hipótese) e aceitam interpretações diferentes.
import { RULES } from './rules.js';
import { normalize, tokens, statusFor } from './grading.js';
import { analyzeConsultation, checkCastRecord } from './iching.js';

export const LAB_WEIGHTS = Object.freeze({ question: 10, method: 15, construction: 15, changing: 15, texts: 20, relation: 15, synthesis: 10 });

const words = t => tokens(t).length;
const hits = (text, terms) => { const n = normalize(text); return new Set((terms || []).filter(t => n.includes(normalize(t)))).size; };
const mentions = (text, label, min) => { const tk = tokens(text); return tokens(label).filter(w => w.length >= min).some(w => tk.includes(w)); };
const clamp = x => Math.max(0, Math.min(1, x));

export function gradeLab(task, sub, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  const W = { ...LAB_WEIGHTS, ...Object.fromEntries((task.rubric || []).map(r => [r.id, r.weight])) };
  const s = sub || {}; const texts = s.texts || {};
  const valid = !checkCastRecord(s.values).length;
  const a = valid ? analyzeConsultation(s.values) : null;
  const name = n => (cat[n] ? cat[n].pt : '');
  const triName = id => (tri[id] ? tri[id].pt : id);

  // 1. pergunta
  const q = normalize(s.question || '').trim();
  const open = /^(como|o que|que |quais|qual|de que modo|em que)/.test(q);
  const future = /\b(vai|ira|serei|terei|conseguirei|sera)\b/.test(q);
  const fq = q ? 0.3 * (words(q) >= 8) + 0.3 * open + 0.2 * (hits(q, task.contextTerms) > 0) + 0.2 * !future : 0;

  // 2. método e lançamento
  const fm = 0.3 * (['coins', 'yarrow'].includes(s.method)) + 0.7 * valid;

  // 3. construção do hexagrama e dos trigramas
  let fc = 0;
  if (a) fc = 0.6 * (s.originalNumber === a.original.number) + 0.2 * (s.upperId === a.original.upper) + 0.2 * (s.lowerId === a.original.lower);

  // 4. linhas mutáveis e resultante
  let fch = 0;
  if (a) {
    const truth = new Set(a.changingPositions); const got = new Set(Array.isArray(s.changing) ? s.changing : []);
    const union = new Set([...truth, ...got]); const inter = [...truth].filter(x => got.has(x)).length;
    const jac = union.size ? inter / union.size : 1;
    const resOk = a.resulting ? s.resultingNumber === a.resulting.number : (s.resultingNumber === null || s.resultingNumber === undefined);
    fch = 0.6 * jac + 0.4 * resOk;
  }

  // 5. interpretação dos textos (original e resultante)
  const tOrig = texts.original || ''; const tRes = texts.resulting || ''; const both = `${tOrig} ${tRes}`;
  let ft = 0;
  if (a) {
    const own = mentions(both, name(a.original.number), 4) || mentions(both, triName(a.original.upper), 3) || mentions(both, triName(a.original.lower), 3);
    const terms = hits(both, ['julgamento', 'imagem', 'linha', 'texto', 'trigrama']) > 0;
    const lineRef = a.changingPositions.length ? a.changingPositions.some(p => new RegExp(`linha\\s*${p}\\b`).test(normalize(both))) : words(tOrig) >= 15;
    ft = 0.3 * own + 0.2 * terms + 0.2 * lineRef + 0.3 * clamp(words(tOrig) / 40);
  }

  // 6. relação entre os hexagramas
  const tRel = texts.relation || ''; const relAll = `${tRel} ${tRes}`;
  let fr = 0;
  if (a) {
    let both2;
    if (a.resulting) {
      const m = x => mentions(relAll, name(x), 4);
      const tm = [a.original.upper, a.original.lower, a.resulting.upper, a.resulting.lower].some(id => mentions(relAll, triName(id), 3));
      both2 = (m(a.original.number) && m(a.resulting.number)) || tm;
    } else both2 = words(tRel) >= 10;
    fr = 0.4 * !!both2 + 0.3 * (hits(`${tRel} ${tRes}`, task.relationTerms) > 0) + 0.3 * clamp(words(tRel) / 25);
  }

  // 7. síntese contextualizada
  const syn = s.synthesis || '';
  const certain = /com certeza|garant|vai acontecer|certamente|inevitavel|sem duvida alguma/.test(normalize(syn));
  const fs = syn ? 0.3 * clamp(words(syn) / 40) + 0.3 * clamp(hits(syn, task.contextTerms) / 2) + 0.2 * (hits(syn, task.hedgeTerms) > 0) + 0.2 * !certain : 0;

  const defs = [
    ['question', 'Formulação da pergunta', fq, 'Pergunta aberta, com o contexto, sem formulação de previsão.'],
    ['method', 'Execução correta do método', fm, 'Método escolhido e seis valores válidos lançados.'],
    ['construction', 'Construção do hexagrama', fc, 'Número do hexagrama original e trigramas superior e inferior.'],
    ['changing', 'Identificação das linhas mutáveis', fch, 'Linhas mutáveis e hexagrama resultante, ou ausência deles.'],
    ['texts', 'Interpretação dos textos', ft, 'Uso do nome, dos trigramas, do julgamento, da imagem e das linhas relevantes.'],
    ['relation', 'Relação entre hexagramas', fr, 'Relação entre original e resultante, com termos de transformação.'],
    ['synthesis', 'Síntese contextualizada', fs, 'Síntese com o contexto do cenário, em linguagem de hipótese.'],
  ];
  const criteria = defs.map(([id, label, f, note]) => ({ id, label, max: W[id], earned: Math.round(clamp(f) * W[id] * 10) / 10, note }));
  const score = Math.round(criteria.reduce((x, c) => x + c.earned, 0));
  const totalWords = words(`${tOrig} ${tRes} ${tRel} ${syn}`);
  let status;
  if (totalWords < RULES.READING_MIN_WORDS) status = 'failed';
  else if (score >= RULES.PASS_SCORE) status = 'passed';
  else if (score >= RULES.PENDING_MIN) status = 'pending';
  else status = 'failed';
  void statusFor;
  return { score, status, criteria, words: totalWords, tooShort: totalWords < RULES.READING_MIN_WORDS, expected: a };
}
