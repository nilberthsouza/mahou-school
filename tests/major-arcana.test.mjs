import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const j = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const cards = Object.fromEntries(j('content/data/tarot-cards.json').cards.map(c => [c.id, c]));
const data = j('content/data/tarot-major-arcana.json');

const TEXT_FIELDS = ['visual', 'symbolism', 'traditional', 'psychological', 'spiritual', 'upright', 'reversed', 'love', 'work', 'money', 'growth'];

test('Cap. 4: fichas dos Arcanos Maiores têm todos os campos exigidos', () => {
  assert.ok(data.sheets.length >= 1);
  const seen = new Set();
  for (const s of data.sheets) {
    assert.ok(cards[s.id] && cards[s.id].arcana === 'major', `id inválido ${s.id}`);
    assert.ok(!seen.has(s.id), 'ficha duplicada ' + s.id); seen.add(s.id);
    for (const f of TEXT_FIELDS) assert.ok(typeof s[f] === 'string' && s[f].length >= 40, `${s.id}.${f} ausente ou curto`);
    assert.ok(Array.isArray(s.elements) && s.elements.length >= 4, `${s.id}: elementos da ilustração (>=4)`);
    assert.ok(Array.isArray(s.examples) && s.examples.length >= 2, `${s.id}: exemplos (>=2)`);
    assert.ok(Array.isArray(s.combinations) && s.combinations.length >= 2, `${s.id}: combinações (>=2)`);
    for (const c of s.combinations) {
      assert.ok(cards[c.with] && c.with !== s.id, `${s.id}: combinação inválida ${c.with}`);
      assert.ok(c.text.length >= 30);
    }
    for (const k of ['marseille', 'rws', 'thoth']) assert.ok(s.schools && s.schools[k] && s.schools[k].length >= 40, `${s.id}: escola ${k}`);
  }
});

test('fichas seguem a ordem das cartas e não excedem 22', () => {
  const nums = data.sheets.map(s => cards[s.id].number);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
  assert.ok(data.sheets.length <= 22);
});

test('Regra 4: capítulo 4 só é ready com as 22 fichas', () => {
  const ch4 = j('content/courses/tarot.json').chapters.find(c => c.id === 'ch04');
  if (data.sheets.length < 22) assert.equal(ch4.status, 'planned', 'faltam fichas; capítulo deve continuar planned');
});

test('as fichas declaram a natureza epistêmica de seus campos', () => {
  assert.ok(data.notes && /interpreta/i.test(data.notes) && /doutrin/i.test(data.notes));
});
