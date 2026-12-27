// Cartas das doze casas e leitura de uma figura em uma casa (Cap. 8). Funções puras: dados in, HTML out.
import { esc } from './dom.js';
import { houseOpposite, houseTrines } from '../core/geomancy-tools.js';

export function renderHouseCards(houses) {
  if (!Array.isArray(houses) || !houses.length) return '';
  return `<div class="hgrid">${houses.map(h => `<article class="hcard" id="casa-${h.n}"><h3>Casa ${esc(h.roman)} <span class="meta">${esc(h.name)}</span></h3>
    <p>${esc(h.summary)}</p><ul>${h.themes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="meta">Signo natural: ${esc(h.sign)}. Casa oposta: ${esc(String(houseOpposite(h.n)))}. Trígonos: ${houseTrines(h.n).map(esc).join(' e ')}.</p></article>`).join('')}</div>`;
}
export function renderHouseReading(r) {
  if (!r) return '';
  return `<div class="note interpretation"><span class="tag">${esc(r.kind)}</span><p>${esc(r.text)}</p><p class="meta">${esc(r.caution)}</p></div>`;
}
