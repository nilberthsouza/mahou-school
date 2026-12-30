// Enciclopédia de formatos, dedos, montes e linhas da quiromancia. Puro, sem DOM.
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const CATEGORIES = { format: 'Formato de mão', finger: 'Dedo', mount: 'Monte', line: 'Linha', secondary: 'Linha secundária', mark: 'Marca' };

export function filterItems(list, { query = '', kind = '' } = {}) {
  const q = norm(query).trim();
  return list.filter(i => {
    if (kind && i.kind !== kind) return false;
    if (!q) return true;
    return [i.name, i.where, i.planet, i.symbol, i.schools].some(t => norm(t).includes(q));
  });
}

export function countByKind(list) {
  const out = Object.fromEntries(Object.keys(CATEGORIES).map(k => [k, 0]));
  for (const i of list) out[i.kind] += 1;
  return out;
}

export function compareItems(a, b) {
  return [['Categoria', i => CATEGORIES[i.kind]], ['Observação', i => i.where], ['Planeta na tradição', i => i.planet], ['Atribuição tradicional', i => i.symbol], ['Variação entre escolas', i => i.schools]]
    .map(([label, f]) => ({ label, a: f(a), b: f(b), same: f(a) === f(b) }));
}

export function validateReference(d) {
  const e = [], L = d.items;
  if (new Set(L.map(i => i.id)).size !== L.length) e.push('ids repetidos.');
  for (const i of L) {
    if (!CATEGORIES[i.kind]) e.push(`${i.id}: categoria inválida.`);
    for (const k of ['id', 'name', 'where', 'planet', 'symbol', 'schools']) if (!i[k]) e.push(`${i.id}: falta ${k}.`);
  }
  if (!/não são achados anatômicos/.test(d.source)) e.push('A fonte deve declarar que os significados não são achados anatômicos.');
  return e;
}
