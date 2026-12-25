// Consulta completa (I Ching, Cap. 11): valores, original, nuclear, resultante e convenção. Função pura, sem DOM.
import { esc } from './dom.js';
import { analyzeConsultation, ZHUXI_TEXT } from '../core/iching.js';

export function renderConsultation(cases, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  const link = n => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;
  const tn = id => (tri[id] ? `${tri[id].symbol} ${tri[id].pt}` : id);
  return cases.filter(c => Array.isArray(c.values) && c.values.length === 6 && c.values.every(v => [6, 7, 8, 9].includes(v))).map(c => {
    const a = analyzeConsultation(c.values);
    const vals = a.values.map((v, i) => `<li>linha ${i + 1}: <strong>${v}</strong> (${v === 7 || v === 9 ? 'yang' : 'yin'}${v === 6 || v === 9 ? ', mutável' : ', fixa'})</li>`).join('');
    const mut = a.changingPositions.length ? `Linhas mutáveis: ${a.changingPositions.map(p => `linha ${p}`).join(', ')}.` : 'Sem linhas mutáveis.';
    const res = a.resulting ? `<li>Resultante: ${link(a.resulting.number)}</li>` : '';
    return `<figure class="consultation">${c.question ? `<figcaption>Pergunta: ${esc(c.question)}</figcaption>` : ''}
<ul class="meta values">${vals}</ul>
<ul><li>Original: ${link(a.original.number)} (trigrama superior ${esc(tn(a.original.upper))}; trigrama inferior ${esc(tn(a.original.lower))})</li><li>Nuclear: ${link(a.nuclear)}</li>${res}</ul>
<p class="meta">${mut} Convenção atribuída a Zhu Xi: ${esc(ZHUXI_TEXT[a.rule.code])}.</p></figure>`;
  }).join('');
}
