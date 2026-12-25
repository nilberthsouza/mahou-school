// Ferramentas do I Ching: construtor, comparador e diário. Funções puras: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { linesHtml } from './trigramsheet.js';
import { analyzeConsultation } from '../core/iching.js';
import { diaryIssues, DIARY_ISSUE_TEXT } from '../core/diary.js';

const link = (n, cat) => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;
const triName = (id, tri) => (tri && tri[id] ? tri[id].pt : id);

export function renderBuilder(b, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  const rows = [6, 5, 4, 3, 2, 1].map(p => `<fieldset class="bl"><legend>Linha ${p}${p === 1 ? ' (base)' : p === 6 ? ' (topo)' : ''}</legend>
<label><input type="radio" name="bl-${p}" value="1" ${b && b.lines[p - 1] === 1 ? 'checked' : ''}> Yang (contínua)</label>
<label><input type="radio" name="bl-${p}" value="0" ${b && b.lines[p - 1] === 0 ? 'checked' : ''}> Yin (interrompida)</label></fieldset>`).join('');
  const out = b ? `<section class="builder-out" aria-live="polite"><h2>Hexagrama ${b.number}</h2>
<div class="tcard">${linesHtml(b.lines)}</div>
<dl class="meta"><dt>Nome</dt><dd>${link(b.number, cat)}</dd>
<dt>Trigrama superior</dt><dd>${esc(triName(b.upper, tri))} (linhas 4 a 6)</dd>
<dt>Trigrama inferior</dt><dd>${esc(triName(b.lower, tri))} (linhas 1 a 3)</dd>
<dt>Estrutura</dt><dd>${esc(triName(b.upper, tri))} sobre ${esc(triName(b.lower, tri))}; linhas de baixo para cima: ${b.lines.map(x => (x ? 'yang' : 'yin')).join(', ')}; valor binário ${b.binary} (linha 1 é o bit menos significativo)</dd>
<dt>Sequência King Wen</dt><dd>posição ${b.kingWen} de 64; par: ${link(b.pair, cat)}</dd>
<dt>Sequência de Fu Xi</dt><dd>posição ${b.fuxi} de 64</dd></dl>
<p><a class="btn secondary" href="#/compare/${b.number}">Comparar com nuclear, invertido e complementar</a></p></section>` : '<p class="meta">Selecione as seis linhas para ver o hexagrama.</p>';
  return `<form id="bf" class="builder"><p class="meta">Escolha cada linha, da base (linha 1) ao topo (linha 6); mostramos de cima para baixo, como o hexagrama é desenhado.</p>${rows}</form>${out}`;
}

const lineRow = (l, side) => `<span class="ln ${(side === 'from' ? l.from : l.to) ? 'yang' : 'yin'} ${l.changed ? 'changed' : ''}"></span>`;
const miniLines = (c, side) => `<div class="tlines cmp" role="img" aria-label="Linhas de ${side === 'from' ? 'origem' : 'destino'}, de baixo para cima: ${c.lines.map(l => ((side === 'from' ? l.from : l.to) ? 'yang' : 'yin')).join(', ')}">${c.lines.slice().reverse().map(l => lineRow(l, side)).join('')}</div>`;

export function renderComparison(set, n, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {};
  return `<div class="comparisons" data-hexagram="${n}">${set.map(x => {
    const c = x.comparison;
    const diff = c.identical || c.changedCount === 0
      ? `<p>${x.key === 'reverse' ? 'Hexagrama simétrico: não muda ao virar de cabeça para baixo.' : 'Idêntico ao original: nenhuma linha muda.'}</p>`
      : `<p>${c.changedCount} ${c.changedCount === 1 ? 'linha mudou' : 'linhas mudaram'} (linha${c.changedCount === 1 ? '' : 's'} ${c.changed.join(', ')}).</p>`;
    const t = (name, s) => `<li>${name}: ${esc(triName(s.from, tri))} → ${esc(triName(s.to, tri))} ${s.changed ? '(mudou)' : '(igual)'}</li>`;
    return `<figure class="cmp-item" data-key="${esc(x.key)}"><figcaption><strong>${esc(x.label)}</strong>: ${link(n, cat)} → ${link(x.to, cat)}</figcaption>
<div class="cmp-pair">${miniLines(c, 'from')}<span aria-hidden="true">→</span>${miniLines(c, 'to')}</div>${diff}
<ul class="meta">${t('Trigrama superior', c.upper)}${t('Trigrama inferior', c.lower)}</ul></figure>`;
  }).join('')}</div>`;
}

