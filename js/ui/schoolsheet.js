// Ficha de uma escola ou tradição interpretativa (I Ching, Cap. 12). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';

const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;

export function renderSchoolSheet(s) {
  if (!s) return '<div class="empty" role="note">Ficha indisponível para esta tradição.</div>';
  return `<article class="sheet school" data-school="${esc(s.id)}">
  <div class="sheet-main">
    <header><p class="eyebrow">${esc(s.nature)} · ${esc(s.term)}</p><h2>${esc(s.pt)}</h2><p class="meta">${esc(s.period)}</p></header>
    <div class="banner">O I Ching não possui uma única tradição interpretativa. Esta ficha descreve uma entre várias, em linhas gerais; datações, autorias e fronteiras entre escolas variam e são debatidas.</div>
    ${section('Pergunta que a tradição faz ao texto', 'interpretação', `<p>${esc(s.question)}</p>`)}
    ${section('Ênfases', 'doutrina da tradição', `<ul>${s.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`)}
    ${section('Como lê', 'doutrina da tradição', `<p>${esc(s.method)}</p>`)}
    ${section('Figuras associadas', 'fato', `<ul>${s.figures.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`)}
    ${section('Limites e debates', 'fato', `<p>${esc(s.limits)}</p>`)}
    ${section('Exemplo de uso', 'prática', `<p>${esc(s.example)}</p>`)}
  </div></article>`;
}
