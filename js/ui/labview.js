// Laboratório de Consulta e Interpretação do I Ching (Cap. 14): formulário e resultado. Funções puras, sem DOM.
import { esc } from './dom.js';

const hexOptions = (cat, blank) => `${blank ? `<option value="">${esc(blank)}</option>` : '<option value="">Escolha…</option>'}${Object.values(cat).sort((a, b) => a.n - b.n).map(h => `<option value="${h.n}">${h.n} — ${esc(h.pt)}</option>`).join('')}`;
const triOptions = tri => `<option value="">Escolha…</option>${Object.entries(tri).map(([id, t]) => `<option value="${esc(id)}">${esc(t.symbol || '')} ${esc(t.pt)} (${esc(id)})</option>`).join('')}`;

export function renderLabForm(task, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  const area = (id, label, hint, rows = 4) => `<label for="${id}"><strong>${label}</strong><br><span class="meta">${hint}</span></label><textarea id="${id}" rows="${rows}"></textarea>`;
  return `<div class="note practice"><span class="tag">Cenário</span>${esc(task.scenario)}</div>
<form id="labf" class="lab">
<section><h2>1. Formulação da pergunta</h2><p class="meta">Escreva uma pergunta aberta, adequada ao cenário, sem pedir previsão.</p><textarea id="lab-question" rows="2" aria-label="Pergunta"></textarea></section>
<section><h2>2. Escolha do método</h2><fieldset><legend class="meta">Método de lançamento</legend><label><input type="radio" name="lab-method" value="coins"> Três moedas</label> <label><input type="radio" name="lab-method" value="yarrow"> Varetas de milefólio</label></fieldset></section>
<section><h2>3. Lançamento</h2><p class="meta">Lance as seis linhas com o método escolhido e registre os valores (linha 1 embaixo).</p><button type="button" class="btn secondary" id="lab-cast">Lançar as seis linhas</button><div id="lab-values" aria-live="polite"></div></section>
<section><h2>4. Construção do hexagrama</h2><div class="row"><label>Hexagrama original <select id="lab-orig">${hexOptions(cat)}</select></label><label>Trigrama superior <select id="lab-upper">${triOptions(tri)}</select></label><label>Trigrama inferior <select id="lab-lower">${triOptions(tri)}</select></label></div></section>
<section><h2>5. Transformação</h2><fieldset><legend class="meta">Linhas mutáveis</legend>${[1, 2, 3, 4, 5, 6].map(p => `<label><input type="checkbox" id="lab-ch-${p}" value="${p}"> Linha ${p}</label>`).join(' ')}</fieldset><label>Hexagrama resultante <select id="lab-res">${hexOptions(cat, 'Sem hexagrama resultante')}</select></label></section>
<section><h2>6. Interpretação</h2>${area('lab-t-original', 'Hexagrama original', 'Nome, trigramas, julgamento, imagem e linhas relevantes (parafraseie; consulte edição impressa).')}${area('lab-t-resulting', 'Hexagrama resultante', 'Se houver, o que o resultante acrescenta.', 3)}${area('lab-t-relation', 'Relação entre os símbolos', 'Como se passa do original ao resultante.', 3)}</section>
<section><h2>7. Síntese</h2>${area('lab-syn', 'Síntese contextualizada', 'Una a consulta, a estrutura e os textos ao cenário, em linguagem de hipótese e sem certezas.', 5)}</section>
<button class="btn" type="submit">Entregar consulta</button></form><div id="lab-result"></div>`;
}

export function renderLabResult(r, task, ctx = {}) {
  const cat = ctx.catalog || {};
  const link = n => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;
  const msg = { passed: 'Aprovado', failed: 'Reprovado', pending: 'Avaliação pendente' }[r.status];
  const x = r.expected;
  const struct = x ? `<p>Para os valores lançados (${x.values.join(', ')}): original ${link(x.original.number)}; ${x.changingPositions.length ? `linhas mutáveis ${x.changingPositions.join(', ')}; resultante ${link(x.resulting.number)}` : 'sem linhas mutáveis e sem resultante'}.</p>` : '<p>Os seis valores não foram registrados, e a parte estrutural não pôde ser conferida.</p>';
  return `<div class="result ${esc(r.status)}"><div class="score">${r.score}%</div><p><strong>${msg}</strong>${r.tooShort ? ` — resposta curta demais (${r.words} palavras no total)` : ''}</p></div>
${r.status === 'pending' ? '<p class="meta">A correção automática não tem segurança suficiente para aprovar ou reprovar. Compare com as notas de referência e refaça a prova.</p>' : ''}
<div class="table-wrap"><table><thead><tr><th>Critério</th><th>Pontos</th><th>Observação</th></tr></thead><tbody>${r.criteria.map(c => `<tr><td>${esc(c.label)}</td><td>${c.earned} / ${c.max}</td><td>${esc(c.note)}</td></tr>`).join('')}</tbody></table></div>
<div class="note doctrine"><span class="tag">Conferência da estrutura</span>${struct}</div>
<div class="note doctrine"><span class="tag">Resposta de referência</span>${esc(task.referenceNotes)}</div>`;
}
