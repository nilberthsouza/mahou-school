// Geomancia: figuras, operações e escudo. Puro, sem DOM.
// Convenção do curso: cada figura tem quatro linhas, de cima para baixo (Fogo, Ar, Água, Terra).
// Uma linha com 1 ponto é ímpar e vale 1; uma linha com 2 pontos é par e vale 0.
// As tradições divergem em detalhes de correspondência; a estrutura abaixo é a mesma em todas.
export const LINE_NAMES = ['Fogo', 'Ar', 'Água', 'Terra'];

const RAW = [
  ['via', 'Via', 'Caminho', '1111'], ['populus', 'Populus', 'Povo', '0000'],
  ['fortuna-major', 'Fortuna Major', 'Grande Fortuna', '0011'], ['fortuna-minor', 'Fortuna Minor', 'Pequena Fortuna', '1100'],
  ['acquisitio', 'Acquisitio', 'Ganho', '0101'], ['amissio', 'Amissio', 'Perda', '1010'],
  ['laetitia', 'Laetitia', 'Alegria', '1000'], ['tristitia', 'Tristitia', 'Tristeza', '0001'],
  ['puer', 'Puer', 'Rapaz', '1101'], ['puella', 'Puella', 'Moça', '1011'],
  ['albus', 'Albus', 'Branco', '0010'], ['rubeus', 'Rubeus', 'Vermelho', '0100'],
  ['conjunctio', 'Conjunctio', 'União', '0110'], ['carcer', 'Carcer', 'Prisão', '1001'],
  ['caput-draconis', 'Caput Draconis', 'Cabeça do Dragão', '0111'], ['cauda-draconis', 'Cauda Draconis', 'Cauda do Dragão', '1110'],
];
const toDots = bits => [...bits].map(b => (b === '1' ? 1 : 2));
export const FIGURES = Object.freeze(RAW.map(([id, la, pt, bits]) => Object.freeze({ id, la, pt, bits, dots: toDots(bits), value: parseInt(bits, 2), totalDots: toDots(bits).reduce((a, b) => a + b, 0) })));
const BY_ID = Object.fromEntries(FIGURES.map(f => [f.id, f]));
const BY_BITS = Object.fromEntries(FIGURES.map(f => [f.bits, f]));

export function figure(id) { if (!BY_ID[id]) throw new Error('figura desconhecida: ' + id); return BY_ID[id]; }
export function figureFromBits(bits) {
  if (typeof bits !== 'string' || !/^[01]{4}$/.test(bits)) throw new Error('são necessários quatro bits (0 ou 1)');
  return BY_BITS[bits];
}
export function figureFromDots(dots) {
  if (!Array.isArray(dots) || dots.length !== 4 || dots.some(d => d !== 1 && d !== 2)) throw new Error('são necessárias quatro linhas de 1 ou 2 pontos');
  return BY_BITS[dots.map(d => (d === 1 ? '1' : '0')).join('')];
}
const bitsMap = (f, fn) => figureFromBits([...f.bits].map(fn).join(''));
export const reverseFigure = f => figureFromBits([...f.bits].reverse().join(''));   // de cabeça para baixo
export const invertFigure = f => bitsMap(f, b => (b === '1' ? '0' : '1'));        // linhas trocadas

// ---- Operações ----
export const xorBits = (a, b) => (a ^ b) & 1;
export function combine(a, b) { return figureFromBits([...a.bits].map((x, i) => xorBits(+x, +b.bits[i])).join('')); }
export function parityOfDots(n) {
  if (!Number.isInteger(n) || n < 1) throw new Error('a linha precisa de pelo menos um ponto');
  return n % 2; // ímpar = 1, par = 0
}
export const motherFromCounts = counts => {
  if (!Array.isArray(counts) || counts.length !== 4) throw new Error('quatro contagens de pontos');
  return figureFromBits(counts.map(n => parityOfDots(n)).join(''));
};

// ---- Escudo ----
const KINDS = ['mother', 'daughter', 'niece', 'witness', 'judge', 'reconciler'];
export const SHIELD_POSITIONS = Object.freeze([
  ...[1, 2, 3, 4].map(i => ({ id: 'm' + i, kind: 'mother', label: i + 'ª Mãe' })),
  ...[1, 2, 3, 4].map(i => ({ id: 'd' + i, kind: 'daughter', label: i + 'ª Filha' })),
  ...[1, 2, 3, 4].map(i => ({ id: 'n' + i, kind: 'niece', label: i + 'ª Sobrinha' })),
  { id: 'rw', kind: 'witness', label: 'Testemunha Direita' }, { id: 'lw', kind: 'witness', label: 'Testemunha Esquerda' },
  { id: 'judge', kind: 'judge', label: 'Juiz' }, { id: 'reconciler', kind: 'reconciler', label: 'Reconciliador' },
]);
void KINDS;
const isFig = f => f && typeof f === 'object' && BY_BITS[f.bits] && BY_BITS[f.bits].id === f.id;

