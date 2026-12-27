// Técnicas avançadas (Cap. 11). Funções puras: dados in, HTML out.
import { esc } from './dom.js';

export function renderPerfections(list) {
  return `<ul class="perf">${list.map(p => `<li><b>${esc(p.title)}:</b> ${p.holds ? 'ocorre' : 'não ocorre'}. ${esc(p.detail)}</li>`).join('')}</ul>`;
}
export function renderViaPuncti(v, figures) {
  const la = id => figures[id] ? figures[id].la : id;
  return `<ol class="via">${v.steps.map((s, i) => `<li>${i === 0 ? `Começa em ${esc(s.label)}: ${esc(la(s.figure))}.` : `Combina com ${esc(s.label)} (${esc(la(s.with))}) e resulta em ${esc(la(s.figure))}.`}</li>`).join('')}</ol>
  <p class="meta">Resultado final: ${esc(la(v.final))}. Modelo didático do curso: as fontes divergem na construção da Via Puncti.</p>`;
}
export function renderProfiles(rows) {
  return `<table class="tbl"><thead><tr><th>Figura</th><th>Planeta</th><th>Signo</th><th>Dignidade</th><th>Dia</th><th>Elemento e direção</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.la)}</td><td>${esc(r.planet)}</td><td>${esc(r.sign)}</td><td>${esc(r.dignity)}</td><td>${esc(r.day || '—')}</td><td>${esc(r.element)}: ${esc(r.direction)}</td></tr>`).join('')}</tbody></table>`;
}
