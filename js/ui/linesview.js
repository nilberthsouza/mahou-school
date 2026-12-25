// Análise das seis linhas de um hexagrama (I Ching, Cap. 6). Função pura: dados in, HTML out.
import { esc } from './dom.js';
import { analyzeLines } from '../core/iching.js';
import { linesHtml } from './trigramsheet.js';

const yn = v => (v ? 'sim' : 'não');

export function renderLinesAnalysis(numbers, ctx = {}) {
  const cat = ctx.catalog || {};
  return numbers.filter(n => cat[n]).map(n => {
    const a = analyzeLines(n);
    const rows = a.lines.slice().reverse().map(l => `<tr data-proper="${l.proper}"><th scope="row">Linha ${l.pos}</th><td>${esc(l.name)}</td><td>${l.yang ? 'yang' : 'yin'}</td><td>${yn(l.proper)}</td><td>${l.central ? 'sim (central)' : 'não'}</td><td>${yn(l.corresponds)} (com a ${l.partner})</td></tr>`).join('');
    return `<figure class="lines-analysis" data-hexagram="${n}"><figcaption><strong>${n} — ${esc(cat[n].pt)}</strong>: ${a.properCount} de 6 linhas em posição própria; ${a.correspondCount} de 6 com correspondência.</figcaption>
<div class="lines-analysis-body">${linesHtml(a.lines.map(l => (l.yang ? 1 : 0)))}<div class="table-wrap"><table><thead><tr><th scope="col">Posição</th><th scope="col">Nome</th><th scope="col">Tipo</th><th scope="col">Posição própria</th><th scope="col">Central</th><th scope="col">Corresponde</th></tr></thead><tbody>${rows}</tbody></table></div></div></figure>`;
  }).join('');
}
