// Leitura estruturada de uma consulta geomântica (Cap. 10). Puro, sem DOM.
// Gera pontos de observação a partir dos dados do curso; não faz previsões.
import { figureRelation, significators, houseAngularity, repeatedFigures, combine } from './geomancy.js';
import { significatorAgreement } from './geomancy-tools.js';
import { normalize } from './grading.js';

export const READING_METHODS = Object.freeze([
  { id: 'estrutural', title: 'Leitura estrutural', description: 'Como o mapa foi construído: paridade do Juiz, casas angulares e repetições.' },
  { id: 'simbólica', title: 'Leitura simbólica', description: 'As palavras-chave das figuras do consulente, do assunto e do Juiz.' },
  { id: 'astrológica', title: 'Leitura astrológica', description: 'Planeta, signo e elemento das figuras principais.' },
  { id: 'contextual', title: 'Leitura contextual', description: 'A pergunta, a casa do assunto e a tradição adotada.' },
  { id: 'temporal', title: 'Leitura temporal', description: 'O movimento das figuras: entrando, saindo ou ambos.' },
]);
export const COMMON_ERRORS = Object.freeze([
  { id: 'ignorar-pergunta', title: 'Ignorar a pergunta', fix: 'Escreva a pergunta e escolha a casa do assunto antes de olhar as figuras.' },
  { id: 'figuras-isoladas', title: 'Interpretar figuras isoladamente', fix: 'Leia as Mães, as Testemunhas, o Juiz e as casas em conjunto, comparando as figuras entre si.' },
  { id: 'confundir-testemunhas-juiz', title: 'Confundir Testemunhas e Juiz', fix: 'Leia primeiro as duas Testemunhas e só depois o Juiz, que é a combinação delas.' },
  { id: 'ignorar-casas', title: 'Ignorar a posição das casas', fix: 'Diga em que casa está cada figura e a que assunto essa casa se refere.' },
  { id: 'significado-universal', title: 'Aplicar significados universais sem considerar a tradição', fix: 'Declare a tradição adotada e lembre que os autores divergem.' },
  { id: 'tratar-como-certeza', title: 'Tratar resultados como certezas', fix: 'Use linguagem de possibilidade e registre ressalvas: a leitura é uma síntese de estudo.' },
]);

const sheet = (sheets, f) => { const s = sheets[f.id]; if (!s) throw new Error('ficha ausente: ' + f.id); return s; };
const list = a => a.join(', ');

export function readMothers(chart, sheets) {
  const figures = chart.houses.slice(0, 4).map(h => { const s = sheet(sheets, h.figure); return { house: h.n, figure: h.figure.id, tone: s.tendency, keywords: s.keywords, element: s.element }; });
  const tones = { 'favorável': 0, neutra: 0, 'desfavorável': 0 }; const count = {};
  for (const f of figures) { tones[f.tone]++; count[f.element] = (count[f.element] || 0) + 1; }
  const max = Math.max(...Object.values(count));
  const dominantElements = Object.keys(count).filter(e => count[e] === max);
  const names = figures.map(f => `${sheets[f.figure].la} (Casa ${['I', 'II', 'III', 'IV'][f.house - 1]})`);
  const text = `Leitura das Mães: ${list(names)}. A 1ª Mãe fala da condição do consulente; o conjunto das quatro dá o contexto da consulta. Tendências: ${tones['favorável']} favorável(is), ${tones.neutra} neutra(s), ${tones['desfavorável']} desfavorável(is). Elemento predominante: ${list(dominantElements)}.`;
  return { figures, tones, dominantElements, text };
}
export function readWitnesses(chart, sheets) {
  const r = sheet(sheets, chart.rw), l = sheet(sheets, chart.lw);
  const relation = figureRelation(chart.rw, chart.lw).kind;
  const agreement = significatorAgreement(r, l);
  const text = `Testemunha Direita: ${r.la}. Testemunha Esquerda: ${l.la}. Relação entre as figuras: ${relation}. ${agreement.text} O Juiz, ${combine(chart.rw, chart.lw).la}, resulta da combinação das duas Testemunhas.`;
  return { right: chart.rw.id, left: chart.lw.id, relation, agreement: agreement.kind, judge: combine(chart.rw, chart.lw).id, text };
}
export function readJudge(chart, sheets, subjectHouse) {
  const js = sheet(sheets, chart.judge);
  const inHouses = chart.houses.filter(h => h.figure.id === chart.judge.id).map(h => h.n);
  const toConsultant = figureRelation(chart.judge, chart.houses[0].figure).kind;
  const toSubject = subjectHouse ? figureRelation(chart.judge, chart.houses[subjectHouse - 1].figure).kind : null;
  const coherent = inHouses.length > 0 || toConsultant !== 'nenhuma' || (toSubject !== null && toSubject !== 'nenhuma');
  const text = `Juiz: ${js.la}, síntese da consulta (figura par: ${chart.judge.totalDots % 2 === 0 ? 'sim' : 'não'}). ${js.summary} ${inHouses.length ? `Reaparece nas casas ${inHouses.join(', ')}.` : 'Não reaparece nas doze casas.'} Relação com a figura do consulente: ${toConsultant}${toSubject ? `; com a do assunto: ${toSubject}` : ''}. Critério de estudo do curso: ${coherent ? 'há indícios de coerência com as figuras originais' : 'não há vínculo direto com as figuras do consulente e do assunto'}.`;
  return { figure: chart.judge.id, even: chart.judge.totalDots % 2 === 0, inHouses, toConsultant, toSubject, coherent, text };
}

