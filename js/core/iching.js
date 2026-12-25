// I Ching — estrutura e mecânica de consulta. Puro (sem DOM). Linhas: de baixo para cima; 1 = yang, 0 = yin.

export const TRIGRAMS = {
  qian: { symbol: '☰', lines: [1, 1, 1] },
  dui:  { symbol: '☱', lines: [1, 1, 0] },
  li:   { symbol: '☲', lines: [1, 0, 1] },
  zhen: { symbol: '☳', lines: [1, 0, 0] },
  xun:  { symbol: '☴', lines: [0, 1, 1] },
  kan:  { symbol: '☵', lines: [0, 1, 0] },
  gen:  { symbol: '☶', lines: [0, 0, 1] },
  kun:  { symbol: '☷', lines: [0, 0, 0] },
};

// Sequência King Wen: [trigrama superior, trigrama inferior] por número (1–64).
const KING_WEN = [
  ['qian', 'qian'], ['kun', 'kun'], ['kan', 'zhen'], ['gen', 'kan'], ['kan', 'qian'], ['qian', 'kan'], ['kun', 'kan'], ['kan', 'kun'],
  ['xun', 'qian'], ['qian', 'dui'], ['kun', 'qian'], ['qian', 'kun'], ['qian', 'li'], ['li', 'qian'], ['kun', 'gen'], ['zhen', 'kun'],
  ['dui', 'zhen'], ['gen', 'xun'], ['kun', 'dui'], ['xun', 'kun'], ['li', 'zhen'], ['gen', 'li'], ['gen', 'kun'], ['kun', 'zhen'],
  ['qian', 'zhen'], ['gen', 'qian'], ['gen', 'zhen'], ['dui', 'xun'], ['kan', 'kan'], ['li', 'li'], ['dui', 'gen'], ['zhen', 'xun'],
  ['qian', 'gen'], ['zhen', 'qian'], ['li', 'kun'], ['kun', 'li'], ['xun', 'li'], ['li', 'dui'], ['kan', 'gen'], ['zhen', 'kan'],
  ['gen', 'dui'], ['xun', 'zhen'], ['dui', 'qian'], ['qian', 'xun'], ['dui', 'kun'], ['kun', 'xun'], ['dui', 'kan'], ['kan', 'xun'],
  ['dui', 'li'], ['li', 'xun'], ['zhen', 'zhen'], ['gen', 'gen'], ['xun', 'gen'], ['zhen', 'dui'], ['zhen', 'li'], ['li', 'gen'],
  ['xun', 'xun'], ['dui', 'dui'], ['xun', 'kan'], ['kan', 'dui'], ['xun', 'dui'], ['zhen', 'gen'], ['kan', 'li'], ['li', 'kan'],
];

const key = lines => lines.join('');
const validLines = (lines, n) => Array.isArray(lines) && lines.length === n && lines.every(x => x === 0 || x === 1);
const TRI_BY_LINES = Object.fromEntries(Object.entries(TRIGRAMS).map(([k, t]) => [key(t.lines), k]));
const HEX_BY_LINES = new Map(KING_WEN.map(([up, lo], i) => [key([...TRIGRAMS[lo].lines, ...TRIGRAMS[up].lines]), i + 1]));

export function trigramOf(lines) {
  if (!validLines(lines, 3)) throw new Error('trigrama exige 3 linhas 0/1');
  return TRI_BY_LINES[key(lines)];
}

export function hexagram(number) {
  if (!Number.isInteger(number) || number < 1 || number > 64) throw new Error('hexagrama deve estar entre 1 e 64');
  const [upper, lower] = KING_WEN[number - 1];
  return { number, upper, lower, lines: [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines] };
}

export function hexagramFromLines(lines) {
  if (!validLines(lines, 6)) throw new Error('hexagrama exige 6 linhas 0/1');
  return hexagram(HEX_BY_LINES.get(key(lines)));
}

export const reverse = lines => lines.slice().reverse();            // de cabeça para baixo
export const complement = lines => lines.map(x => 1 - x);            // todas as linhas trocadas
export const nuclear = lines => [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]; // linhas 2-3-4 e 3-4-5

// Binário: linha 1 é o bit menos significativo.
export const toBinary = lines => lines.reduce((s, b, i) => s + (b << i), 0);
export const fromBinary = n => Array.from({ length: 6 }, (_, i) => (n >> i) & 1);

