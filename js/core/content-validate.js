// Validação dos contratos de conteúdo (Architecture.md §4). Retorna listas de erros.
import { RULES } from './rules.js';

export function validateQuestions(list, { min = 0, label = 'questões' } = {}) {
  const e = [];
  if (!Array.isArray(list)) return [`${label}: não é lista`];
  if (list.length < min) e.push(`${label}: ${list.length} < ${min}`);
  const ids = new Set();
  list.forEach((q, i) => {
    const w = `${label}[${i}]${q && q.id ? ' ' + q.id : ''}`;
    if (!q.id || ids.has(q.id)) e.push(`${w}: id ausente ou duplicado`);
    ids.add(q.id);
    if (!q.q) e.push(`${w}: enunciado ausente`);
    if (!Array.isArray(q.o) || q.o.length !== RULES.OPTIONS_PER_QUESTION) e.push(`${w}: precisa de ${RULES.OPTIONS_PER_QUESTION} alternativas`);
    else if (new Set(q.o).size !== q.o.length) e.push(`${w}: alternativas repetidas`);
    if (!Number.isInteger(q.a) || q.a < 0 || q.a >= (q.o || []).length) e.push(`${w}: índice da correta inválido`);
    if (!q.e) e.push(`${w}: explicação ausente`);
  });
  return e;
}

export function validateCards(data) {
  const e = []; const c = data.cards || [];
  if (c.length !== 78) e.push(`cartas: ${c.length} != 78`);
  if (new Set(c.map(x => x.id)).size !== c.length) e.push('cartas: ids duplicados');
  const major = c.filter(x => x.arcana === 'major');
  if (major.length !== 22) e.push('maiores != 22');
  else if (!major.every((x, i) => x.number === i)) e.push('maiores devem ir de 0 a 21');
  for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
    const s = c.filter(x => x.suit === suit);
    if (s.length !== 14) e.push(`naipe ${suit}: ${s.length} != 14`);
    if (s.filter(x => x.arcana === 'court').length !== 4) e.push(`naipe ${suit}: corte != 4`);
  }
  c.forEach(x => {
    if (!x.name || !x.kw || x.kw.up.length < 3 || x.kw.rev.length < 3) e.push(`${x.id}: nome ou palavras-chave incompletos`);
  });
  return e;
}

export function validateCourse(course) {
  const e = [];
  if (!course.id || !course.title) e.push('disciplina sem id/título');
  const ids = new Set();
  for (const ch of course.chapters || []) {
    if (ids.has(ch.id)) e.push(`capítulo duplicado ${ch.id}`);
    ids.add(ch.id);
    if (!['ready', 'planned'].includes(ch.status)) e.push(`${ch.id}: status inválido`);
    if (ch.status === 'ready') {
      for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) if (!ch[k]) e.push(`${ch.id}: falta ${k}`);
      if (!ch.lessons.length) e.push(`${ch.id}: sem aulas`);
    }
  }
  return e;
}

