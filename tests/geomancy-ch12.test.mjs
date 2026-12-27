import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../js/core/content-validate.js';
import { RULES } from '../js/core/rules.js';
import * as G from '../js/core/geomancy.js';
import * as C from '../js/core/geomancy-cases.js';
import * as A from '../js/core/geomancy-advanced.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const course = j('content/courses/geomancy.json'); const ch = course.chapters[11];
const figs = j('content/data/geomancy-figures.json').figures, houses = j('content/data/geomancy-houses.json').houses;
const sheets = Object.fromEntries(figs.map(f => [f.id, f])); const adv = j('content/data/geomancy-advanced.json'); const cases = j('content/data/geomancy-cases.json').cases;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const byLa = n => G.FIGURES.find(f => f.la === n);
const roman = r => ({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 })[r];
const theme = t => cases.find(c => c.theme === t);
const lab = n => `Casa ${houses[n - 1].roman} — ${houses[n - 1].name}`;
const built = Object.fromEntries(cases.map(c => [c.theme, C.buildCase(c, sheets, houses, adv)]));

test('Geomancia Cap. 12: ligado ao curso com 5 aulas e três arquivos', () => {
  assert.equal(ch.id, 'ch12'); assert.equal(ch.status, 'ready'); assert.equal(ch.lessons.length, 5);
  for (const k of ['lessonsFile', 'questionsFile', 'practicalFile']) assert.ok(ch[k], k);
  assert.deepEqual(V.validateCourse(course), []);
});

test('Geomancia Cap. 12: aulas válidas, com blocos geocase que apontam para casos existentes', () => {
  const file = j(ch.lessonsFile); assert.deepEqual(V.validateLessons(ch, file), []);
  const kinds = new Set(); let geo = 0;
  for (const l of ch.lessons) {
    const bl = file.lessons[l.id].blocks;
    assert.match(bl[0].text, /Objetivos/i); assert.equal(bl[1].type, 'list');
    assert.ok(bl.filter(b => b.type === 'exercise' && b.required !== false).length >= 2, l.id);
    bl.filter(b => b.type === 'note').forEach(b => kinds.add(b.kind));
    for (const b of bl.filter(b => b.type === 'geocase')) { geo++; assert.ok(cases.some(c => c.id === b.caseId), b.caseId); }
  }
  assert.ok(geo >= 4);
  for (const k of ['fact', 'doctrine', 'interpretation', 'practice', 'claim']) assert.ok(kinds.has(k), k);
  const txt = norm(JSON.stringify(file));
  for (const t of ['relacionamentos', 'carreira', 'financas', 'viagens', 'projetos', 'estudos', 'mudancas', 'conflitos', 'dez etapas', 'leitura tradicional', 'leitura astrologica', 'leitura simbolica', 'diario geomantico', 'reflexao critica', 'os autores divergem', 'fictici']) assert.ok(txt.includes(t) || txt.includes(norm(t)), t);
});

test('Geomancia Cap. 12: números citados nas aulas batem com o motor', () => {
  const txt = JSON.stringify(j(ch.lessonsFile).lessons.l2);
  const r = built.Carreira;
  assert.ok(txt.includes(`o Juiz é ${G.FIGURES.find(f => f.id === r.judge).la}`));
  assert.ok(txt.includes(`ocorrem ${r.perfections.filter(p => p.holds).length} das cinco perfeições`));
  const t = j(ch.lessonsFile).lessons.l1.blocks.find(b => b.type === 'table');
  assert.equal(t.rows.length, 8);
  for (const row of t.rows) { const c = theme(row[0]); assert.equal(row[1], lab(c.subjectHouse)); assert.equal(row[2], c.question); }
});

