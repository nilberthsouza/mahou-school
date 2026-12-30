// Catálogo dos 72 espíritos da Ars Goetia: filtros puros, sem DOM.
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const RANKS = ['rei', 'duque', 'príncipe', 'marquês', 'conde', 'presidente', 'cavaleiro'];

export function filterSpirits(list, { query = '', rank = '' } = {}) {
  const q = norm(query).trim();
  return list.filter(s => {
    if (rank && !s.ranks.includes(rank)) return false;
    if (!q) return true;
    return [s.name, ...s.variants, s.described].some(t => norm(t).includes(q));
  });
}

export function countByRank(list) {
  const out = Object.fromEntries(RANKS.map(r => [r, 0]));
  for (const s of list) for (const r of s.ranks) out[r] += 1;
  return out;
}

export const totalLegions = list => list.reduce((n, s) => n + s.legions, 0);
