// Ficha de figura geomântica (Cap. 3). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { figure, reverseFigure, invertFigure, LINE_NAMES } from '../core/geomancy.js';
import { signElement } from '../core/geomancy-tools.js';

// Desenha a figura em pontos, de cima para baixo (Fogo a Terra).
export function figureDotsHtml(f) {
  return `<div class="figdots" role="img" aria-label="${esc(f.la)}: ${f.dots.map((d, i) => `${LINE_NAMES[i]} ${d === 1 ? 'um ponto' : 'dois pontos'}`).join('; ')}">${f.dots.map(d => `<span class="fl">${'<i class="pt"></i>'.repeat(d)}</span>`).join('')}</div>`;
}
const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;
const link = (s, f) => (s ? `<a href="#/figure/${esc(s.id)}">${esc(s.la)} (${esc(s.pt)}, <code>${esc(f.bits)}</code>)</a>` : `${esc(f.la)} (a própria figura)`);

export function renderFigureSheet(s, ctx = {}) {
  if (!s) return '<div class="empty" role="note">Ficha indisponível para esta figura.</div>';
  const f = figure(s.id); const all = ctx.figures || {};
  const rev = reverseFigure(f), inv = invertFigure(f);
  return `<article class="sheet" data-figure="${esc(s.id)}">
  <aside class="sheet-side"><div class="tcard figcard">${figureDotsHtml(f)}<span class="nm">${esc(s.la)}</span><small>${esc(s.pt)}</small></div>
    <p class="meta">Código <code>${esc(f.bits)}</code> · ${f.totalDots} pontos</p></aside>
  <div class="sheet-main">
    <header><p class="eyebrow">Figura geomântica</p><h2>${esc(s.la)} — ${esc(s.pt)}</h2></header>
    <div class="banner">As correspondências abaixo são doutrina da tradição geomântica medieval europeia, e não fatos comprovados. Os autores divergem em alguns pontos.</div>
    ${section('Estrutura', 'fato', `<p>Linhas de cima para baixo: ${f.dots.map((d, i) => `${esc(LINE_NAMES[i])} (${d === 1 ? 'ímpar, 1' : 'par, 0'})`).join(', ')}. Código binário do curso: <code>${esc(f.bits)}</code>, ${f.totalDots} pontos no total.</p>`)}
    ${section('Palavras-chave', '', `<ul>${s.keywords.map(k => `<li>${esc(k)}</li>`).join('')}</ul>`)}
    ${section('Correspondências', 'doutrina da tradição', `<dl class="ctx"><dt>Planeta</dt><dd>${esc(s.planet)}${s.planetNote ? ` (${esc(s.planetNote)})` : ''}</dd><dt>Signo</dt><dd>${esc(s.sign)}, signo de ${esc(signElement(s.sign))}${s.signNote ? `. ${esc(s.signNote)}` : ''}</dd><dt>Elemento da figura</dt><dd>${esc(s.element)}</dd><dt>Qualidade</dt><dd>${esc(s.quality)}</dd><dt>Movimento</dt><dd>${esc(s.movement)}</dd></dl>`)}
    ${section('Interpretação geral', 'interpretação', `<p>${esc(s.summary)}</p>`)}
    ${section('Favorável ou desfavorável', 'doutrina da tradição', `<p>Tendência tradicional: <strong>${esc(s.tendency)}</strong>.</p><p>${esc(s.context)}</p>`)}
    ${section('Figuras relacionadas', 'fato', `<ul><li>De cabeça para baixo: ${link(all[rev.id], rev)}</li><li>Invertida (linhas trocadas): ${link(all[inv.id], inv)}</li></ul>`)}
  </div></article>`;
}
