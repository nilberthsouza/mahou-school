// Visão das quatro Mães (Cap. 5). Função pura: resultado in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { LINE_NAMES } from '../core/geomancy.js';
import { figureDotsHtml } from './figuresheet.js';

export function renderMothers(r) {
  if (!r || !r.mothers) return '';
  return `<div class="mothers">${r.mothers.map((m, i) => `<section class="mother" aria-label="${i + 1}ª Mãe">
    <h3>${i + 1}ª Mãe</h3>${figureDotsHtml(m)}<p class="nm"><a href="#/figure/${esc(m.id)}">${esc(m.la)}</a> <small>(${esc(m.pt)}, <code>${esc(m.bits)}</code>)</small></p>
    ${r.counts ? `<ul class="meta">${r.counts[i].map((n, k) => `<li>${esc(LINE_NAMES[k])}: <b>${n}</b> → ${n % 2 ? 'ímpar, 1 ponto' : 'par, 2 pontos'}</li>`).join('')}</ul>` : `<p class="meta">Método digital: sem contagem, cada linha é um bit sorteado.</p>`}
  </section>`).join('')}</div>`;
}
