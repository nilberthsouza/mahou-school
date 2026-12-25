// Simulador de consulta (I Ching, Cap. 8). Funções puras: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';

const lineKind = l => `${l.yang ? 'yang' : 'yin'} ${l.changing ? 'mutável' : 'fixa'}`;
const hexLink = (n, catalog) => `<a href="#/hexagram/${n}">${n} — ${esc(catalog[n] ? catalog[n].pt : '')}</a>`;

export function renderCastStep(entry, method) {
  const l = entry.line;
  const head = `<strong>Linha ${entry.pos}</strong>`;
  if (method === 'coins') {
    const faces = entry.faces.map(f => (f ? 'cara (3)' : 'coroa (2)')).join(', ');
    return `<li data-line="${entry.pos}">${head}: ${faces}. Soma ${entry.sum} → ${esc(lineKind(l))}.</li>`;
  }
  const ch = entry.trace.changes.map((c, i) => `mudança ${i + 1}: monte esquerdo ${c.left}, direito ${c.right}, retiradas ${c.removed}`).join('; ');
  return `<li data-line="${entry.pos}">${head}: ${ch}. Restam ${entry.trace.remaining}; ${entry.trace.remaining} ÷ 4 = ${l.value} → ${esc(lineKind(l))}.</li>`;
}

export const renderCastSteps = cast => `<ol class="cast-steps">${cast.lines.map(e => renderCastStep(e, cast.method)).join('')}</ol>`;

export function renderCastResult(cast, ctx = {}) {
  const catalog = ctx.catalog || {};
  const steps = cast.lines.map(e => renderCastStep(e, cast.method)).join('');
  const { original, changingPositions, resulting } = cast.reading;
  const rows = cast.lines.slice().reverse().map(e => `<span class="ln ${e.line.yang ? 'yang' : 'yin'}${e.line.changing ? ' changing' : ''}" title="Linha ${e.pos}: ${esc(lineKind(e.line))}"></span>`).join('');
  return `<section class="cast-result" aria-live="polite">
  <ol class="cast-steps">${steps}</ol>
  <div class="tlines cast-lines" role="img" aria-label="Hexagrama obtido, de cima para baixo">${rows}</div>
  <p><strong>Hexagrama original:</strong> ${hexLink(original.number, catalog)}.</p>
  <p><strong>Linhas mutáveis:</strong> ${changingPositions.length ? changingPositions.join(', ') : 'sem linhas mutáveis'}.</p>
  ${resulting ? `<p><strong>Hexagrama resultante:</strong> ${hexLink(resulting.number, catalog)}.</p>` : '<p class="meta">Sem linhas mutáveis, não há hexagrama resultante.</p>'}
  <p class="meta">Isto é uma simulação didática com números pseudoaleatórios. O resultado não é previsão e não tem comprovação científica; use-o para praticar a construção do hexagrama.</p>
</section>`;
}
