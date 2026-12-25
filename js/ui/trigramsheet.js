// Ficha de trigrama (I Ching, Cap. 4). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { normalize } from '../core/grading.js';

export function filterTrigrams(list, query) {
  const q = normalize(query).trim();
  if (!q) return list.slice();
  return list.filter(t => [t.id, t.pt, t.pinyin, t.image, t.family].some(v => normalize(v).includes(q)) || t.hanzi.includes(query.trim()) || String(t.order) === q);
}

const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;
export const linesHtml = lines => `<div class="tlines" role="img" aria-label="Linhas, de baixo para cima: ${lines.map(x => (x ? 'yang' : 'yin')).join(', ')}">${lines.slice().reverse().map(x => `<span class="ln ${x ? 'yang' : 'yin'}"></span>`).join('')}</div>`;

export function renderTrigramSheet(t, ctx = {}) {
  if (!t) return '<div class="empty" role="note">Ficha indisponível para este trigrama.</div>';
  const trigrams = ctx.trigrams || {};
  const pair = trigrams[t.complement];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  return `<article class="sheet" data-trigram="${esc(t.id)}">
  <aside class="sheet-side"><div class="tcard"><span class="n">${esc(t.symbol)}</span><span class="nm">${esc(cap(t.id))}</span><small>${esc(t.pt)}</small>${linesHtml(t.lines)}</div>
    <p class="meta">${esc(t.hanzi)} · ${esc(t.pinyin)} · nº ${t.order}</p></aside>
  <div class="sheet-main">
    <header><p class="eyebrow">Trigrama · ${esc(t.hanzi)}</p><h2>${esc(cap(t.id))} — ${esc(t.pt)}</h2></header>
    <div class="banner">As correspondências (família, animal, parte do corpo, direção, estação, fase) são classificações simbólicas da tradição chinesa, e não propriedades comprovadas da natureza.</div>
    ${section('Nome e pronúncia', 'fato', `<p><strong>${esc(t.hanzi)}</strong> (${esc(t.pinyin)}), pronúncia: ${esc(t.pronunciation)}. Símbolo: ${esc(t.symbol)}.</p>`)}
    ${section('Estrutura das linhas', 'fato', `<p>${esc(t.description)}</p><p class="meta">De baixo para cima: ${t.lines.map(x => (x ? 'yang' : 'yin')).join(', ')}.</p>`)}
    ${section('Palavras-chave', '', `<ul>${t.keywords.map(k => `<li>${esc(k)}</li>`).join('')}</ul>`)}
    ${section('Atribuições do Shuogua', 'doutrina da tradição', `<dl class="ctx"><dt>Imagem natural</dt><dd>${esc(t.image)}</dd><dt>Qualidade</dt><dd>${esc(t.quality.pt)} (${esc(t.quality.pinyin)})</dd><dt>Família simbólica</dt><dd>${esc(t.family)}</dd><dt>Animal</dt><dd>${esc(t.animal)}</dd><dt>Parte do corpo</dt><dd>${esc(t.body)}</dd></dl>`)}
    ${section('Direção, estação e fase', 'doutrina da tradição', `<dl class="ctx"><dt>Céu Posterior (King Wen)</dt><dd>${esc(t.direction)}</dd><dt>Céu Anterior (Fu Xi)</dt><dd>${esc(t.earlyDirection)}</dd><dt>Estação</dt><dd>${esc(t.season)}</dd><dt>Fase (Wuxing)</dt><dd>${esc(t.element)}</dd></dl>`)}
    ${section('Simbologia', 'interpretação', `<p>${esc(t.symbolism)}</p>`)}
    ${section('Imagem do comentário', 'doutrina da tradição', `<p>${esc(t.daxiang)}</p>`)}
    ${section('Leitura psicológica', 'interpretação', `<p>${esc(t.psychological)}</p>`)}
    ${section('Para praticar', 'prática', `<p>${esc(t.practice)}</p>`)}
    ${pair ? section('Trigrama complementar', 'fato', `<p>Todas as linhas trocadas: <a href="#/trigram/${esc(pair.id)}">${esc(pair.symbol)} ${esc(pair.pt)}</a>.</p>`) : ''}
  </div></article>`;
}