const METHOD = { coins: 'moedas', yarrow: 'varetas' };
const opt = (v, cur, label) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${label}</option>`;

export function renderDiaryForm(e = {}, ctx = {}) {
  const v = e.values || [];
  const vals = [1, 2, 3, 4, 5, 6].map(p => `<label class="val">L${p} <select name="dv-${p}" aria-label="Valor da linha ${p}"><option value="">—</option>${[6, 7, 8, 9].map(x => `<option value="${x}" ${v[p - 1] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`).join(' ');
  const ta = (id, label, hint, val) => `<label for="${id}"><strong>${label}</strong><br><span class="meta">${hint}</span></label><textarea id="${id}" rows="3">${esc(val || '')}</textarea>`;
  return `<form id="df" class="diaryform" ${e.id ? `data-id="${esc(e.id)}"` : ''}>
<label for="d-date"><strong>Data</strong></label><input id="d-date" type="date" value="${esc(e.date || '')}">
<label for="d-question"><strong>Pergunta</strong></label><input id="d-question" type="text" value="${esc(e.question || '')}" maxlength="300">
<label for="d-method"><strong>Método</strong></label><select id="d-method"><option value="">Escolha…</option>${opt('coins', e.method, 'Três moedas')}${opt('yarrow', e.method, 'Varetas de milefólio')}</select>
<fieldset><legend><strong>Resultado</strong> <span class="meta">valores 6 a 9, da linha 1 à linha 6</span></legend>${vals}</fieldset>
${ta('d-initial', 'Interpretação', 'Escrita antes do acontecimento.', e.initial)}
${ta('d-later', 'Observações posteriores', 'O que aconteceu depois, se houver.', e.later)}
${ta('d-reflection', 'Reflexão crítica', 'Outras explicações possíveis; coincidência não é prova.', e.reflection)}
<p><button class="btn" type="submit">Salvar consulta</button> ${e.id ? '<a class="btn secondary" href="#/diary" data-cancel>Cancelar edição</a>' : ''}</p></form><div id="d-msg" class="meta" aria-live="polite"></div>`;
}

export function renderDiaryList(entries, ctx = {}) {
  const cat = ctx.catalog || {};
  if (!entries.length) return '<div class="empty">Nenhuma consulta registrada. Salve a primeira consulta acima: os registros ficam apenas neste navegador.</div>';
  return `<div class="diarylist">${entries.map(e => {
    let res = '';
    try { const a = analyzeConsultation(e.values); res = `Original ${link(a.original.number, cat)}${a.resulting ? `; resultante ${link(a.resulting.number, cat)} (linhas mutáveis ${a.changingPositions.join(', ')})` : '; sem linhas mutáveis'}`; } catch { res = 'valores inválidos'; }
    const iss = diaryIssues(e);
    return `<article class="diaryentry" data-id="${esc(e.id)}"><h3>${esc(e.date)} — ${esc(e.question)}</h3>
<p class="meta">Método: ${esc(METHOD[e.method] || e.method)} · Valores: ${(e.values || []).map(esc).join(', ')}</p><p>${res}</p>
<dl class="meta"><dt>Interpretação</dt><dd>${esc(e.initial || '—')}</dd><dt>Observações posteriores</dt><dd>${esc(e.later || '—')}</dd><dt>Reflexão crítica</dt><dd>${esc(e.reflection || '—')}</dd></dl>
${iss.length ? `<ul class="meta">${iss.map(i => `<li>${esc(DIARY_ISSUE_TEXT[i])}</li>`).join('')}</ul>` : ''}
<p><button class="btn secondary" data-edit="${esc(e.id)}">Editar</button> <button class="btn secondary" data-del="${esc(e.id)}">Excluir</button></p></article>`;
  }).join('')}</div>`;
}