// Regras de derivação (origem de cada figura a partir das anteriores).
function derive(by) {
  const d = {};
  for (let k = 0; k < 4; k++) d['d' + (k + 1)] = figureFromBits(['m1', 'm2', 'm3', 'm4'].map(m => by[m].bits[k]).join(''));
  d.n1 = combine(by.m1, by.m2); d.n2 = combine(by.m3, by.m4); d.n3 = combine(d.d1, d.d2); d.n4 = combine(d.d3, d.d4);
  d.rw = combine(d.n1, d.n2); d.lw = combine(d.n3, d.n4); d.judge = combine(d.rw, d.lw); d.reconciler = combine(d.judge, by.m1);
  return d;
}
export function buildShield(mothers) {
  if (!Array.isArray(mothers) || mothers.length !== 4 || !mothers.every(isFig)) throw new Error('são necessárias quatro figuras (as Mães)');
  const by = { m1: mothers[0], m2: mothers[1], m3: mothers[2], m4: mothers[3] };
  Object.assign(by, derive(by));
  const positions = SHIELD_POSITIONS.map(p => ({ ...p, figure: by[p.id] }));
  return { positions, byId: by };
}
// Confere cada posição derivada contra a regra de origem; devolve a lista de erros.
export function checkShield(s) {
  const e = [];
  const by = {}; for (const p of s.positions) by[p.id] = p.figure;
  for (const id of ['m1', 'm2', 'm3', 'm4']) if (!isFig(by[id])) e.push(`${id}: Mãe inválida`);
  if (e.length) return e;
  const exp = derive(by);
  for (const p of SHIELD_POSITIONS.filter(q => q.kind !== 'mother')) {
    if (!by[p.id] || by[p.id].id !== exp[p.id].id) e.push(`${p.label} (${p.id}): esperado ${exp[p.id].la}${by[p.id] ? `, encontrado ${by[p.id].la}` : ''}`);
  }
  if (by.judge && by.judge.totalDots % 2 !== 0) e.push('Juiz (judge): o Juiz deve ser uma figura par');
  return e;
}

// ---- Geração ----
// Método dos pontos: cada linha recebe de 1 a 12 pontos (conta-se e usa-se só a paridade).
export function castMothers(rng) {
  const counts = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => 1 + Math.floor(rng() * 12)));
  return { counts, mothers: counts.map(motherFromCounts) };
}
export function castShield(rng) { const c = castMothers(rng); return { ...buildShield(c.mothers), counts: c.counts }; }

// ---- Métodos de geração (Cap. 5) ----
export const METHODS = Object.freeze([
  { id: 'pontos', label: 'Pontos em papel (método tradicional)', max: 12 },
  { id: 'sementes', label: 'Sementes ou objetos', max: 16 },
  { id: 'digital', label: 'Digital (bits aleatórios)' },
]);
const rowFromCounts = counts => counts.map(n => parityOfDots(n));
// Quatro Mães por um dos métodos. Pontos e sementes sorteiam uma contagem por linha e só a paridade vale; o digital sorteia o bit direto.
export function castMothersBy(rng, method) {
  const m = METHODS.find(x => x.id === method);
  if (!m) throw new Error('método desconhecido: ' + method);
  if (method === 'digital') {
    const bits = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => (rng() < 0.5 ? 0 : 1)));
    return { method, bits, mothers: mothersFromBits(bits) };
  }
  const counts = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => 1 + Math.floor(rng() * m.max)));
  const bits = counts.map(rowFromCounts);
  return { method, counts, bits, mothers: mothersFromBits(bits) };
}
export function mothersFromBits(rows) {
  if (!Array.isArray(rows) || rows.length !== 4) throw new Error('são necessárias quatro Mães');
  return rows.map(r => {
    if (!Array.isArray(r) || r.length !== 4 || r.some(b => b !== 0 && b !== 1)) throw new Error('cada Mãe precisa de quatro bits (0 ou 1)');
    return figureFromBits(r.join(''));
  });
}
export function validateMothers(m) {
  const e = [];
  if (!Array.isArray(m) || m.length !== 4) return ['São necessárias exatamente quatro Mães.'];
  m.forEach((f, i) => { if (!isFig(f)) e.push(`A ${i + 1}ª Mãe não é uma figura válida.`); });
  return e;
}
// Preparação da consulta: pergunta, consulente, assunto e método.
export function validateSetup(s = {}) {
  const e = []; const t = v => (typeof v === 'string' ? v.trim() : '');
  if (t(s.question).length < 8) e.push('Formule a pergunta com pelo menos 8 caracteres.');
  if (!t(s.querent)) e.push('Indique o consulente.');
  if (!t(s.subject)) e.push('Delimite o assunto.');
  if (!METHODS.some(m => m.id === s.method)) e.push('Escolha um método válido.');
  return e;
}

