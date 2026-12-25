// Estudos de caso e entradas de diário (I Ching, Cap. 13). Funções puras: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { analyzeConsultation, ZHUXI_TEXT } from '../core/iching.js';
import { diaryIssues, DIARY_ISSUE_TEXT } from '../core/diary.js';

const THEME = { relationships: 'Relacionamentos', work: 'Trabalho', projects: 'Projetos', decisions: 'Decisões', conflicts: 'Conflitos', changes: 'Mudanças', planning: 'Planejamento', personal: 'Desenvolvimento pessoal' };
const METHOD = { coins: 'três moedas', yarrow: 'varetas de milefólio' };
const validValues = v => Array.isArray(v) && v.length === 6 && v.every(x => [6, 7, 8, 9].includes(x));

export function renderCaseStudy(cases, ctx = {}) {
  const cat = ctx.catalog || {}; const tri = ctx.trigrams || {}; const sch = ctx.schools || {};
  const link = n => `<a href="#/hexagram/${n}">${n} — ${esc(cat[n] ? cat[n].pt : '')}</a>`;
  const tn = id => (tri[id] ? `${tri[id].symbol} ${tri[id].pt}` : id);
  return cases.filter(c => validValues(c.values)).map(c => {
    const a = analyzeConsultation(c.values);
    const sec = (n, t, body) => `<section class="case-sec"><h4>${n}. ${t}</h4>${body}</section>`;
    const texts = a.rule.texts.map(t => `${t.kind === 'judgment' ? 'julgamento' : `linha ${t.pos}`} do hexagrama ${t.from === 'original' ? 'original' : 'resultante'}`).join('; ');
    const reads = (c.schoolReadings || []).length ? `<section class="case-sec"><h4>Interpretações comparadas</h4><ul>${c.schoolReadings.map(r => `<li><strong>${esc(sch[r.school] ? sch[r.school].pt : r.school)}:</strong> ${esc(r.reading)}</li>`).join('')}</ul></section>` : '';
    return `<article class="casestudy" data-theme="${esc(c.theme)}"><header><p class="eyebrow">Estudo de caso · ${esc(THEME[c.theme] || c.theme)}</p></header>
${sec(1, 'Contexto', `<p>${esc(c.context)}</p>`)}
${sec(2, 'Pergunta', `<p>${esc(c.question)}</p>`)}
${sec(3, 'Método de lançamento', `<p>${esc(METHOD[c.method] || c.method)}; valores da linha 1 à 6: ${a.values.join(', ')}.</p>`)}
${sec(4, 'Hexagrama original', `<p>${link(a.original.number)} (trigrama superior ${esc(tn(a.original.upper))}; trigrama inferior ${esc(tn(a.original.lower))}). Nuclear: ${link(a.nuclear)}.</p>`)}
${sec(5, 'Linhas mutáveis', `<p>${a.changingPositions.length ? a.changingPositions.map(p => `linha ${p}`).join(', ') + '.' : 'Sem linhas mutáveis.'}</p>`)}
${sec(6, 'Hexagrama resultante', `<p>${a.resulting ? link(a.resulting.number) : 'Sem hexagrama resultante, pois não há linhas mutáveis.'}</p>`)}
${sec(7, 'Textos relevantes', `<p>Convenção atribuída a Zhu Xi: ${esc(ZHUXI_TEXT[a.rule.code])} (${esc(texts)}). Leia esses textos em edição impressa e registre a tradução usada.</p>`)}
${sec(8, 'Interpretação esperada', `<p>${esc(c.expected)}</p>`)}
${sec(9, 'Discussão das alternativas', `<ul>${(c.alternatives || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)}
${reads}</article>`;
  }).join('');
}

export function renderDiaryEntry(entries, ctx = {}) {
  return entries.map(e => {
    const issues = diaryIssues(e);
    const row = (k, v) => `<dt>${k}</dt><dd>${v ? esc(v) : '<em>(vazio)</em>'}</dd>`;
    return `<article class="diaryentry"><dl>${row('Data', e.date)}${row('Pergunta', e.question)}${row('Método', METHOD[e.method] || e.method)}${row('Resultado (linhas 1 a 6)', Array.isArray(e.values) ? e.values.join(', ') : '')}${row('Interpretação inicial', e.initial)}${row('Acontecimento posterior', e.later)}${row('Reflexão crítica', e.reflection)}</dl>
<p class="meta"><strong>Análise:</strong> ${issues.length ? `<ul>${issues.map(c => `<li>${esc(DIARY_ISSUE_TEXT[c])}</li>`).join('')}</ul>` : 'nenhum problema encontrado.'}</p></article>`;
  }).join('');
}