// ---- Consulta ----
// Linha de consulta: { value: 6|7|8|9, yang, changing }.
export function lineFromSum(v) {
  if (![6, 7, 8, 9].includes(v)) throw new Error('soma deve ser 6, 7, 8 ou 9');
  return { value: v, yang: v === 7 || v === 9, changing: v === 6 || v === 9 };
}
// Moedas: cara (true) vale 3, coroa (false) vale 2.
export const coinSum = heads => heads.reduce((s, h) => s + (h ? 3 : 2), 0);
export function castCoinLine(rng) { return lineFromSum(coinSum([rng() < 0.5, rng() < 0.5, rng() < 0.5])); }

// Varetas de milefólio (Grande Comentário): 50 varetas, 1 fica de fora; 49 em três mudanças por linha.
export function yarrowTrace(rng) {
  let n = 49; const changes = [];
  for (let c = 0; c < 3; c++) {
    // Divisão aleatória em dois montes. O espaço de sorteio é escolhido para que os restos módulo 4 sejam
    // uniformes (49 → 48 posições; 44/40/36 → n posições), que é o que gera 1/16, 5/16, 7/16 e 3/16.
    const left = 1 + Math.floor(rng() * (c === 0 ? n - 1 : n));
    const right = n - left;
    const rl = left % 4 || 4, rr = (((right - 1) % 4) + 4) % 4 || 4; // uma vareta do monte direito entra na conta; resto 0 conta 4
    const removed = 1 + rl + rr;
    changes.push({ left, right, removed });
    n -= removed;
  }
  return { changes, remaining: n, value: n / 4 };
}
export function castYarrowLine(rng) { return lineFromSum(yarrowTrace(rng).value); }

export function reading(castLines) {
  if (!Array.isArray(castLines) || castLines.length !== 6) throw new Error('a leitura exige seis linhas');
  const bits = castLines.map(l => (l.yang ? 1 : 0));
  const changingPositions = castLines.map((l, i) => (l.changing ? i + 1 : 0)).filter(Boolean);
  const original = hexagramFromLines(bits);
  const resulting = changingPositions.length
    ? hexagramFromLines(bits.map((b, i) => (castLines[i].changing ? 1 - b : b)))
    : null;
  return { original, changingPositions, resulting };
}

// ---- Relações entre hexagramas ----
// Na sequência King Wen os hexagramas vêm em pares: 1-2, 3-4, ..., 63-64.
export const pairOf = n => { hexagram(n); return n % 2 ? n + 1 : n - 1; };
export function relations(n) {
  const h = hexagram(n);
  const num = lines => hexagramFromLines(lines).number;
  return { pair: pairOf(n), reverse: num(reverse(h.lines)), complement: num(complement(h.lines)), nuclear: num(nuclear(h.lines)) };
}

// ---- As seis linhas ----
const POS_NAME = ['初', '二', '三', '四', '五', '上'];
// Nome tradicional: 初九, 九二, 九三, 九四, 九五, 上九 (yang) e 初六, 六二, ... 上六 (yin).
export function lineName(pos, yang) {
  if (!Number.isInteger(pos) || pos < 1 || pos > 6) throw new Error('posição de linha inválida: ' + pos);
  const v = yang ? '九' : '六';
  return pos === 1 || pos === 6 ? POS_NAME[pos - 1] + v : v + POS_NAME[pos - 1];
}
// Posição própria: yang em posição ímpar (1, 3, 5), yin em posição par (2, 4, 6).
// Centrais: linhas 2 e 5. Correspondência: 1-4, 2-5, 3-6, uma yang e outra yin.
export function analyzeLines(n) {
  const h = hexagram(n);
  const lines = h.lines.map((b, i) => {
    const pos = i + 1, partner = pos <= 3 ? pos + 3 : pos - 3;
    return { pos, yang: b === 1, name: lineName(pos, b === 1), proper: (b === 1) === (pos % 2 === 1), central: pos === 2 || pos === 5, partner, corresponds: b !== h.lines[partner - 1] };
  });
  return {
    lines,
    properCount: lines.filter(l => l.proper).length,
    correspondCount: lines.filter(l => l.corresponds).length,
    idealCenters: lines.filter(l => l.central && l.proper).length,
  };
}
// Hexagrama resultante quando as linhas nas posições indicadas mudam (yang vira yin e vice-versa).
export function changedHexagram(n, positions) {
  if (new Set(positions).size !== positions.length || positions.some(p => !Number.isInteger(p) || p < 1 || p > 6)) throw new Error('posições inválidas');
  const h = hexagram(n);
  return hexagramFromLines(h.lines.map((b, i) => (positions.includes(i + 1) ? 1 - b : b))).number;
}

