// Renderização de blocos de aula e exercícios reutilizáveis. Sem regras de negócio.
import { esc } from './dom.js';
import { makeRng, hashSeed, shuffle } from '../core/rng.js';
import { renderCardSheet } from './cardsheet.js';
import { renderTrigramSheet } from './trigramsheet.js';
import { renderHexagramList } from './hexagramsheet.js';
import { renderLinesAnalysis } from './linesview.js';
import { renderWingSheet } from './wingsheet.js';
import { renderTransformation } from './transformview.js';
import { renderRelations, renderSequence } from './relationview.js';
import { renderConsultation } from './consultview.js';
import { renderSchoolSheet } from './schoolsheet.js';
import { renderCaseStudy, renderDiaryEntry } from './casestudy.js';
import { renderFigureSheet } from './figuresheet.js';
import { renderShield } from './shieldview.js';
import { renderCombine } from './xorview.js';
import { renderHouseCards } from './housesheet.js';
import { renderChart } from './chartview.js';
import { renderReading } from './readingview.js';
import { renderCase, renderLenses } from './casesview.js';
import { buildCase, compareLenses } from '../core/geomancy-cases.js';
import { interpretConsultation } from '../core/geomancy-reading.js';
import { shieldFromIds, houseChart, figure as geoFigure } from '../core/geomancy.js';

const KINDS = { fact: 'Fato histórico documentado', doctrine: 'Doutrina da tradição', interpretation: 'Interpretação esotérica', practice: 'Prática contemporânea', claim: 'Alegação sem comprovação' };

function exerciseHtml(b, solved) {
  const q = `<p class="q" id="q-${esc(b.id)}">${esc(b.q)}</p>`;
  const ok = `<p class="feedback ok">✓ ${esc(b.e || 'Correto.')}</p>`;
  if (b.ex === 'mcq') {
    if (solved) return q + b.o.map((o, i) => `<div class="opt ${i === b.a ? 'right' : ''}">${i === b.a ? '✓ ' : ''}${esc(o)}</div>`).join('') + ok;
    return `<fieldset><legend>${esc(b.q)}</legend>${b.o.map((o, i) => `<label class="opt"><input type="radio" name="ex-${esc(b.id)}" value="${i}"> <span>${esc(o)}</span></label>`).join('')}</fieldset>
      <button class="btn" data-act="check">Verificar</button><p class="feedback" aria-live="polite"></p>`;
  }
  if (b.ex === 'match') {
    if (solved) return q + b.pairs.map(p => `<div class="matchrow"><span>${esc(p[0])}</span><span>→ ${esc(p[1])}</span></div>`).join('') + ok;
    const rights = shuffle(b.pairs.map(p => p[1]), makeRng(hashSeed(b.id)));
    return q + b.pairs.map((p, i) => `<div class="matchrow"><label for="m-${esc(b.id)}-${i}">${esc(p[0])}</label>
      <select id="m-${esc(b.id)}-${i}" data-left="${i}"><option value="">Selecione…</option>${rights.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select></div>`).join('')
      + `<button class="btn" data-act="check">Verificar</button><p class="feedback" aria-live="polite"></p>`;
  }
  if (b.ex === 'order') {
    if (solved) return q + `<ol>${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ol>` + ok;
    let items = shuffle(b.items, makeRng(hashSeed(b.id)));
    if (items.join() === b.items.join()) items = items.slice(1).concat(items[0]);
    return q + `<ol class="orderlist">${items.map(i => `<li data-v="${esc(i)}"><span>${esc(i)}</span><span class="mv"><button class="btn secondary" data-act="up" aria-label="Mover para cima">↑</button><button class="btn secondary" data-act="down" aria-label="Mover para baixo">↓</button></span></li>`).join('')}</ol>
      <button class="btn" data-act="check">Verificar</button><p class="feedback" aria-live="polite"></p>`;
  }
  return '';
}

