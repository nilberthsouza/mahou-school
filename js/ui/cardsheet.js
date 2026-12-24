// Ficha de carta (UI_specs §5.5). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { normalize } from '../core/grading.js';

export function roman(n) {
  if (n === 0) return '0';
  const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = ''; for (const [v, s] of t) while (n >= v) { r += s; n -= v; }
  return r;
}

export const SCHOOLS = [['rws', 'Rider-Waite-Smith'], ['marseille', 'Marselha'], ['thoth', 'Thoth']];

export function filterCards(list, query) {
  const q = normalize(query).trim();
  if (!q) return list.slice();
  return list.filter(c => normalize(c.name).includes(q) || String(c.number) === q || roman(c.number).toLowerCase() === q);
}

const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;

export function renderCardSheet(sheet, card, ctx = {}) {
  if (!sheet || !card) return '<div class="empty" role="note">Ficha indisponível para esta carta.</div>';
  const cards = ctx.cards || {}; const sheets = ctx.sheets || {};
  const num = roman(card.number);
  const comb = sheet.combinations.map(c => {
    const other = cards[c.with]; const name = other ? other.name : c.with;
    const label = sheets[c.with] ? `<a href="#/card/${esc(c.with)}">${esc(name)}</a>` : esc(name);
    return `<li><strong>${label}:</strong> ${esc(c.text)}</li>`;
  }).join('');
  const tabs = SCHOOLS.map(([k, label]) => `<button type="button" class="school-tab" data-school-tab="${k}" aria-pressed="${k === 'rws'}">${esc(label)}</button>`).join('');
  const panels = SCHOOLS.map(([k, label]) => `<div class="school-panel" data-school="${k}" ${k === 'rws' ? '' : 'hidden'}><p><strong>${esc(label)}.</strong> ${esc(sheet.schools[k])}</p></div>`).join('');
  return `<article class="sheet" data-card="${esc(card.id)}">
  <aside class="sheet-side"><div class="tcard"><span class="n">${esc(num)}</span><span class="nm">${esc(card.name)}</span><small>Arcano Maior</small>${card.goldenDawn ? `<small>Golden Dawn: ${esc(card.goldenDawn)}</small>` : ''}</div>
    <p class="meta">${esc(card.en)} · nº ${card.number}</p></aside>
  <div class="sheet-main">
    <header><p class="eyebrow">Arcano Maior · ${esc(num)}</p><h2>${esc(card.name)}</h2></header>
    <div class="banner">Os campos de aplicação (amor, trabalho, finanças e desenvolvimento pessoal) são leituras simbólicas: não são previsões nem aconselhamento profissional.</div>
    ${section('Representação visual', 'descrição', `<p>${esc(sheet.visual)}</p><ul>${sheet.elements.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`)}
    ${section('Simbologia', 'interpretação', `<p>${esc(sheet.symbolism)}</p>`)}
    ${section('Interpretação tradicional', 'interpretação', `<p>${esc(sheet.traditional)}</p>`)}
    ${section('Interpretação psicológica', 'interpretação', `<p>${esc(sheet.psychological)}</p>`)}
    ${section('Interpretação espiritual', 'doutrina da tradição', `<p>${esc(sheet.spiritual)}</p>`)}
    <div class="two"><div>${section('Posição normal', '', `<p>${esc(sheet.upright)}</p>`)}</div><div>${section('Invertida', '', `<p>${esc(sheet.reversed)}</p>`)}</div></div>
    ${section('Por contexto', '', `<dl class="ctx"><dt>Amor</dt><dd>${esc(sheet.love)}</dd><dt>Trabalho</dt><dd>${esc(sheet.work)}</dd><dt>Finanças</dt><dd>${esc(sheet.money)}</dd><dt>Desenvolvimento pessoal</dt><dd>${esc(sheet.growth)}</dd></dl>`)}
    ${section('Combinações relevantes', '', `<ul>${comb}</ul>`)}
    ${section('Exemplos de aplicação', '', `<ul>${sheet.examples.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`)}
    ${section('Comparação entre escolas', '', `<div class="school-tabs" role="group" aria-label="Escola">${tabs}</div>${panels}`)}
  </div></article>`;
}
