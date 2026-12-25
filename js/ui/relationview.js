// Relações entre hexagramas e sequências (I Ching, Cap. 10). Funções puras: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { hexagram, relations, fuxiOrder } from '../core/iching.js';

const bin = h => h.lines.join(''); // de baixo para cima, como número binário (linha 1 = bit mais significativo)
const link = (n, cat) => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;

export function renderRelations(hexagrams, ctx = {}) {
  const cat = ctx.catalog || {};
  return hexagrams.filter(n => cat[n]).map(n => {
    const r = relations(n);
    return `<figure class="relations" data-hexagram="${n}"><figcaption><strong>${link(n, cat)}</strong></figcaption>
<dl class="meta"><dt>Nuclear</dt><dd>${link(r.nuclear, cat)}</dd><dt>Invertido</dt><dd>${link(r.reverse, cat)}${r.reverse === n ? ' (simétrico)' : ''}</dd><dt>Complementar</dt><dd>${link(r.complement, cat)}</dd><dt>Par na sequência King Wen</dt><dd>${link(r.pair, cat)}</dd></dl></figure>`;
  }).join('');
}

export function renderSequence(kind, from, to, ctx = {}) {
  const cat = ctx.catalog || {}; const fx = fuxiOrder();
  const title = kind === 'fuxi' ? 'Sequência do Céu Anterior (binária), posições' : 'Sequência King Wen, posições';
  const rows = [];
  for (let p = from; p <= to; p++) {
    const n = kind === 'fuxi' ? fx[p - 1] : p;
    if (!cat[n]) continue;
    rows.push(`<tr><td>${p}</td><td>${link(n, cat)}</td><td><code>${bin(hexagram(n))}</code></td></tr>`);
  }
  return `<div class="table-wrap"><table class="sequence" data-kind="${esc(kind)}"><caption>${title} ${from} a ${to}</caption><thead><tr><th>Posição</th><th>Hexagrama</th><th>Linhas (de baixo para cima; 1 = yang)</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
