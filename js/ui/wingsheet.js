// Ficha de um segmento das Dez Asas (I Ching, Cap. 7). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';

const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;

export function renderWingSheet(w) {
  if (!w) return '<div class="empty" role="note">Ficha indisponível para este segmento.</div>';
  const range = w.range ? `Hexagramas ${w.range[0]} a ${w.range[1]}` : 'Não segue a ordem dos hexagramas';
  return `<article class="sheet wing" data-wing="${esc(w.id)}">
  <aside class="sheet-side"><div class="tcard"><span class="n">${w.order}</span><span class="nm">${esc(w.hanzi)}</span><small>${esc(w.title)}</small></div>
    <p class="meta">${esc(w.pinyin)} · ${esc(range)}</p></aside>
  <div class="sheet-main">
    <header><p class="eyebrow">Dez Asas · segmento ${w.order} de 10</p><h2>${esc(w.title)} — ${esc(w.pt)}</h2><p class="meta">${esc(w.theme)}</p></header>
    <div class="banner">Questões de autoria e datação das Dez Asas são debatidas; a atribuição a Confúcio é uma tradição, e as datações acadêmicas variam. Os resumos abaixo são paráfrases didáticas.</div>
    ${section('Contexto', 'fato', `<p>${esc(w.context)}</p>`)}
    ${section('Conteúdo', 'fato', `<p>${esc(w.content)}</p>`)}
    ${section('Conceitos fundamentais', 'doutrina da tradição', `<ul>${w.concepts.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`)}
    ${section('Relação com os hexagramas', 'fato', `<p>${esc(w.hexagramRelation)}</p>`)}
    ${section('Autoria e atribuição', 'doutrina da tradição', `<p>${esc(w.authorship)}</p>`)}
    ${section('Interpretação filosófica', 'interpretação', `<p>${esc(w.philosophical)}</p>`)}
    ${section('Exemplo de aplicação', 'prática', `<p>${esc(w.example)}</p>`)}
  </div></article>`;
}