test('Geomancia Cap. 12: 40 questões válidas, únicas, posições equilibradas, sem absolutos na correta', () => {
  const bank = j(ch.questionsFile);
  assert.equal(bank.chapterId, 'ch12'); assert.deepEqual(V.validateQuestions(bank.questions, { min: RULES.THEORY_QUESTIONS }), []);
  assert.equal(bank.questions.length, 40);
  bank.questions.forEach((q, i) => assert.equal(q.id, 'g12-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(bank.questions.map(q => norm(q.q))).size, 40);
  for (let k = 0; k < 5; k++) assert.ok(bank.questions.filter(q => q.a === k).length / 40 <= 0.4);
  for (const q of bank.questions) assert.ok(!/(^|[^\p{L}])(sempre|nunca|garante|comprova)([^\p{L}]|$)/iu.test(q.o[q.a]), q.id);
});

const SCEN = [['não escreveu a interpretação inicial', 'missing-initial', { initial: '' }], ['registrou um acontecimento posterior, mas não escreveu reflexão', 'later-without-reflection', { later: 'Algo ocorreu', reflection: '' }],
  ['escreveu que o mapa previu o resultado com certeza', 'prediction-claim', { initial: 'O mapa previu o resultado com certeza.' }], ['esqueceu de registrar a pergunta', 'missing-question', { question: '' }],
  ['deixou a data em branco', 'missing-date', { date: '' }], ['não indicou o método de geração', 'invalid-method', { method: '' }]];
const good = { date: '2026-12-27', question: 'Pergunta de estudo longa', method: 'pontos', mothers: ['puer', 'via', 'albus', 'carcer'], subjectHouse: 10, initial: 'A leitura sugere atenção.', later: '', reflection: '' };
function check(q, ans, seen) {
  let m;
  if ((m = q.match(/^Estudo de caso «(.+)»: qual figura está na Casa (\w+)\?$/))) { seen.add('F'); assert.equal(ans, G.FIGURES.find(f => f.id === built[m[1]].houseMap[roman(m[2]) - 1].figure).la, q); }
  else if ((m = q.match(/^Estudo de caso «(.+)»: qual é o Juiz\?$/))) { seen.add('J'); assert.equal(ans, G.FIGURES.find(f => f.id === built[m[1]].judge).la, q); }
  else if ((m = q.match(/^Estudo de caso «(.+)»: quantas das cinco perfeições ocorrem entre a Casa I e a casa do assunto\?$/))) { seen.add('P'); assert.equal(ans, String(built[m[1]].perfections.filter(p => p.holds).length), q); }
  else if ((m = q.match(/^Qual é a casa do assunto no tema (.+)\?$/)) || (m = q.match(/^Qual casa do assunto o curso adota para o tema «(.+)»\?$/))) { seen.add('H'); assert.equal(ans, lab(theme(m[1]).subjectHouse), q); }
  else if ((m = q.match(/^Em uma entrada de diário, o estudante (.+)\. Qual problema deve ser apontado\?$/))) {
    seen.add('D'); const s = SCEN.find(x => x[0] === m[1]); assert.ok(s, m[1]);
    const issues = C.geoDiaryIssues({ ...good, ...s[2] }); assert.ok(issues.includes(s[1]), s[1]);
    assert.equal(ans, C.GEO_DIARY_ISSUE_TEXT[s[1]], q);
  } else return false;
  return true;
}
test('Geomancia Cap. 12: questões numéricas conferem com o motor', () => {
  const seen = new Set(); for (const q of j(ch.questionsFile).questions) check(q.q, q.o[q.a], seen);
  for (const k of ['F', 'J', 'P', 'H', 'D']) assert.ok(seen.has(k), k);
});

test('Geomancia Cap. 12: prática, cada resposta conferida com o motor', () => {
  const p = j(ch.practicalFile);
  assert.equal(p.kind, 'classify'); assert.equal(p.count, 10); assert.deepEqual(V.validatePractical(p), []); assert.ok(p.items.length >= 20);
  const seen = new Set();
  for (const it of p.items) { assert.equal(new Set(it.o).size, 5, it.id); assert.ok(check(it.q, it.o[it.a], seen), 'formato desconhecido: ' + it.q); }
  for (const k of ['F', 'J', 'P', 'H', 'D']) assert.ok(seen.has(k), k);
  for (let i = 0; i < 5; i++) assert.ok(p.items.filter(x => x.a === i).length / p.items.length <= 0.4);
});