// ---- Escudo: origem, disposição e explicação (Cap. 6) ----
export const SHIELD_ORIGIN = Object.freeze({
  m1: { from: [], rule: 'gerada' }, m2: { from: [], rule: 'gerada' }, m3: { from: [], rule: 'gerada' }, m4: { from: [], rule: 'gerada' },
  d1: { from: ['m1', 'm2', 'm3', 'm4'], rule: 'transposição' }, d2: { from: ['m1', 'm2', 'm3', 'm4'], rule: 'transposição' },
  d3: { from: ['m1', 'm2', 'm3', 'm4'], rule: 'transposição' }, d4: { from: ['m1', 'm2', 'm3', 'm4'], rule: 'transposição' },
  n1: { from: ['m1', 'm2'], rule: 'combinação' }, n2: { from: ['m3', 'm4'], rule: 'combinação' },
  n3: { from: ['d1', 'd2'], rule: 'combinação' }, n4: { from: ['d3', 'd4'], rule: 'combinação' },
  rw: { from: ['n1', 'n2'], rule: 'combinação' }, lw: { from: ['n3', 'n4'], rule: 'combinação' },
  judge: { from: ['rw', 'lw'], rule: 'combinação' }, reconciler: { from: ['judge', 'm1'], rule: 'combinação' },
});
// Disposição tradicional: lida da direita para a esquerda (a 1ª Mãe fica na extrema direita).
export const SHIELD_ROWS = Object.freeze([['m4', 'm3', 'm2', 'm1'], ['d4', 'd3', 'd2', 'd1'], ['n4', 'n3', 'n2', 'n1'], ['lw', 'rw'], ['judge'], ['reconciler']].map(r => Object.freeze(r)));
export function shieldFromIds(ids) {
  if (!Array.isArray(ids) || ids.length !== 4) throw new Error('são necessárias quatro Mães');
  return buildShield(ids.map(figure));
}
export function explainPosition(shield, id) {
  const pos = SHIELD_POSITIONS.find(p => p.id === id);
  if (!pos) throw new Error('posição desconhecida: ' + id);
  const f = shield.byId[id]; const o = SHIELD_ORIGIN[id];
  const label = x => SHIELD_POSITIONS.find(p => p.id === x).label;
  const from = o.from.map(label);
  let text;
  if (o.rule === 'gerada') text = `${pos.label}: figura gerada pelo método de consulta (${f.la}, ${f.bits}).`;
  else if (o.rule === 'transposição') {
    const k = +id.slice(1) - 1;
    text = `${pos.label}: lê-se a linha de ${LINE_NAMES[k]} (${k + 1}ª linha) de cada Mãe, da 1ª à 4ª: ${o.from.map(m => `${shield.byId[m].la} ${shield.byId[m].bits[k]}`).join(', ')}. Juntas formam ${f.bits}, que é ${f.la}.`;
  } else {
    const [a, b] = o.from.map(x => shield.byId[x]);
    text = `${pos.label} = ${label(o.from[0])} + ${label(o.from[1])}: ${a.la} (${a.bits}) combinada com ${b.la} (${b.bits}) dá ${f.bits}, que é ${f.la}.`;
  }
  return { id, label: pos.label, kind: pos.kind, figure: f, from, rule: o.rule, text };
}

