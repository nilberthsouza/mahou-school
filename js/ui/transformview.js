// Transformação de hexagramas (I Ching, Cap. 9). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { transformation } from '../core/iching.js';

const lines = (h, changing) => `<div class="tlines" role="img" aria-label="Linhas, de cima para baixo: ${h.lines.slice().reverse().map(x => (x ? 'yang' : 'yin')).join(', ')}">${h.lines.map((x, i) => `<span class="ln ${x ? 'yang' : 'yin'}${changing.includes(i + 1) ? ' changing' : ''}"></span>`).reverse().join('')}</div>`;

export function renderTransformation(cases, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  const tn = id => (tri[id] ? `${tri[id].symbol} ${tri[id].pt}` : id);
  const link = n => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;
  return cases.filter(c => cat[c.of]).map(c => {
    const t = transformation(c.of, c.positions);
    const part = (name, a, b, changed) => `<li>Trigrama ${name}: ${changed ? `${esc(tn(a))} → ${esc(tn(b))}` : `${esc(tn(a))} (sem mudança)`}</li>`;
    const mut = t.positions.length ? `Linhas mutáveis: ${t.positions.map(p => `linha ${p}`).join(', ')}.` : 'Sem linhas mutáveis.';
    const right = t.resulting
      ? `<div><p class="meta">Resultante</p><p>${link(t.resulting.number)}</p>${lines(t.resulting, [])}</div>`
      : '<div><p class="meta">Resultante</p><p>Sem linhas mutáveis, não há hexagrama resultante.</p></div>';
    return `<figure class="transform" data-hexagram="${c.of}"><figcaption><strong>${link(c.of)}</strong>. ${mut}</figcaption>
<div class="transform-body"><div><p class="meta">Original</p><p>${link(c.of)}</p>${lines(t.original, t.positions)}</div><span aria-hidden="true" class="transform-arrow">→</span>${right}</div>
${t.resulting ? `<ul class="meta">${part('superior', t.original.upper, t.resulting.upper, t.trigramsChanged.upper)}${part('inferior', t.original.lower, t.resulting.lower, t.trigramsChanged.lower)}</ul>` : ''}</figure>`;
  }).join('');
}