export function interpretConsultation(chart, sheets, houses, { question = '', subjectHouse, tradition = '' } = {}) {
  const q = String(question).trim();
  if (q.length < 8) throw new Error('a pergunta precisa de pelo menos 8 caracteres');
  if (!Number.isInteger(subjectHouse) || subjectHouse < 1 || subjectHouse > 12) throw new Error('casa do assunto inválida');
  const house = houses[subjectHouse - 1];
  const sig = significators(chart, 1, subjectHouse);
  const cs = sheet(sheets, sig.consultant.figure), ss = sheet(sheets, sig.subject.figure), js = sheet(sheets, chart.judge);
  const agreement = significatorAgreement(cs, ss);
  const rep = repeatedFigures(chart);
  const angular = chart.houses.filter(h => houseAngularity(h.n) === 'angular').map(h => `${sheets[h.figure.id].la} (Casa ${houses[h.n - 1].roman})`);
  const all = chart.houses.map(h => sheet(sheets, h.figure));
  const mv = k => all.filter(s => s.movement === k).length;
  const methods = {
    estrutural: { title: 'Leitura estrutural', points: [
      `O Juiz é ${js.la} e é uma figura par, como deve ser em um escudo calculado sem erro.`,
      `As casas angulares (I, IV, VII e X) têm: ${list(angular)}.`,
      rep.length ? `Figuras repetidas: ${list(rep.map(r => `${sheets[r.figure].la} nas casas ${r.houses.map(n => houses[n - 1].roman).join(', ')}`))}.` : 'Nenhuma figura se repete nas doze casas.'] },
    simbólica: { title: 'Leitura simbólica', points: [
      `Consulente (Casa I), ${cs.la}: ${list(cs.keywords)}.`,
      `Assunto (Casa ${house.roman}), ${ss.la}: ${list(ss.keywords)}.`,
      `Juiz, ${js.la}: ${list(js.keywords)}.`] },
    astrológica: { title: 'Leitura astrológica', points: [
      `Consulente, ${cs.la}: Planeta ${cs.planet}, signo ${cs.sign}, elemento ${cs.element}.`,
      `Assunto, ${ss.la}: Planeta ${ss.planet}, signo ${ss.sign}, elemento ${ss.element}.`,
      cs.element === ss.element ? `As duas figuras têm o mesmo elemento (${cs.element}).` : `As figuras têm elementos diferentes (${cs.element} e ${ss.element}).`] },
    contextual: { title: 'Leitura contextual', points: [
      `Pergunta: "${q}".`,
      `Casa do assunto: Casa ${house.roman} (${house.name}), que trata de ${list(house.themes).toLowerCase()}.`,
      tradition ? `Tradição declarada: ${tradition}. Os autores divergem; a leitura vale para essa fonte.` : 'Nenhuma tradição foi declarada: a leitura não tem fonte definida.'] },
    temporal: { title: 'Leitura temporal', points: [
      `Movimento do consulente (${cs.la}): ${cs.movement}; do assunto (${ss.la}): ${ss.movement}; do Juiz (${js.la}): ${js.movement}.`,
      `Nas doze casas: ${mv('entrando')} figura(s) entrando, ${mv('saindo')} saindo e ${mv('ambos')} em ambos os sentidos.`,
      'Entrando sugere algo que chega; saindo, algo que se afasta; ambos, os dois movimentos. É um critério de leitura, sem datas nem prazos.'] },
  };
  const cautions = [
    'A leitura é uma síntese de estudo: não é previsão e não indica certeza de que algo ocorrerá.',
    `Os autores divergem; cite a tradição${tradition ? ` (${tradition})` : ''} ao apresentar a leitura.`,
    'Não use a leitura para diagnósticos, nem para decisões médicas, jurídicas ou financeiras.',
  ];
  if (agreement.kind === 'contradizem') cautions.push('Consulente e assunto têm tendências contrárias: registre a contradição em vez de escolher uma das figuras.');
  return {
    setup: { question: q, subjectHouse, subjectName: house.name, tradition },
    mothers: readMothers(chart, sheets), witnesses: readWitnesses(chart, sheets), judge: readJudge(chart, sheets, subjectHouse),
    significators: sig, agreement, methods, cautions,
  };
}

const CERTAINTY = ['certamente', 'com certeza', 'sem duvida', 'garantido', 'garante', 'vai acontecer', 'inevitavel', 'e certo que', 'nunca vai', 'jamais'];
export function auditReading({ question = '', subjectHouse, tradition = '', layersRead = [], conclusion = '' } = {}) {
  const issues = []; const add = id => { const e = COMMON_ERRORS.find(x => x.id === id); issues.push({ id, msg: e.title, fix: e.fix }); };
  const has = x => layersRead.includes(x);
  if (String(question).trim().length < 8 || !Number.isInteger(subjectHouse) || subjectHouse < 1 || subjectHouse > 12) add('ignorar-pergunta');
  if (layersRead.length < 3) add('figuras-isoladas');
  if (has('juiz') && !has('testemunhas')) add('confundir-testemunhas-juiz');
  if (!has('casas')) add('ignorar-casas');
  if (!String(tradition).trim()) add('significado-universal');
  const c = normalize(String(conclusion));
  if (CERTAINTY.some(w => c.includes(w))) add('tratar-como-certeza');
  return issues;
}
