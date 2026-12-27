// Ferramentas da enciclopédia geomântica. Puro, sem DOM.
import { figureFromBits } from './geomancy.js';
import { normalize } from './grading.js';

const SIGNS = { Áries: 'Fogo', Leão: 'Fogo', Sagitário: 'Fogo', Touro: 'Terra', Virgem: 'Terra', Capricórnio: 'Terra', Gêmeos: 'Ar', Libra: 'Ar', Aquário: 'Ar', Câncer: 'Água', Escorpião: 'Água', Peixes: 'Água' };
export function signElement(sign) { if (!SIGNS[sign]) throw new Error('signo desconhecido: ' + sign); return SIGNS[sign]; }

// filtros: query (nome latino, tradução ou palavra-chave), planet, element, quality (valores exatos)
export function filterFigures(list, { query = '', planet = '', element = '', quality = '' } = {}) {
  const q = normalize(query).trim();
  return list.filter(s => (!planet || s.planet === planet) && (!element || s.element === element) && (!quality || s.quality === quality)
    && (!q || [s.id, s.la, s.pt, ...s.keywords].some(v => normalize(v).includes(q))));
}
export function identifyByCode(code) { return typeof code === 'string' && /^[01]{4}$/.test(code.trim()) ? figureFromBits(code.trim()) : null; }
export function identifyByKeyword(list, word) {
  const w = normalize(word).trim(); if (!w) return null;
  return list.find(s => s.keywords.some(k => normalize(k) === w) || normalize(s.pt) === w) || null;
}

// ---- Correspondências astrológicas (Cap. 4) ----
const RULERS = { Áries: 'Marte', Touro: 'Vênus', Gêmeos: 'Mercúrio', Câncer: 'Lua', Leão: 'Sol', Virgem: 'Mercúrio', Libra: 'Vênus', Escorpião: 'Marte', Sagitário: 'Júpiter', Capricórnio: 'Saturno', Aquário: 'Saturno', Peixes: 'Júpiter' };
export function signRuler(sign) { if (!RULERS[sign]) throw new Error('signo desconhecido: ' + sign); return RULERS[sign]; }
const NATURE = { Júpiter: 'benéfico', Vênus: 'benéfico', Saturno: 'maléfico', Marte: 'maléfico', Sol: 'luminar', Lua: 'luminar', Mercúrio: 'neutro', 'Nodo Norte': 'ponto lunar', 'Nodo Sul': 'ponto lunar' };
export function planetNature(planet) { if (!NATURE[planet]) throw new Error('planeta desconhecido: ' + planet); return NATURE[planet]; }
export function elementPolarity(el) { const p = { Fogo: 'ativa', Ar: 'ativa', Água: 'passiva', Terra: 'passiva' }[el]; if (!p) throw new Error('elemento desconhecido: ' + el); return p; }
export function elementTemperament(el) { const t = { Fogo: 'colérico', Ar: 'sanguíneo', Água: 'fleumático', Terra: 'melancólico' }[el]; if (!t) throw new Error('elemento desconhecido: ' + el); return t; }
function group(list, key) { const o = {}; for (const s of list) (o[s[key]] = o[s[key]] || []).push(s.id); return o; }
export const figuresBySign = list => group(list, 'sign');
export const figuresByPlanet = list => group(list, 'planet');
// Compara duas tabelas de correspondência; devolve [{ id, fields }] só das figuras que divergem.
export function compareTables(a, b) {
  const by = Object.fromEntries(b.map(s => [s.id, s])); const out = [];
  for (const s of a) { const o = by[s.id]; const fields = ['planet', 'sign', 'element', 'quality', 'movement'].filter(k => o && o[k] !== s[k]); if (fields.length) out.push({ id: s.id, fields }); }
  return out;
}

// ---- As doze casas (Cap. 8) ----
const checkHouse = n => { if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('casa inválida: ' + n); return n; };
export const houseOpposite = n => ((checkHouse(n) + 5) % 12) + 1;
export const houseTrines = n => [((checkHouse(n) + 3) % 12) + 1, ((n + 7) % 12) + 1];
const ASPECTS = ['a mesma casa', 'contígua', 'sextil', 'quadratura', 'trígono', 'sem aspecto principal', 'oposição'];
// Relação por distância no círculo de 12 casas (vocabulário emprestado da astrologia; doutrina, e não fato).
export function houseRelation(a, b) {
  checkHouse(a); checkHouse(b);
  const d = Math.abs(a - b), dist = Math.min(d, 12 - d);
  return { a, b, distance: dist, kind: ASPECTS[dist] };
}
export function findHousesBySubject(houses, query) {
  const q = normalize(String(query || '')).trim();
  if (!q) return [];
  return houses.filter(h => normalize([h.name, h.summary, ...h.themes, ...(h.questions || [])].join(' ')).includes(q));
}
// Síntese de estudo: combina a figura (tendência, palavras-chave, contexto) com os assuntos da casa.
// Não é uma tabela tradicional de "figura × casa": os autores divergem, e o texto declara isso.
export function readFigureInHouse(sheet, house) {
  if (!sheet || !sheet.id || !Array.isArray(sheet.keywords)) throw new Error('ficha de figura inválida');
  if (!house || !house.n || !Array.isArray(house.themes)) throw new Error('casa inválida');
  const tone = sheet.tendency;
  const lean = { favorável: 'tende a ajudar', neutra: 'não pende para nenhum lado por si só', desfavorável: 'tende a dificultar' }[tone];
  const text = `Síntese de estudo: ${sheet.la} na Casa ${house.roman} (${house.name}). A casa trata de ${house.themes.join(', ').toLowerCase()}. ${sheet.la} ${lean} e traz as ideias de ${sheet.keywords.join(', ')}. ${sheet.summary} Aplicada à casa, a leitura pergunta como essas ideias aparecem em ${house.themes[0].toLowerCase()} e nos demais assuntos da casa. ${sheet.context}`;
  return { kind: 'síntese de estudo', figure: sheet.id, house: house.n, tone, text, caution: 'Os autores divergem sobre o significado de cada figura em cada casa; esta é uma síntese de estudo, e não uma regra da tradição.' };
}

// Tendência das figuras do mapa (usa as fichas) e concordância entre dois significadores.
export function chartTendencies(chart, sheetsById) {
  const out = { 'favorável': 0, neutra: 0, 'desfavorável': 0 };
  for (const h of chart.houses) { const s = sheetsById[h.figure.id]; if (!s || !(s.tendency in out)) throw new Error('ficha ausente: ' + h.figure.id); out[s.tendency]++; }
  return out;
}
export function significatorAgreement(a, b) {
  if (!a || !b) throw new Error('duas fichas são necessárias');
  const x = a.tendency, y = b.tendency;
  if (x === 'neutra' || y === 'neutra') return { kind: 'um é neutro', text: 'Ao menos um dos significadores é neutro: a leitura depende do contexto e das demais casas.' };
  if (x === y) return { kind: 'concordam', text: `Os dois significadores têm tendência ${x}: indicam o mesmo sentido.` };
  return { kind: 'contradizem', text: 'Os significadores têm tendências contrárias: há contradição a examinar, sem decidir só por uma das duas figuras.' };
}
