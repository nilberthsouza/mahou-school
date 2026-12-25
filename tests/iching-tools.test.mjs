import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../js/core/iching-tools.js';
import * as I from '../js/core/iching.js';
import { createStore, memoryBackend, defaultState, migrate } from '../js/core/storage.js';
import { saveDiaryEntry, deleteDiaryEntry, diaryList, DIARY_BLOCKING } from '../js/core/diary.js';
import { renderBuilder, renderComparison, renderDiaryForm, renderDiaryList } from '../js/ui/toolsview.js';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const cat = j('content/data/iching-hexagrams.json').hexagrams;
const sheets = j('content/data/iching-hexagram-sheets.json').sheets;
const tri = Object.fromEntries(j('content/data/iching-trigrams.json').trigrams.map(t => [t.id, t]));
const catalog = Object.fromEntries(cat.map(h => [h.n, h]));
const sheetBy = Object.fromEntries(sheets.map(s => [s.n, s]));
const ctx = { catalog, trigrams: tri };

test('filtros da enciclopédia: número, nome, trigramas superior e inferior e tema', () => {
  const list = cat.map(h => ({ ...h, hanzi: sheetBy[h.n]?.hanzi }));
  const f = o => T.filterHexagramList(list, o, sheetBy).map(h => h.n);
  assert.equal(f({}).length, 64);
  assert.deepEqual(f({ query: '11' }), [11]);
  assert.deepEqual(f({ query: 'criativo' }).includes(1), true);
  const up = f({ upper: 'qian' }); assert.equal(up.length, 8); assert.ok(up.every(n => I.hexagram(n).upper === 'qian'));
  const lo = f({ lower: 'kun' }); assert.equal(lo.length, 8); assert.ok(lo.every(n => I.hexagram(n).lower === 'kun'));
  assert.deepEqual(f({ upper: 'kun', lower: 'qian' }), [11]);
  assert.deepEqual(f({ upper: 'qian', lower: 'qian' }), [1]);
  const th = f({ theme: 'espera' }); assert.ok(th.includes(5)); assert.ok(th.length < 64);
  assert.deepEqual(f({ upper: 'li', query: '14' }), [14]);
  assert.deepEqual(f({ query: 'xyz-nada' }), []);
});

test('construtor: identifica número, nome, trigramas, estrutura e sequência King Wen', () => {
  for (let n = 1; n <= 64; n++) {
    const b = T.buildHexagram(I.hexagram(n).lines);
    assert.equal(b.number, n); assert.equal(b.upper, I.hexagram(n).upper); assert.equal(b.lower, I.hexagram(n).lower);
    assert.equal(b.pair, I.pairOf(n)); assert.equal(b.kingWen, n); assert.equal(b.fuxi, I.fuxiPosition(n));
    assert.equal(b.binary, I.toBinary(I.hexagram(n).lines)); assert.deepEqual(b.lines, I.hexagram(n).lines);
  }
  assert.equal(T.buildHexagram([1, 1, 1, 0, 0, 0]).number, 11);
  for (const bad of [[1, 1], null, [1, 1, 1, 1, 1, 2], 'x', [1, 1, 1, 1, 1, 1, 1]]) assert.throws(() => T.buildHexagram(bad));
});

