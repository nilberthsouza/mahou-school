// Visão da combinação de duas figuras, linha a linha (Cap. 7). Pura: figuras in, HTML out.
import { esc } from './dom.js';
import { combineSteps } from '../core/geomancy.js';
import { figureDotsHtml } from './figuresheet.js';

const dots = n => (n ? '●' : '●●');
export function renderCombine(a, b) {
  if (!a || !b) return '';
  const { steps, result } = combineSteps(a, b);
  const head = f => `<div class="xfig">${figureDotsHtml(f)}<span class="fn">${esc(f.la)}</span><span class="meta">${esc(f.bits)}</span></div>`;
  return `<div class="xor" role="group" aria-label="Combinação de ${esc(a.la)} com ${esc(b.la)}">
    <div class="xhead">${head(a)}<span class="op" aria-hidden="true">⊕</span>${head(b)}<span class="op" aria-hidden="true">=</span>${head(result)}</div>
    <div class="xrows">${steps.map(s => `<div class="xrow"><span class="xl">${esc(s.line)}</span><span>${dots(s.a)}</span><span>${dots(s.b)}</span><span>${dots(s.r)}</span><span class="meta">${esc(s.rule)}</span></div>`).join('')}</div>
  </div>`;
}
