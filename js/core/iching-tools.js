// Ferramentas do I Ching: filtros da enciclopédia, construtor e comparador. Puro, sem DOM.
import { hexagram, hexagramFromLines, nuclear, reverse, complement, pairOf, fuxiPosition, toBinary, changedHexagram } from './iching.js';
import { normalize } from './grading.js';

// Enciclopédia: número ou nome (query), trigrama superior, trigrama inferior e tema (texto livre da ficha).
export function filterHexagramList(list, { query = '', upper = '', lower = '', theme = '' } = {}, sheets = {}) {
  const q = normalize(query).trim(); const th = normalize(theme).trim();
  return list.filter(h => {
    const g = hexagram(h.n);
    if (upper && g.upper !== upper) return false;
    if (lower && g.lower !== lower) return false;
    if (th && !normalize((sheets[h.n] && sheets[h.n].theme) || '').includes(th)) return false;
    if (q && !(String(h.n) === q || normalize(h.pt).includes(q) || normalize(h.pinyin || '').includes(q) || (h.hanzi && h.hanzi.includes(query.trim())))) return false;
    return true;
  });
}

// Construtor: seis linhas (de baixo para cima, 1 = yang) -> tudo o que a estrutura revela.
export function buildHexagram(lines) {
  if (!Array.isArray(lines) || lines.length !== 6 || lines.some(x => x !== 0 && x !== 1)) throw new Error('são necessárias seis linhas, cada uma 0 (yin) ou 1 (yang)');
  const h = hexagramFromLines(lines);
  return { number: h.number, upper: h.upper, lower: h.lower, lines: [...h.lines], pair: pairOf(h.number), kingWen: h.number, fuxi: fuxiPosition(h.number), binary: toBinary(h.lines) };
}

// Comparador: diferenças gráficas (linha a linha) e estruturais (trigramas) entre dois hexagramas.
export function compareHexagrams(a, b) {
  const A = hexagram(a), B = hexagram(b);
  const lines = A.lines.map((from, i) => ({ pos: i + 1, from, to: B.lines[i], changed: from !== B.lines[i] }));
  const changed = lines.filter(l => l.changed).map(l => l.pos);
  const tri = (from, to) => ({ from, to, changed: from !== to });
  return { a, b, lines, changed, changedCount: changed.length, identical: a === b, upper: tri(A.upper, B.upper), lower: tri(A.lower, B.lower) };
}

const LABEL = { resulting: 'Resultante', nuclear: 'Nuclear', reverse: 'Invertido', complement: 'Complementar' };
export function comparisonSet(n, changing = []) {
  const g = hexagram(n);
  if (!Array.isArray(changing) || changing.some(p => !Number.isInteger(p) || p < 1 || p > 6)) throw new Error('linhas mutáveis devem estar entre 1 e 6');
  const out = [];
  const add = (key, to) => out.push({ key, label: LABEL[key], to, comparison: compareHexagrams(n, to) });
  if (changing.length) add('resulting', changedHexagram(n, changing));
  add('nuclear', hexagramFromLines(nuclear(g.lines)).number);
  add('reverse', hexagramFromLines(reverse(g.lines)).number);
  add('complement', hexagramFromLines(complement(g.lines)).number);
  return out;
}