test('comparador: diferenças linha a linha, trigramas e conjuntos original/resultante/nuclear/invertido/complementar', () => {
  const c = T.compareHexagrams(11, 12);
  assert.equal(c.changedCount, 6); assert.deepEqual(c.changed, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(c.upper, { from: 'kun', to: 'qian', changed: true }); assert.deepEqual(c.lower, { from: 'qian', to: 'kun', changed: true });
  assert.equal(c.lines[0].from, 1); assert.equal(c.lines[0].to, 0);
  const same = T.compareHexagrams(1, 1); assert.equal(same.changedCount, 0); assert.equal(same.identical, true);
  const half = T.compareHexagrams(1, 44); assert.deepEqual(half.changed, [1]); assert.equal(half.upper.changed, false); assert.equal(half.lower.changed, true);
  const set = T.comparisonSet(1, [1]);
  assert.deepEqual(set.map(x => x.key), ['resulting', 'nuclear', 'reverse', 'complement']);
  assert.equal(set[0].to, 44); assert.equal(set[1].to, I.hexagramFromLines(I.nuclear(I.hexagram(1).lines)).number);
  assert.equal(set[3].to, 2); assert.equal(set[2].to, 1); assert.equal(set[2].comparison.identical, true);
  assert.deepEqual(T.comparisonSet(1, []).map(x => x.key), ['nuclear', 'reverse', 'complement']);
  assert.deepEqual(T.comparisonSet(3, [1, 2, 3, 4, 5, 6]).find(x => x.key === 'resulting').to, 50);
  assert.throws(() => T.comparisonSet(0, [])); assert.throws(() => T.comparisonSet(1, [7]));
});

test('diário persistente: salvar, listar, editar e excluir, com validação e backup', () => {
  const st = defaultState(); assert.deepEqual(st.diary, []);
  const base = { date: '2026-12-25', question: 'Como avaliar o projeto?', method: 'coins', values: [7, 8, 9, 7, 7, 6], initial: 'Leitura inicial simbólica.', later: '', reflection: '' };
  const r = saveDiaryEntry(st, base, { now: () => 1000 });
  assert.equal(r.ok, true); assert.ok(r.id); assert.equal(st.diary.length, 1); assert.deepEqual(r.warnings, []);
  assert.equal(st.diary[0].createdAt, 1000);
  for (const [k, v] of [['date', ''], ['question', ' '], ['method', 'dados'], ['values', [7, 8]]]) {
    const bad = saveDiaryEntry(st, { ...base, [k]: v }); assert.equal(bad.ok, false); assert.ok(bad.errors.length);
  }
  assert.equal(st.diary.length, 1);
  const w = saveDiaryEntry(st, { ...base, initial: '' }); assert.equal(w.ok, true); assert.deepEqual(w.warnings, ['missing-initial']);
  const cl = saveDiaryEntry(st, { ...base, later: 'Deu certo.', reflection: 'A consulta previu o resultado.' }); assert.ok(cl.warnings.includes('prediction-claim'));
  const edit = saveDiaryEntry(st, { ...base, id: r.id, later: 'Aconteceu algo.', reflection: 'Pode ser coincidência.' }, { now: () => 2000 });
  assert.equal(edit.ok, true); assert.equal(edit.id, r.id); assert.equal(st.diary.length, 3);
  const e0 = st.diary.find(e => e.id === r.id); assert.equal(e0.createdAt, 1000); assert.equal(e0.updatedAt, 2000); assert.equal(e0.later, 'Aconteceu algo.');
  assert.deepEqual(diaryList(st).map(e => e.date), [...diaryList(st).map(e => e.date)].sort().reverse());
  assert.equal(deleteDiaryEntry(st, r.id), true); assert.equal(deleteDiaryEntry(st, 'nao-existe'), false); assert.equal(st.diary.length, 2);
  assert.deepEqual(DIARY_BLOCKING, ['missing-date', 'missing-question', 'invalid-method', 'invalid-values']);
  const unsafe = saveDiaryEntry(st, { ...base, question: '<b>x</b>' }); assert.equal(unsafe.ok, true);
});

test('diário no armazenamento: persiste, entra no backup, e estados antigos sem diary continuam válidos', () => {
  const b = memoryBackend(); const s = createStore(b); s.load();
  s.update(st => { saveDiaryEntry(st, { date: '2026-12-25', question: 'Pergunta de teste', method: 'yarrow', values: [8, 8, 8, 8, 8, 8], initial: 'Leitura.', later: '', reflection: '' }); });
  const s2 = createStore(b); s2.load(); assert.equal(s2.state.diary.length, 1);
  const imp = s2.parseImport(s2.exportJSON()); assert.equal(imp.ok, true); assert.equal(imp.state.diary.length, 1);
  const old = defaultState(); delete old.diary; const m = migrate(old); assert.equal(m.ok, true); assert.deepEqual(m.state.diary, []);
  const bad = defaultState(); bad.diary = 'x'; assert.equal(migrate(bad).ok, false);
  const bad2 = defaultState(); bad2.diary = [{}]; assert.equal(migrate(bad2).ok, true);
});

test('views: construtor, comparador e diário', () => {
  const b = renderBuilder(T.buildHexagram(I.hexagram(11).lines), ctx);
  for (const t of [/Hexagrama 11/, /A Paz|Paz/, /King Wen/, /Terra/, /Céu/, /href="#\/hexagram\/11"/, /Comparar/]) assert.match(b, t);
  assert.match(renderBuilder(null, ctx), /Selecione as seis linhas|seis linhas/i);
  assert.equal((renderBuilder(null, ctx).match(/name="bl-/g) || []).length >= 6, true);
  const c = renderComparison(T.comparisonSet(1, [1]), 1, ctx);
  for (const t of [/Resultante/, /Nuclear/, /Invertido/, /Complementar/, /1 linha mudou|linha mudou/, /simétrico|idêntico/i, /href="#\/hexagram\/44"/]) assert.match(c, t);
  assert.match(c, /class="[^"]*changed/);
  const f = renderDiaryForm({}, ctx); for (const t of [/Data/, /Pergunta/, /Método/, /Interpretação/, /Observações posteriores/, /Reflexão/, /Salvar/]) assert.match(f, t);
  assert.match(renderDiaryList([], ctx), /Nenhuma consulta/);
  const st = defaultState(); saveDiaryEntry(st, { date: '2026-12-25', question: '<script>x</script>', method: 'coins', values: [7, 9, 7, 7, 7, 7], initial: 'a', later: '', reflection: '' });
  const l = renderDiaryList(diaryList(st), ctx); assert.ok(!l.includes('<script>')); assert.match(l, /&lt;script&gt;/); assert.match(l, /Excluir/); assert.match(l, /Editar/); assert.match(l, /href="#\/hexagram\/\d+"/);
});
