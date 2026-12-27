// Laboratório de Construção e Interpretação Geomântica (Cap. 13): formulário e resultado. Funções puras, sem DOM.
import { esc } from './dom.js';
import { FIGURES, METHODS } from '../core/geomancy.js';
import { SHIELD_FIELDS } from '../core/geomancy-lab.js';

const LABELS = { d1: '1ª Filha', d2: '2ª Filha', d3: '3ª Filha', d4: '4ª Filha', n1: '1ª Sobrinha', n2: '2ª Sobrinha', n3: '3ª Sobrinha', n4: '4ª Sobrinha', rw: 'Testemunha Direita', lw: 'Testemunha Esquerda', judge: 'Juiz', reconciler: 'Reconciliador' };
const figOpts = () => `<option value="">Escolha…</option>${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)}</option>`).join('')}`;

export function renderGeoLabForm(task, ctx = {}) {
  const houses = ctx.houses || [];
  const area = (id, label, hint, rows = 4) => `<label for="${id}"><strong>${label}</strong><br><span class="meta">${hint}</span></label><textarea id="${id}" rows="${rows}"></textarea>`;
  const sel = (id, label, opts) => `<label>${label} <select id="${id}">${opts}</select></label>`;
  return `<div class="note practice"><span class="tag">Cenário</span>${esc(task.scenario)}</div>
<form id="glabf" class="lab">
<section><h2>1. Pergunta e casa do assunto</h2><p class="meta">Escreva uma pergunta aberta, adequada ao cenário, sem pedir previsão, e escolha a casa do assunto antes de gerar as figuras.</p><textarea id="glab-question" rows="2" aria-label="Pergunta"></textarea>
 ${sel('glab-house', 'Casa do assunto', `<option value="">Escolha…</option>${houses.map(h => `<option value="${h.n}">Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('')}`)}</section>
<section><h2>2. Geração das quatro Mães</h2>${sel('glab-method', 'Método', `<option value="">Escolha…</option>${METHODS.map(m => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('')}`)}
 <button type="button" class="btn secondary" id="glab-cast">Gerar as quatro Mães</button><div id="glab-mothers" aria-live="polite" class="meta"></div></section>
<section><h2>3. Escudo geomântico</h2><p class="meta">Calcule as 12 figuras derivadas das quatro Mães geradas.</p><div class="row">${SHIELD_FIELDS.map(k => sel('glab-sh-' + k, LABELS[k], figOpts())).join('')}</div></section>
<section><h2>4. Operações</h2><div class="row">${sel('glab-op-combine', 'Combinação das figuras da Casa I e da casa do assunto', figOpts())}
 ${sel('glab-op-parity', 'Paridade do Juiz', '<option value="">Escolha…</option><option value="par">par</option><option value="ímpar">ímpar</option>')}
 ${sel('glab-op-witness', 'Caso das Testemunhas', '<option value="">Escolha…</option><option value="iguais">iguais</option><option value="invertidas">invertidas</option><option value="reversas">reversas</option><option value="outras">outras relações</option>')}</div></section>
<section><h2>5. Mapa das casas</h2><div class="row">${sel('glab-map-consultant', 'Figura do consulente (Casa I)', figOpts())}${sel('glab-map-subject', 'Figura do assunto', figOpts())}
 ${sel('glab-map-angularity', 'A casa do assunto é', '<option value="">Escolha…</option><option value="angular">angular</option><option value="sucedente">sucedente</option><option value="cadente">cadente</option>')}
 ${sel('glab-map-perf', 'Perfeições que ocorrem entre a Casa I e a casa do assunto', `<option value="">Escolha…</option>${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}">${n}</option>`).join('')}`)}</div></section>
<section><h2>6. Interpretação simbólica</h2>${area('glab-t-symbolic', 'Leitura das figuras', 'Cite o consulente, o assunto e o Juiz, com casas, planetas, palavras-chave e perfeições.', 5)}</section>
<section><h2>7. Síntese</h2>${area('glab-syn', 'Síntese de estudo', 'Una pergunta, escudo e símbolos em linguagem de possibilidade, com a tradição adotada, ressalvas e uma leitura alternativa.', 5)}</section>
<button class="btn" type="submit">Entregar consulta</button></form><div id="glab-result"></div>`;
}

export function renderGeoLabResult(r, task, ctx = {}) {
  const sheets = ctx.sheets || {};
  const la = id => (sheets[id] ? sheets[id].la : id);
  const msg = { passed: 'Aprovado', failed: 'Reprovado', pending: 'Avaliação pendente' }[r.status];
  const x = r.expected;
  const struct = x ? `<p>Escudo esperado: ${SHIELD_FIELDS.map(k => `${LABELS[k]}, ${esc(la(x.shield[k]))}`).join('; ')}. Combinação da Casa I com o assunto: ${esc(la(x.ops.combine))}; Juiz ${esc(x.ops.judgeParity)}; Testemunhas ${esc(x.ops.witnessCase)}. Consulente: ${esc(la(x.map.consultant))}; assunto: ${esc(la(x.map.subject))}; casa ${esc(x.map.angularity)}; perfeições: ${x.map.perfections}.</p>` : '<p>As quatro Mães não foram geradas de modo válido, então não há escudo para conferir.</p>';
  return `<div class="result ${esc(r.status)}"><div class="score">${r.score}%</div><p><strong>${msg}</strong>${r.tooShort ? ` — resposta curta demais (${r.words} palavras nos textos)` : ''}</p></div>
${r.status === 'pending' ? '<p class="meta">A correção automática não tem segurança suficiente para aprovar ou reprovar. Compare com as notas de referência e refaça a prova.</p>' : ''}
<div class="table-wrap"><table><thead><tr><th>Critério</th><th>Pontos</th><th>Observação</th></tr></thead><tbody>${r.criteria.map(c => `<tr><td>${esc(c.label)}</td><td>${c.earned} / ${c.max}</td><td>${esc(c.note)}</td></tr>`).join('')}</tbody></table></div>
<div class="note doctrine"><span class="tag">Conferência do escudo</span>${struct}</div>
<div class="note doctrine"><span class="tag">Resposta de referência</span>${esc(task.referenceNotes)}</div>`;
}
