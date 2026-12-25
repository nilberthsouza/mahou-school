// Ficha de hexagrama (I Ching, Cap. 5). Função pura: dados in, HTML out. Sem DOM.
import { esc } from './dom.js';
import { normalize } from '../core/grading.js';
import { hexagram, relations } from '../core/iching.js';
import { linesHtml } from './trigramsheet.js';

export function filterHexagrams(list, query) {
  const q = normalize(query).trim();
  if (!q) return list.slice();
  return list.filter(h => String(h.n) === q || normalize(h.pt).includes(q) || normalize(h.pinyin).includes(q) || (h.hanzi && h.hanzi.includes(query.trim())));
}

const section = (title, kind, body) => `<section class="sheet-sec"><h3>${esc(title)}${kind ? ` <span class="badge">${esc(kind)}</span>` : ''}</h3>${body}</section>`;
const POS = ['base', 'segunda', 'terceira', 'quarta', 'quinta', 'topo'];

export function renderHexagramSheet(s, h, ctx = {}) {
  if (!s || !h) return '<div class="empty" role="note">Ficha indisponível para este hexagrama.</div>';
  const cat = ctx.catalog || {}; const sheets = ctx.sheets || {}; const trig = ctx.trigrams || {};
  const g = hexagram(h.n); const r = relations(h.n);
  const tri = id => trig[id] ? `<a href="#/trigram/${esc(id)}">${esc(trig[id].symbol)} ${esc(trig[id].pt)}</a>` : esc(id);
  const hx = n => { const c = cat[n]; const t = `${n} — ${c ? c.pt : ''}`; return sheets[n] ? `<a href="#/hexagram/${n}">${esc(t)}</a>` : esc(t); };
  const rel = [['Par na sequência King Wen', r.pair], ['Invertido (de cabeça para baixo)', r.reverse], ['Complementar (todas as linhas trocadas)', r.complement], ['Nuclear (linhas 2-3-4 e 3-4-5)', r.nuclear]];
  const lineList = g.lines.map((x, i) => `<li>Linha ${i + 1} (${POS[i]}): ${x ? 'yang (inteira)' : 'yin (partida)'}</li>`).join('');
  return `<article class="sheet" data-hexagram="${h.n}">
  <aside class="sheet-side"><div class="tcard"><span class="n">${h.n}</span><span class="nm">${esc(s.hanzi)}</span><small>${esc(h.pt)}</small>${linesHtml(g.lines)}</div>
    <p class="meta">${esc(s.pinyin)} · King Wen nº ${h.n}</p></aside>
  <div class="sheet-main">
    <header><p class="eyebrow">Hexagrama ${h.n} · ${esc(s.hanzi)} · ${esc(s.pinyin)}</p><h2>${esc(h.pt)}</h2><p class="meta">${esc(s.theme)}</p></header>
    <div class="banner">Os nomes variam entre traduções e escolas, e os textos desta ficha são paráfrases didáticas. A interpretação oracular é uma leitura simbólica: não é previsão nem aconselhamento profissional.</div>
    ${section('Estrutura', 'fato', `<p>Trigrama superior: ${tri(g.upper)}. Trigrama inferior: ${tri(g.lower)}.</p><ol class="meta">${lineList}</ol>`)}
    ${section('Julgamento tradicional', 'doutrina da tradição', `<p>${esc(s.judgment)}</p>`)}
    ${section('Imagem', 'doutrina da tradição', `<p>${esc(s.image)}</p>`)}
    ${section('Simbolismo', 'interpretação', `<p>${esc(s.symbolism)}</p>`)}
    ${section('Interpretação filosófica', 'interpretação', `<p>${esc(s.philosophical)}</p>`)}
    ${section('Interpretação oracular', 'interpretação', `<p>${esc(s.oracular)}</p>`)}
    ${section('Orientação para ação', 'prática', `<p>${esc(s.action)}</p>`)}
    ${section('Relação com outros hexagramas', 'fato', `<ul>${rel.map(([l, n]) => `<li><strong>${esc(l)}:</strong> ${n === h.n ? 'o próprio hexagrama' : hx(n)}</li>`).join('')}</ul>`)}
    ${section('Exemplo de consulta', 'prática', `<p>${esc(s.example)}</p>`)}
    ${section('Exercício de interpretação', 'prática', `<p>${esc(s.exercise)}</p>`)}
  </div></article>`;
}

// Lista compacta com links, para as aulas.
export function renderHexagramList(numbers, ctx = {}) {
  const cat = ctx.catalog || {}; const sheets = ctx.sheets || {};
  return `<div class="tcards">${numbers.map(n => { const c = cat[n]; const s = sheets[n]; if (!c) return ''; const g = hexagram(n);
    return `<a class="tcard" href="#/hexagram/${n}" style="text-decoration:none;color:inherit"><span class="n">${n}</span><span class="nm">${esc(s ? s.hanzi : c.pinyin)}</span><small>${esc(c.pt)}</small>${linesHtml(g.lines)}</a>`; }).join('')}</div>`;
}
