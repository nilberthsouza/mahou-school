// Estudos de caso e diário geomântico (Cap. 12). Funções puras: dados in, HTML out.
import { esc } from './dom.js';
import { renderChart } from './chartview.js';
import { houseChart, shieldFromIds } from '../core/geomancy.js';
import { GEO_DIARY_ISSUE_TEXT, geoDiaryToText } from '../core/geomancy-cases.js';

export function renderCase(r, houses) {
  const chart = houseChart(shieldFromIds(r.mothers));
  return `<article class="geocase"><h3>${esc(r.theme)}</h3>
   <ol class="steps">${r.steps.map(s => `<li><b>${esc(s.label)}.</b> ${esc(s.text)}</li>`).join('')}</ol>
   ${renderChart(chart, houses)}
   <h4>Perfeições (Casa I e Casa ${esc(String(r.subjectHouse))})</h4><ul>${r.perfections.map(p => `<li>${esc(p.title)}: ${p.holds ? 'ocorre' : 'não ocorre'}. ${esc(p.detail)}</li>`).join('')}</ul></article>`;
}
export function renderLenses(l) {
  return `<div class="lenses">${l.lenses.map(x => `<section class="sheet-sec"><h3>${esc(x.title)}</h3><ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`).join('')}<p class="meta">${esc(l.note)}</p></div>`;
}
export function renderGeoDiaryList(list) {
  if (!list.length) return '<p class="meta">Nenhuma consulta registrada ainda.</p>';
  return `<ul class="diarylist">${list.map(e => `<li><b>${esc(e.date)}</b> — ${esc(e.question)} <button class="btn secondary" type="button" data-gedit="${esc(e.id)}">Editar</button> <button class="btn secondary" type="button" data-gdel="${esc(e.id)}">Excluir</button><pre class="meta">${esc(geoDiaryToText(e))}</pre></li>`).join('')}</ul>`;
}
export const issueText = k => GEO_DIARY_ISSUE_TEXT[k] || k;