// ---- Simulação de consulta (Cap. 8) ----
export function castCoins(rng) {
  const faces = [rng() < 0.5, rng() < 0.5, rng() < 0.5];
  const sum = coinSum(faces);
  return { faces, sum, line: lineFromSum(sum) };
}
// Probabilidade teórica de cada valor de linha em cada método.
export function lineProbabilities(method) {
  if (method === 'coins') return { 6: 1 / 8, 7: 3 / 8, 8: 3 / 8, 9: 1 / 8 };
  if (method === 'yarrow') return { 6: 1 / 16, 7: 5 / 16, 8: 7 / 16, 9: 3 / 16 };
  throw new Error('método desconhecido: ' + method);
}
// Seis linhas, da base ao topo, pelo método 'coins' ou 'yarrow'.
export function castHexagram(rng, method) {
  if (method !== 'coins' && method !== 'yarrow') throw new Error('método desconhecido: ' + method);
  const lines = Array.from({ length: 6 }, (_, i) => {
    if (method === 'coins') { const c = castCoins(rng); return { pos: i + 1, line: c.line, faces: c.faces, sum: c.sum }; }
    const t = yarrowTrace(rng); return { pos: i + 1, line: lineFromSum(t.value), trace: t };
  });
  return { method, lines, reading: reading(lines.map(l => l.line)) };
}
// Confere um registro de valores de linha: quantidade (6) e faixa (6 a 9).
export function checkCastRecord(values) {
  if (!Array.isArray(values) || values.length !== 6) return [{ problem: 'count', count: Array.isArray(values) ? values.length : 0 }];
  return values.map((v, i) => ([6, 7, 8, 9].includes(v) ? null : { pos: i + 1, problem: 'range', value: v })).filter(Boolean);
}

// ---- Transformação: hexagrama original → resultante (Cap. 9) ----
export function transformation(n, positions) {
  if (new Set(positions).size !== positions.length || positions.some(p => !Number.isInteger(p) || p < 1 || p > 6)) throw new Error('posições inválidas');
  const original = hexagram(n);
  const resulting = positions.length ? hexagram(changedHexagram(n, positions)) : null;
  const sorted = positions.slice().sort((a, b) => a - b);
  return { original, resulting, positions: sorted, trigramsChanged: { lower: sorted.some(p => p <= 3), upper: sorted.some(p => p >= 4) } };
}
// Número de hexagramas com k linhas mutáveis, ponderado: cada linha é mutável com probabilidade 1/4 (3/4 fixa),
// nos dois métodos. Pesos sobre 4096 = 4^6: C(6,k) · 3^(6-k).
export const CHANGING_DENOM = 4096;
export function changingCountWeights() {
  const c = [1, 6, 15, 20, 15, 6, 1];
  return c.map((comb, k) => comb * 3 ** (6 - k));
}
// Convenção atribuída a Zhu Xi (séc. XII) para escolher os textos a ler, conforme o número de linhas mutáveis.
// É uma convenção entre outras; as escolas variam.
export function zhuXiRule(positions) {
  if (new Set(positions).size !== positions.length || positions.some(p => !Number.isInteger(p) || p < 1 || p > 6)) throw new Error('posições inválidas');
  const ps = positions.slice().sort((a, b) => a - b); const fixed = [1, 2, 3, 4, 5, 6].filter(p => !ps.includes(p));
  const line = (from, pos) => ({ from, kind: 'line', pos });
  switch (ps.length) {
    case 0: return { code: 'original-judgment', texts: [{ from: 'original', kind: 'judgment' }], main: null };
    case 1: return { code: 'one-line', texts: [line('original', ps[0])], main: ps[0] };
    case 2: return { code: 'two-lines', texts: ps.map(p => line('original', p)), main: ps[1] };
    case 3: return { code: 'both-judgments', texts: [{ from: 'original', kind: 'judgment' }, { from: 'resulting', kind: 'judgment' }], main: null };
    case 4: return { code: 'resulting-two-lines', texts: fixed.map(p => line('resulting', p)), main: fixed[0] };
    case 5: return { code: 'resulting-line', texts: [line('resulting', fixed[0])], main: fixed[0] };
    default: return { code: 'resulting-judgment', texts: [{ from: 'resulting', kind: 'judgment' }], main: null };
  }
}

