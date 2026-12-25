// Visão do escudo geomântico (Cap. 6). Função pura: escudo in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { SHIELD_ROWS, SHIELD_POSITIONS } from '../core/geomancy.js';
import { figureDotsHtml } from './figuresheet.js';

export function renderShield(s, { selected = '' } = {}) {
  if (!s || !s.byId) return '';
  const label = Object.fromEntries(SHIELD_POSITIONS.map(p => [p.id, p]));
  const cell = id => { const f = s.byId[id]; const sel = id === selected;
    return `<button type="button" class="scell ${esc(label[id].kind)}" data-pos="${esc(id)}" aria-pressed="${sel}" aria-label="${esc(label[id].label)}: ${esc(f.la)}">
      ${figureDotsHtml(f)}<span class="pl">${esc(label[id].label)}</span><span class="fn">${esc(f.la)}</span></button>`; };
  return `<div class="shield" role="group" aria-label="Escudo geomântico, lido da direita para a esquerda">${SHIELD_ROWS.map(r => `<div class="srow n${r.length}">${r.map(cell).join('')}</div>`).join('')}</div>`;
}
