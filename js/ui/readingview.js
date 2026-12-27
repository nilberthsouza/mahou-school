// Leitura da consulta (Cap. 10). Função pura: leitura in, HTML out.
import { esc } from './dom.js';

const sec = (title, body) => `<section class="sheet-sec"><h3>${esc(title)}</h3>${body}</section>`;
export function renderReading(r) {
  if (!r || !r.setup) return '';
  const methods = Object.values(r.methods).map(m => sec(m.title, `<ul>${m.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`)).join('');
  const s = r.significators;
  return `<div class="reading">
    <p class="meta">Pergunta: ${esc(r.setup.question)} · Casa do assunto: ${esc(String(r.setup.subjectHouse))} (${esc(r.setup.subjectName)})${r.setup.tradition ? ` · Tradição: ${esc(r.setup.tradition)}` : ''}</p>
    ${sec('Mães', `<p>${esc(r.mothers.text)}</p>`)}
    ${sec('Testemunhas', `<p>${esc(r.witnesses.text)}</p>`)}
    ${sec('Juiz', `<p>${esc(r.judge.text)}</p>`)}
    ${sec('Casas', `<p>Consulente: Casa I, ${esc(s.consultant.figure.la)}. Assunto: Casa ${esc(String(s.subject.n))}, ${esc(s.subject.figure.la)}. Relação entre as casas: ${esc(s.houseRelation.kind)}; entre as figuras: ${esc(s.figureRelation.kind)}. Combinadas, dão ${esc(s.combined.la)}. ${esc(r.agreement.text)}</p>`)}
    ${methods}
    ${sec('Cuidados', `<ul>${r.cautions.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`)}
  </div>`;
}