export function validateLessons(courseChapter, lessonsFile, { sheetIds = null, trigramIds = null, hexagramIds = null, wingIds = null, schoolIds = null } = {}) {
  const e = [];
  for (const l of courseChapter.lessons) {
    const blocks = lessonsFile.lessons[l.id] && lessonsFile.lessons[l.id].blocks;
    if (!blocks || !blocks.length) { e.push(`aula ${l.id}: sem blocos`); continue; }
    const exIds = new Set();
    for (const b of blocks) {
      if (b.type === 'note' && !['fact', 'doctrine', 'interpretation', 'practice', 'claim'].includes(b.kind)) e.push(`aula ${l.id}: nota sem kind válido`);
      if (b.type === 'cardsheet' && sheetIds && !sheetIds.has(b.card)) e.push(`aula ${l.id}: cardsheet sem ficha para ${b.card}`);
      if (b.type === 'trigramsheet' && trigramIds && !trigramIds.has(b.trigram)) e.push(`aula ${l.id}: trigramsheet sem ficha para ${b.trigram}`);
      if (b.type === 'transformation' && hexagramIds) for (const c of b.cases || []) if (!hexagramIds.has(c.of)) e.push(`aula ${l.id}: transformation com hexagrama inexistente ${c.of}`);
      if (b.type === 'consultation' && !(Array.isArray(b.cases) && b.cases.every(c => Array.isArray(c.values) && c.values.length === 6 && c.values.every(v => [6, 7, 8, 9].includes(v))))) e.push(`aula ${l.id}: consultation inválida`);
      if (b.type === 'relations' && hexagramIds) for (const n of b.hexagrams || []) if (!hexagramIds.has(n)) e.push(`aula ${l.id}: relations com hexagrama inexistente ${n}`);
      if (b.type === 'sequence' && !(['fuxi', 'kingwen'].includes(b.kind) && Number.isInteger(b.from) && Number.isInteger(b.to) && b.from >= 1 && b.to <= 64 && b.from <= b.to)) e.push(`aula ${l.id}: sequence inválida`);
      if (b.type === 'casestudy') for (const c of b.cases || []) {
        const bad = !(['relationships', 'work', 'projects', 'decisions', 'conflicts', 'changes', 'planning', 'personal'].includes(c.theme) && ['coins', 'yarrow'].includes(c.method) && Array.isArray(c.values) && c.values.length === 6 && c.values.every(v => [6, 7, 8, 9].includes(v))
          && [c.context, c.question, c.expected].every(s => typeof s === 'string' && s.trim().length >= 10) && Array.isArray(c.alternatives) && c.alternatives.length >= 2
          && (c.schoolReadings || []).every(r => r && typeof r.reading === 'string' && (!schoolIds || schoolIds.has(r.school))));
        if (bad) e.push(`aula ${l.id}: casestudy inválido`);
      }
      if (b.type === 'diaryentry' && !(Array.isArray(b.entries) && b.entries.length && b.entries.every(x => x && typeof x === 'object'))) e.push(`aula ${l.id}: diaryentry inválido`);
      if (b.type === 'schoolsheet' && schoolIds && !schoolIds.has(b.school)) e.push(`aula ${l.id}: schoolsheet sem ficha para ${b.school}`);
      if (b.type === 'wingsheet' && wingIds && !wingIds.has(b.wing)) e.push(`aula ${l.id}: wingsheet sem ficha para ${b.wing}`);
      if ((b.type === 'hexagramlist' || b.type === 'linesanalysis') && hexagramIds) for (const n of b.hexagrams || []) if (!hexagramIds.has(n)) e.push(`aula ${l.id}: ${b.type} com hexagrama inexistente ${n}`);
      if (b.type === 'exercise') {
        if (exIds.has(b.id)) e.push(`aula ${l.id}: exercício duplicado ${b.id}`);
        exIds.add(b.id);
        if (b.ex === 'mcq' && (!Array.isArray(b.o) || !(b.a >= 0 && b.a < b.o.length))) e.push(`aula ${l.id}/${b.id}: mcq inválido`);
        if (b.ex === 'match' && !(b.pairs && b.pairs.length >= 2)) e.push(`aula ${l.id}/${b.id}: match inválido`);
        if (b.ex === 'order' && !(b.items && b.items.length >= 2)) e.push(`aula ${l.id}/${b.id}: order inválido`);
      }
    }
  }
  return e;
}

export function validatePractical(p) {
  if (p.kind === 'classify') return validateQuestions(p.items, { min: p.count, label: 'prática' });
  if (p.kind === 'reading') {
    const e = [];
    if ((p.rubric || []).reduce((a, r) => a + r.weight, 0) !== 100) e.push('rubrica não soma 100');
    if (!p.positions || !p.positions.length) e.push('sem posições');
    if (!p.contextTerms || !p.contextTerms.length) e.push('sem contextTerms');
    return e;
  }
  if (p.kind === 'iching-lab') {
    const e = []; const W = { question: 10, method: 15, construction: 15, changing: 15, texts: 20, relation: 15, synthesis: 10 };
    const r = p.rubric || [];
    if (r.reduce((a, x) => a + x.weight, 0) !== 100) e.push('rubrica não soma 100');
    for (const [id, w] of Object.entries(W)) if (!r.some(x => x.id === id && x.weight === w)) e.push(`rubrica sem o critério ${id} com peso ${w}`);
    if (!p.scenario) e.push('sem cenário');
    for (const k of ['contextTerms', 'relationTerms', 'hedgeTerms']) if (!Array.isArray(p[k]) || !p[k].length) e.push(`sem ${k}`);
    if (!p.referenceNotes) e.push('sem referenceNotes');
    return e;
  }
  if (p.kind === 'geomancy-lab') {
    const e = []; const W = { question: 10, generation: 10, shield: 20, operations: 15, map: 15, symbolic: 15, synthesis: 15 };
    const r = p.rubric || [];
    if (r.reduce((a, x) => a + x.weight, 0) !== 100) e.push('rubrica não soma 100');
    for (const [id, w] of Object.entries(W)) if (!r.some(x => x.id === id && x.weight === w)) e.push(`rubrica sem o critério ${id} com peso ${w}`);
    if (!p.scenario) e.push('sem cenário');
    if (!Number.isInteger(p.subjectHouse) || p.subjectHouse < 2 || p.subjectHouse > 12) e.push('casa do assunto inválida');
    for (const k of ['contextTerms', 'symbolTerms', 'cautionTerms', 'hedgeTerms']) if (!Array.isArray(p[k]) || !p[k].length) e.push(`sem ${k}`);
    if (!p.referenceNotes) e.push('sem referenceNotes');
    return e;
  }
  return ['kind de prática desconhecido'];
}