// ---- Estruturas avançadas (Cap. 10) ----
// Céu Anterior (Fu Xi, ordem atribuída a Shao Yong): leitura binária de baixo para cima, com a linha de baixo como bit mais significativo,
// de Qian (111111) a Kun (000000). A posição p corresponde ao valor 64 − p.
export function fuxiOrder() {
  return Array.from({ length: 64 }, (_, i) => {
    const v = 63 - i;
    return hexagramFromLines(Array.from({ length: 6 }, (_, k) => (v >> (5 - k)) & 1)).number; // linha 1 (de baixo) = bit mais significativo
  });
}
export const fuxiPosition = n => { hexagram(n); return fuxiOrder().indexOf(n) + 1; };

const numOf = lines => hexagramFromLines(lines).number;
// Classe de simetria sob inversão (de cabeça para baixo) e complemento (todas as linhas trocadas).
export function orbitOf(n) {
  const l = hexagram(n).lines;
  return [...new Set([n, numOf(reverse(l)), numOf(complement(l)), numOf(reverse(complement(l)))])].sort((a, b) => a - b);
}
export function symmetryOrbits() {
  const seen = new Set(); const out = [];
  for (let n = 1; n <= 64; n++) if (!seen.has(n)) { const o = orbitOf(n); o.forEach(x => seen.add(x)); out.push(o); }
  return out;
}
// Aplicando o nuclear repetidamente: um trecho de entrada e um ciclo final.
export function nuclearChain(n) {
  const seq = [n];
  for (;;) { const nx = relations(seq[seq.length - 1]).nuclear; const i = seq.indexOf(nx); if (i >= 0) return { path: seq.slice(0, i), cycle: seq.slice(i) }; seq.push(nx); }
}

// Cinco fases (Wu Xing). Atribuição dos trigramas segundo as fichas do curso (Cap. 4); outras escolas atribuem de modos diferentes.
export const TRIGRAM_ELEMENT = { qian: 'Metal', dui: 'Metal', li: 'Fogo', zhen: 'Madeira', xun: 'Madeira', kan: 'Água', gen: 'Terra', kun: 'Terra' };
export const WUXING_GENERATES = { Madeira: 'Fogo', Fogo: 'Terra', Terra: 'Metal', Metal: 'Água', 'Água': 'Madeira' };
export const WUXING_CONTROLS = { Madeira: 'Terra', Terra: 'Água', 'Água': 'Fogo', Fogo: 'Metal', Metal: 'Madeira' };
export function wuxingRelation(a, b) {
  if (a === b) return 'same';
  if (WUXING_GENERATES[a] === b) return 'generates';
  if (WUXING_GENERATES[b] === a) return 'generated-by';
  if (WUXING_CONTROLS[a] === b) return 'controls';
  if (WUXING_CONTROLS[b] === a) return 'controlled-by';
  throw new Error('elementos desconhecidos');
}
export function hexagramElements(n) {
  const h = hexagram(n); const upper = TRIGRAM_ELEMENT[h.upper], lower = TRIGRAM_ELEMENT[h.lower];
  return { upper, lower, relation: wuxingRelation(upper, lower) };
}

// ---- Consulta completa (Cap. 11) ----
export const ZHUXI_TEXT = {
  'original-judgment': 'O julgamento do hexagrama original',
  'one-line': 'O texto da linha mutável, no hexagrama original',
  'two-lines': 'Os textos das duas linhas mutáveis, com a superior como principal',
  'both-judgments': 'Os julgamentos do hexagrama original e do resultante',
  'resulting-two-lines': 'Os textos das duas linhas fixas, no hexagrama resultante',
  'resulting-line': 'O texto da única linha fixa, no hexagrama resultante',
  'resulting-judgment': 'O julgamento do hexagrama resultante',
};
// values: seis valores 6–9, da linha 1 (embaixo) à linha 6 (em cima).
export function analyzeConsultation(values) {
  if (checkCastRecord(values).length) throw new Error('registro de consulta inválido');
  const r = reading(values.map(lineFromSum));
  const n = r.original.number;
  const t = transformation(n, r.changingPositions);
  return {
    values: values.slice(), original: r.original, changingPositions: r.changingPositions, resulting: r.resulting,
    trigramsChanged: t.trigramsChanged, nuclear: relations(n).nuclear, elements: hexagramElements(n), rule: zhuXiRule(r.changingPositions),
    counts: { yang: values.filter(v => v === 7 || v === 9).length, yin: values.filter(v => v === 6 || v === 8).length, changing: r.changingPositions.length },
  };
}
