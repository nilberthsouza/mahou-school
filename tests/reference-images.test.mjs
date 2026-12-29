import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/data/reference-images.json', root), 'utf8'));
const ALLOWED = ['Domínio público', 'CC BY 4.0', 'CC0'];

test('Imagens de referência: cada item tem arquivo existente, autoria, licença livre e fonte do Commons', () => {
  assert.ok(data.images.length >= 10);
  const files = new Set();
  for (const i of data.images) {
    for (const k of ['file', 'group', 'title', 'author', 'license', 'source', 'caption']) assert.ok(i[k] && String(i[k]).trim(), `${i.file}: ${k}`);
    assert.ok(ALLOWED.includes(i.license), `${i.file}: licença ${i.license}`);
    assert.match(i.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.ok(statSync(new URL(i.file, root)).size > 1000, i.file);
    assert.ok(!files.has(i.file)); files.add(i.file);
  }
});

test('Imagens de referência: cobre baralhos citados no Tarot e itens do I Ching; sem baralho com direitos autorais', () => {
  const t = data.images.filter(i => i.group === 'tarot').map(i => i.title).join(' | ');
  for (const d of ['Rider-Waite-Smith', 'Visconti-Sforza', 'Marselha', 'Etteilla']) assert.ok(t.includes(d), d);
  assert.ok(data.images.filter(i => i.group === 'iching').length >= 4);
  assert.ok(!/thoth/i.test(JSON.stringify(data.images)));
});
