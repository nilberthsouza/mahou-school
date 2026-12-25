import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderSchoolSheet } from '../js/ui/schoolsheet.js';
import { renderBlocks } from '../js/ui/blocks.js';
import { validateLessons } from '../js/core/content-validate.js';

const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/data/iching-schools.json', root), 'utf8'));
const by = Object.fromEntries(data.schools.map(s => [s.id, s]));
const IDS = ['confucian', 'daoist', 'xiangshu', 'yili', 'wilhelm', 'jung', 'contemporary'];

test('escolas: sete tradições na ordem do capítulo, com aviso de pluralidade', () => {
  assert.deepEqual(data.schools.map(s => s.id), IDS);
  assert.match(data.note, /não possui uma única tradição/i); assert.match(data.note, /varia/i);
  assert.equal(new Set(data.schools.map(s => s.pt)).size, 7);
});

test('escolas: campos preenchidos e natureza declarada', () => {
  for (const s of data.schools) {
    for (const k of ['pt', 'term', 'period', 'question', 'method', 'limits', 'example']) assert.ok(typeof s[k] === 'string' && s[k].length >= 8, `${s.id}.${k}`);
    assert.ok(['tradição filosófica', 'escola de leitura', 'interpretação moderna'].includes(s.nature), s.id);
    assert.ok(s.focus.length >= 4 && s.markers.length >= 4 && s.statements.length >= 3 && s.figures.length >= 1, s.id);
    assert.match(s.limits, /varia|debat|crític|limit/i, s.id + ' limites');
  }
  assert.equal(by.xiangshu.term.includes('Xiangshu'), true); assert.equal(by.yili.term.includes('Yili'), true);
});

test('escolas: marcadores e afirmações são únicos entre escolas (permitem perguntas sem ambiguidade)', () => {
  const m = data.schools.flatMap(s => s.markers); assert.equal(new Set(m.map(x => x.toLowerCase())).size, m.length);
  const st = data.schools.flatMap(s => s.statements); assert.equal(new Set(st).size, st.length);
  for (const s of data.schools) for (const x of s.markers) assert.ok(s.focus.includes(x), `${s.id}: marcador ${x} deve estar em focus`);
});

test('escolas: sem alegação de comprovação científica; modernas apontam o status das ideias', () => {
  const txt = JSON.stringify(data).toLowerCase();
  assert.ok(!/comprovad[oa] cientificamente/.test(txt));
  assert.match(by.jung.limits, /sem comprova|não é aceit|debat|empíric/i);
});

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
test('schoolsheet: mostra nome, natureza, pergunta, ênfases, método, figuras e limites; escapa HTML', () => {
  const h = renderSchoolSheet(by.yili);
  assert.ok(h.includes(esc(by.yili.pt))); assert.ok(h.includes(esc(by.yili.question))); assert.ok(h.includes(esc(by.yili.limits)));
  for (const f of by.yili.focus) assert.ok(h.includes(esc(f)), f);
  assert.match(h, /tradição filosófica|escola de leitura|interpretação moderna/);
  assert.ok(renderSchoolSheet({ ...by.yili, pt: '<i>x</i>' }).includes('&lt;i&gt;x'));
  assert.match(renderSchoolSheet(undefined), /indispon/i);
});

test('bloco schoolsheet é despachado e validado por schoolIds', () => {
  assert.ok(renderBlocks([{ type: 'schoolsheet', school: 'jung' }], () => false, { schools: by }).includes(esc(by.jung.pt)));
  const ch = { id: 'c', lessons: [{ id: 'l1', title: 't', required: true }] };
  const ex = id => ({ type: 'exercise', id, ex: 'mcq', required: true, q: 'q', o: ['a', 'b', 'c', 'd', 'e'], a: 0, e: 'e' });
  const mk = school => ({ lessons: { l1: { blocks: [{ type: 'h', text: 'Objetivos' }, { type: 'list', items: ['a'] }, { type: 'schoolsheet', school }, ex('a'), ex('b')] } } });
  const ids = new Set(IDS);
  assert.deepEqual(validateLessons(ch, mk('yili'), { schoolIds: ids }), []);
  assert.ok(validateLessons(ch, mk('zzz'), { schoolIds: ids }).some(m => /schoolsheet/.test(m)));
});
