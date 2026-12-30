// Elder Futhark: filtros, comparação e sorteio de estudo. Puro, sem DOM.
import { shuffle } from './rng.js';
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const ETTIR = { 1: 'Freyr e Freyja', 2: 'Hagal', 3: 'Tyr' };
export const LAYERS = { historical: 'Histórica', mythological: 'Mitológica e tradicional', modern: 'Esotérica moderna' };

export function filterRunes(list, { query = '', ett = 0 } = {}) {
  const q = norm(query).trim();
  return list.filter(r => {
    if (Number(ett) && r.ett !== Number(ett)) return false;
    if (!q) return true;
    return [r.id, r.symbol, r.translit, r.protoGermanic, r.nameMeaning, r.oldEnglish, r.oldNorse, r.modern].some(t => norm(t).includes(q));
  });
}

export function compareRunes(a, b) {
  const rows = [['Ætt', r => `${r.ett}º (${ETTIR[r.ett]})`], ['Transliteração', r => r.translit], ['Nome proto-germânico', r => r.protoGermanic], ['Valor fonético', r => r.ipa], ['Significado do nome', r => r.nameMeaning], ['Inglês antigo', r => r.oldEnglish], ['Nórdico antigo', r => r.oldNorse]];
  return rows.map(([label, f]) => ({ label, a: f(a), b: f(b), same: f(a) === f(b) }));
}

// Camadas de uma ficha, em ordem: histórica, mitológica, esotérica moderna.
export function layersOf(r) {
  return [['historical', r.history], ['mythological', r.mythology], ['modern', `${r.modern}. Aspecto construtivo: ${r.constructive} Aspecto destrutivo: ${r.destructive}`]];
}

// Sorteio para estudo (1, 3, 5 ou 9 runas); não é previsão. Cada runa sai uma vez; sem invertidas.
export const DRAW_SIZES = [1, 3, 5, 9];
// Posições didáticas por método: convenções modernas, que variam entre autores (Cap. 10).
export const SPREADS = {
  1: ['Conselho do momento'],
  3: ['Situação', 'Desafio', 'Caminho'],
  5: ['Passado', 'Presente', 'Desafio', 'Apoio', 'Direção'],
  9: ['Grupo 1: origem', 'Grupo 1: contexto', 'Grupo 1: raiz', 'Grupo 2: presente', 'Grupo 2: tensão', 'Grupo 2: apoio', 'Grupo 3: caminho', 'Grupo 3: cuidado', 'Grupo 3: desfecho possível']
};
export function drawRunes(list, n, rng) {
  if (!DRAW_SIZES.includes(n)) throw new Error('Tamanho de sorteio inválido: use 1, 3, 5 ou 9.');
  return shuffle(list.slice(), rng).slice(0, n);
}

// Valida a integridade do conjunto de dados (usada nos testes).
export function validateRunes(d) {
  const e = [], L = d.runes;
  if (L.length !== 24) e.push('Esperadas 24 runas.');
  L.forEach((r, i) => {
    if (r.n !== i + 1) e.push(`Ordem incorreta em ${r.id}.`);
    if (r.ett !== Math.floor(i / 8) + 1) e.push(`Ætt incorreto em ${r.id}.`);
    for (const k of ['id', 'symbol', 'translit', 'protoGermanic', 'ipa', 'nameMeaning', 'history', 'mythology', 'modern', 'constructive', 'destructive', 'consultation', 'example']) if (!r[k]) e.push(`${r.id}: falta ${k}.`);
  });
  if (new Set(L.map(r => r.id)).size !== L.length) e.push('ids repetidos.');
  return e;
}
