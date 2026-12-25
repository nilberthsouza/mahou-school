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
