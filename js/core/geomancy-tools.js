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
