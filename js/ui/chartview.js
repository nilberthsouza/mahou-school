// Mapa das doze casas e painel de significadores (Cap. 9). Funções puras: dados in, HTML out.
import { esc } from './dom.js';
import { houseAngularity } from '../core/geomancy.js';
import { figureDotsHtml } from './figuresheet.js';

// Grade 3×4 lida da direita para a esquerda, como o escudo: IV III II I / VIII VII VI V / XII XI X IX.
const ROWS = [[4, 3, 2, 1], [8, 7, 6, 5], [12, 11, 10, 9]];
export function renderChart(chart, houses, { selected = 0 } = {}) {
  if (!chart || !chart.houses) return '';
  const info = n => houses.find(h => h.n === n) || { roman: String(n), name: '' };
  const cell = n => { const h = chart.houses[n - 1]; const i = info(n); const sel = n === selected;
    return `<button type="button" class="hcell ${houseAngularity(n)}" data-house="${n}" aria-pressed="${sel}" aria-label="Casa ${esc(i.roman)}, ${esc(i.name)}: ${esc(h.figure.la)}">
      <span class="hn">Casa ${esc(i.roman)}</span>${figureDotsHtml(h.figure)}<span class="fn">${esc(h.figure.la)}</span><span class="hk">${houseAngularity(n)}</span></button>`; };
  const extra = (label, f) => `<span class="hx"><b>${esc(label)}</b> ${esc(f.la)}</span>`;
  return `<div class="hchart" role="group" aria-label="Mapa das doze casas, lido da direita para a esquerda">${ROWS.map(r => `<div class="hrow">${r.map(cell).join('')}</div>`).join('')}
    <div class="hextra">${extra('Testemunha Direita', chart.rw)}${extra('Testemunha Esquerda', chart.lw)}${extra('Juiz', chart.judge)}${extra('Reconciliador', chart.reconciler)}</div></div>`;
}
export function renderSignificators(s, agreement, houses = []) {
  if (!s) return '';
  const nm = n => { const h = houses.find(x => x.n === n); return `Casa ${h ? h.roman : n}${h ? ` (${h.name})` : ''}`; };
  return `<div class="note interpretation"><span class="tag">Significadores</span>
    <p><b>Consulente:</b> ${esc(nm(s.consultant.n))}, ${esc(s.consultant.figure.la)}. <b>Assunto:</b> ${esc(nm(s.subject.n))}, ${esc(s.subject.figure.la)}.</p>
    <p>Relação entre as casas: ${esc(s.houseRelation.kind)}. Relação entre as figuras: ${esc(s.figureRelation.kind)}. Combinadas, as figuras dão ${esc(s.combined.la)}.</p>
    ${agreement ? `<p>${esc(agreement.text)}</p>` : ''}</div>`;
}
