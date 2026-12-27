// Técnicas avançadas da geomancia (Cap. 11). Puro, sem DOM.
// As definições de perfeição são formulações didáticas do curso; os autores divergem na formulação exata.
import { combine, figureRelation } from './geomancy.js';

export const PERFECTIONS = Object.freeze([
  { id: 'ocupação', title: 'Perfeição por ocupação', definition: 'A mesma figura ocupa a casa do consulente e a casa do assunto.' },
  { id: 'conjunção', title: 'Perfeição por conjunção', definition: 'A figura de um significador aparece em uma casa contígua à casa do outro.' },
  { id: 'mutação', title: 'Perfeição por mutação', definition: 'As figuras dos dois significadores são invertidas ou reversas uma da outra: uma se transforma na outra.' },
  { id: 'translação', title: 'Perfeição por translação', definition: 'A figura que resulta da combinação dos dois significadores aparece em uma terceira casa, que "leva a mensagem" entre eles.' },
  { id: 'ocupação-de-casas', title: 'Perfeição por ocupação de casas', definition: 'O Juiz repete a figura de uma das duas casas significadoras.' },
]);

const okHouse = n => { if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('casa inválida: ' + n); };
const neighbours = n => [((n + 10) % 12) + 1, (n % 12) + 1];

export function perfections(chart, consultantHouse, subjectHouse) {
  okHouse(consultantHouse); okHouse(subjectHouse);
  const fc = chart.houses[consultantHouse - 1].figure, fs = chart.houses[subjectHouse - 1].figure;
  const at = n => chart.houses[n - 1].figure.id;
  const comb = combine(fc, fs).id;
  const conjC = neighbours(subjectHouse).filter(n => at(n) === fc.id), conjS = neighbours(consultantHouse).filter(n => at(n) === fs.id);
  const third = chart.houses.filter(h => h.n !== consultantHouse && h.n !== subjectHouse && h.figure.id === comb).map(h => h.n);
  const rel = figureRelation(fc, fs).kind;
  const raw = {
    'ocupação': [fc.id === fs.id && consultantHouse !== subjectHouse, `${fc.la} na Casa ${consultantHouse} e ${fs.la} na Casa ${subjectHouse}.`],
    'conjunção': [conjC.length + conjS.length > 0, conjC.length || conjS.length ? `Casas contíguas com a figura do outro significador: ${[...conjC, ...conjS].join(', ')}.` : 'Nenhuma casa contígua repete a figura do outro significador.'],
    'mutação': [rel === 'invertida' || rel === 'reversa', `Relação entre as figuras: ${rel}.`],
    'translação': [third.length > 0, third.length ? `${combine(fc, fs).la}, a combinação dos significadores, aparece nas casas ${third.join(', ')}.` : `${combine(fc, fs).la}, a combinação dos significadores, não aparece em uma terceira casa.`],
    'ocupação-de-casas': [chart.judge.id === fc.id || chart.judge.id === fs.id, `Juiz: ${chart.judge.la}.`],
  };
  return PERFECTIONS.map(p => ({ id: p.id, title: p.title, holds: raw[p.id][0], detail: raw[p.id][1] }));
}

// Modelo didático da Via Puncti: cadeia de combinações; as fontes divergem na construção exata.
export function viaPuncti(chart, consultantHouse, subjectHouse) {
  okHouse(consultantHouse); okHouse(subjectHouse);
  const start = chart.houses[consultantHouse - 1].figure;
  const seq = [['consulente', start], ['assunto', chart.houses[subjectHouse - 1].figure], ['Juiz', chart.judge], ['Reconciliador', chart.reconciler]];
  let cur = start; const steps = [{ label: 'consulente', figure: start.id, with: null }];
  for (const [label, f] of seq.slice(1)) { cur = combine(cur, f); steps.push({ label, figure: cur.id, with: f.id }); }
  return { steps, final: cur.id };
}

export function witnessCase(right, left) {
  const judge = combine(right, left);
  const rel = figureRelation(right, left).kind;
  const kind = rel === 'igual' ? 'iguais' : rel === 'invertida' ? 'invertidas' : rel === 'reversa' ? 'reversas' : 'outras';
  return { kind, judge: judge.id, even: judge.totalDots % 2 === 0 };
}

export function dignityOf(planet, sign, adv) {
  if (planet === 'Nodo Norte' || planet === 'Nodo Sul') return { kind: 'sem dignidade clássica' };
  const d = adv.dignities[planet]; if (!d) throw new Error('planeta desconhecido: ' + planet);
  if (d.domicile.includes(sign)) return { kind: 'domicílio' };
  if (d.exaltation.includes(sign)) return { kind: 'exaltação' };
  if (d.detriment.includes(sign)) return { kind: 'detrimento' };
  if (d.fall.includes(sign)) return { kind: 'queda' };
  return { kind: 'peregrino' };
}
export const figureDignity = (sheet, adv) => dignityOf(sheet.planet, sheet.sign, adv);
export const planetDay = (planet, adv) => adv.days[planet] || null;
export function elementDirection(element, adv) { const d = adv.directions[element]; if (!d) throw new Error('elemento desconhecido: ' + element); return d; }
export function seasonOfSign(sign, adv) { const s = adv.seasons[sign]; if (!s) throw new Error('signo desconhecido: ' + sign); return s; }
export function advancedProfile(sheet, adv) {
  return { dignity: figureDignity(sheet, adv), day: planetDay(sheet.planet, adv), direction: elementDirection(sheet.element, adv), season: seasonOfSign(sheet.sign, adv) };
}