// ---- Operações geomânticas (Cap. 7) ----
// Cada linha da tabela: [a, b, a XOR b]. 1 = ímpar (1 ponto), 0 = par (2 pontos).
export const XOR_TABLE = Object.freeze([[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]].map(r => Object.freeze(r)));
const PAR = b => (b ? 'ímpar' : 'par');
export const PARITY_RULES = Object.freeze(XOR_TABLE.map(([a, b, r]) => Object.freeze([PAR(a), PAR(b), PAR(r)])));
export function combineSteps(a, b) {
  if (!isFig(a) || !isFig(b)) throw new Error('combinação exige duas figuras');
  const steps = [...a.bits].map((x, i) => {
    const p = +x, q = +b.bits[i], r = xorBits(p, q);
    return { line: LINE_NAMES[i], a: p, b: q, r, rule: `${PAR(p)} + ${PAR(q)} = ${PAR(r)}` };
  });
  return { steps, result: combine(a, b) };
}
export function judgeFromWitnesses(rw, lw) {
  const judge = combine(rw, lw);
  return { judge, even: judge.totalDots % 2 === 0 };
}
const ORIGIN_IDS = SHIELD_POSITIONS.map(p => p.id);
function deriveOne(id, by) {
  const o = SHIELD_ORIGIN[id];
  if (!o.from.every(x => by[x])) return null;
  if (o.rule === 'transposição') { const k = +id.slice(1) - 1; return figureFromBits(o.from.map(m => by[m].bits[k]).join('')); }
  return combine(by[o.from[0]], by[o.from[1]]);
}
function toFigures(entered) {
  const by = {};
  for (const [id, v] of Object.entries(entered || {})) {
    if (!ORIGIN_IDS.includes(id)) throw new Error('posição desconhecida: ' + id);
    if (v == null || v === '') continue;
    by[id] = figure(v);
  }
  return by;
}
// Confere um escudo digitado por posição (id -> id de figura). A regra é local: cada posição é comparada
// com o que resulta das figuras escritas em suas origens; assim um erro não é contado de novo nas posições seguintes.
export function findShieldErrors(entered) {
  const by = toFigures(entered);
  if (!['m1', 'm2', 'm3', 'm4'].every(m => by[m])) throw new Error('as quatro Mães são necessárias para conferir o escudo');
  const errs = [];
  for (const p of SHIELD_POSITIONS.filter(q => q.kind !== 'mother')) {
    const exp = deriveOne(p.id, by);
    if (!by[p.id]) { if (exp) errs.push({ id: p.id, kind: 'missing', expected: exp.id, found: null }); continue; }
    if (exp && exp.id !== by[p.id].id) errs.push({ id: p.id, kind: 'wrong', expected: exp.id, found: by[p.id].id });
    else if (p.id === 'judge' && by.judge.totalDots % 2 !== 0) errs.push({ id: 'judge', kind: 'wrong', expected: exp ? exp.id : null, found: by.judge.id });
  }
  return errs;
}
// Completa tudo o que pode ser calculado a partir do que foi dado; devolve também o que continua desconhecido.
export function completeShield(partial) {
  const by = toFigures(partial);
  const given = new Set(Object.keys(by));
  const filled = [];
  for (let changed = true; changed;) {
    changed = false;
    for (const id of ORIGIN_IDS) {
      if (by[id] || SHIELD_ORIGIN[id].rule === 'gerada') continue;
      const f = deriveOne(id, by);
      if (f) { by[id] = f; filled.push(id); changed = true; }
    }
  }
  const out = {}; for (const id of ORIGIN_IDS) if (by[id]) out[id] = by[id].id;
  void given;
  return { byId: out, filled, missing: ORIGIN_IDS.filter(id => !by[id]) };
}

// ---- Mapa das casas (Cap. 9) ----
// Casas I–IV recebem as quatro Mães, V–VIII as quatro Filhas e IX–XII as quatro Sobrinhas, na ordem.
export const HOUSE_POSITIONS = Object.freeze(['m1', 'm2', 'm3', 'm4', 'd1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4']);
export function houseChart(shield) {
  if (!shield || !shield.byId || !HOUSE_POSITIONS.every(p => isFig(shield.byId[p]))) throw new Error('escudo inválido para o mapa das casas');
  const houses = HOUSE_POSITIONS.map((pos, i) => ({ n: i + 1, pos, figure: shield.byId[pos] }));
  return { houses, rw: shield.byId.rw, lw: shield.byId.lw, judge: shield.byId.judge, reconciler: shield.byId.reconciler };
}
export function houseAngularity(n) {
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('casa inválida: ' + n);
  return ['angular', 'sucedente', 'cadente'][(n - 1) % 3];
}
export function repeatedFigures(chart) {
  const by = new Map();
  for (const h of chart.houses) { if (!by.has(h.figure.id)) by.set(h.figure.id, []); by.get(h.figure.id).push(h.n); }
  return [...by].filter(([, hs]) => hs.length > 1).map(([figure, hs]) => ({ figure, houses: hs }));
}
export function figureRelation(a, b) {
  if (!isFig(a) || !isFig(b)) throw new Error('relação exige duas figuras');
  if (a.id === b.id) return { kind: 'igual' };
  if (invertFigure(a).id === b.id) return { kind: 'invertida' };
  if (reverseFigure(a).id === b.id) return { kind: 'reversa' };
  return { kind: 'nenhuma' };
}
export function significators(chart, consultantHouse, subjectHouse) {
  for (const n of [consultantHouse, subjectHouse]) if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('casa inválida: ' + n);
  const c = chart.houses[consultantHouse - 1], s = chart.houses[subjectHouse - 1];
  const a = Math.abs(consultantHouse - subjectHouse), dist = Math.min(a, 12 - a);
  const kind = ['a mesma casa', 'contígua', 'sextil', 'quadratura', 'trígono', 'sem aspecto principal', 'oposição'][dist];
  return { consultant: c, subject: s, same: consultantHouse === subjectHouse, combined: combine(c.figure, s.figure), houseRelation: { a: consultantHouse, b: subjectHouse, distance: dist, kind }, figureRelation: figureRelation(c.figure, s.figure) };
}