// data (opcional): { cards: {id→carta}, sheets: {id→ficha} } para blocos cardsheet.
export function renderBlocks(blocks, isSolved, data = {}) {
  return blocks.map(b => {
    switch (b.type) {
      case 'h': return `<h3>${esc(b.text)}</h3>`;
      case 'p': return `<p>${esc(b.text)}</p>`;
      case 'quote': return `<blockquote>${esc(b.text)}</blockquote>`;
      case 'list': return `<ul>${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
      case 'table': return `<div class="table-wrap"><table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'note': return `<div class="note ${esc(b.kind)}"><span class="tag">${esc(KINDS[b.kind] || b.kind)}</span>${esc(b.text)}</div>`;
      case 'example': return `<div class="example"><strong>Exemplo.</strong> ${esc(b.text)}</div>`;
      case 'flashcards': return `<div class="flash" aria-label="Cartões de memorização">${b.cards.map(c => `<button type="button" aria-pressed="false" data-front="${esc(c[0])}" data-back="${esc(c[1])}"><span class="front">${esc(c[0])}</span><span class="back"></span></button>`).join('')}</div>`;
      case 'cardsheet': return renderCardSheet((data.sheets || {})[b.card], (data.cards || {})[b.card], data);
      case 'trigramsheet': return renderTrigramSheet((data.trigrams || {})[b.trigram], data);
      case 'figuresheet': return renderFigureSheet((data.figures || {})[b.figure], data);
      case 'shield': return `<figure class="shieldfig">${renderShield(shieldFromIds(b.mothers))}<figcaption class="meta">${esc(b.caption || '')}</figcaption></figure>`;
      case 'combine': return `<figure class="shieldfig">${renderCombine(geoFigure(b.a), geoFigure(b.b))}<figcaption class="meta">${esc(b.caption || '')}</figcaption></figure>`;
      case 'housesheet': return renderHouseCards(((data.houses || [])).filter(h => !b.houses || b.houses.includes(h.n)));
      case 'housechart': return `<figure class="shieldfig">${renderChart(houseChart(shieldFromIds(b.mothers)), data.houses || [])}<figcaption class="meta">${esc(b.caption || '')}</figcaption></figure>`;
      case 'geocase': { const c = (data.geoCases || []).find(x => x.id === b.caseId); return c ? `<figure class="shieldfig">${renderCase(buildCase(c, data.figures || {}, data.houses || [], data.adv), data.houses || [])}${b.lenses ? renderLenses(compareLenses(houseChart(shieldFromIds(c.mothers)), data.figures || {}, data.houses || [], data.adv, { subjectHouse: c.subjectHouse })) : ''}<figcaption class="meta">${esc(b.caption || '')}</figcaption></figure>` : ''; }
      case 'reading': return `<figure class="shieldfig">${renderReading(interpretConsultation(houseChart(shieldFromIds(b.mothers)), data.figures || {}, data.houses || [], { question: b.question, subjectHouse: b.subjectHouse, tradition: b.tradition || '' }))}<figcaption class="meta">${esc(b.caption || '')}</figcaption></figure>`;
      case 'consultation': return renderConsultation(b.cases, data);
      case 'relations': return renderRelations(b.hexagrams, data);
      case 'sequence': return renderSequence(b.kind, b.from, b.to, data);
      case 'transformation': return renderTransformation(b.cases, data);
      case 'casestudy': return renderCaseStudy(b.cases, data);
      case 'diaryentry': return renderDiaryEntry(b.entries, data);
      case 'schoolsheet': return renderSchoolSheet((data.schools || {})[b.school]);
      case 'wingsheet': return renderWingSheet((data.wings || {})[b.wing]);
      case 'linesanalysis': return renderLinesAnalysis(b.hexagrams, data);
      case 'hexagramlist': return renderHexagramList(b.hexagrams, data);
      case 'exercise': { const s = isSolved(b.id); return `<div class="exercise ${s ? 'solved' : ''}" data-ex="${esc(b.id)}">${exerciseHtml(b, s)}</div>`; }
      default: return '';
    }
  }).join('\n');
}

// Liga os handlers; onSolved(exId) é chamado ao acertar um exercício.
export function bindBlocks(root, blocks, onSolved) {
  const byId = Object.fromEntries(blocks.filter(b => b.type === 'exercise').map(b => [b.id, b]));
  root.addEventListener('click', e => {
    const tab = e.target.closest('[data-school-tab]');
    if (tab) {
      const sheet = tab.closest('.sheet');
      sheet.querySelectorAll('[data-school-tab]').forEach(b => b.setAttribute('aria-pressed', String(b === tab)));
      sheet.querySelectorAll('[data-school]').forEach(p => { p.hidden = p.dataset.school !== tab.dataset.schoolTab; });
      return;
    }
    const fl = e.target.closest('.flash button');
    if (fl) {
      const on = fl.getAttribute('aria-pressed') !== 'true';
      fl.setAttribute('aria-pressed', on);
      fl.querySelector('.back').textContent = on ? fl.dataset.back : '';
      return;
    }
    const btn = e.target.closest('[data-act]');
    const box = e.target.closest('.exercise');
    if (!btn || !box) return;
    const b = byId[box.dataset.ex];
    const fb = box.querySelector('.feedback');
    if (btn.dataset.act === 'up' || btn.dataset.act === 'down') {
      const li = btn.closest('li'); const sib = btn.dataset.act === 'up' ? li.previousElementSibling : li.nextElementSibling;
      if (sib) btn.dataset.act === 'up' ? li.parentNode.insertBefore(li, sib) : li.parentNode.insertBefore(sib, li);
      btn.focus(); return;
    }
    let ok = false;
    if (b.ex === 'mcq') {
      const sel = box.querySelector('input:checked');
      if (!sel) { fb.className = 'feedback bad'; fb.textContent = 'Selecione uma alternativa.'; return; }
      ok = Number(sel.value) === b.a;
    } else if (b.ex === 'match') {
      const sels = [...box.querySelectorAll('select')];
      ok = sels.every(s => s.value === b.pairs[Number(s.dataset.left)][1]);
    } else if (b.ex === 'order') {
      ok = [...box.querySelectorAll('li')].map(li => li.dataset.v).join('|') === b.items.join('|');
    }
    if (ok) { box.className = 'exercise solved'; box.innerHTML = exerciseHtml(b, true); onSolved(b.id); }
    else { fb.className = 'feedback bad'; fb.textContent = 'Ainda não. Revise o conteúdo da aula e tente de novo.'; }
  });
}
