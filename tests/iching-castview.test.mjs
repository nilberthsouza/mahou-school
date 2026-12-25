import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/rng.js';
import { castHexagram } from '../js/core/iching.js';
import { renderCastResult, renderCastStep } from '../js/ui/castview.js';

const catalog = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, { n: i + 1, pt: 'Nome ' + (i + 1) }]));

test('castview: resultado mostra o hexagrama original com link, linhas mutáveis e o resultante', () => {
  const rng = makeRng(3); let cast;
  for (let s = 1; s < 200; s++) { cast = castHexagram(makeRng(s), 'coins'); if (cast.reading.resulting) break; }
  const h = renderCastResult(cast, { catalog });
  assert.ok(h.includes(`#/hexagram/${cast.reading.original.number}`));
  assert.ok(h.includes(`#/hexagram/${cast.reading.resulting.number}`));
  assert.match(h, /mutáve/i); assert.match(h, /simula/i);
  assert.equal((h.match(/data-line=/g) || []).length, 6);
  assert.match(h, /não é previsão|sem comprova/i);
});

test('castview: sem linhas mutáveis não há hexagrama resultante', () => {
  let cast;
  for (let s = 1; s < 5000; s++) { cast = castHexagram(makeRng(s), 'coins'); if (!cast.reading.resulting) break; }
  const h = renderCastResult(cast, { catalog });
  assert.match(h, /sem linhas mutáveis/i);
});

test('castview: passo parcial mostra as moedas e a soma, ou as três mudanças das varetas', () => {
  const c = castHexagram(makeRng(5), 'coins');
  assert.match(renderCastStep(c.lines[0], 'coins'), new RegExp('soma', 'i'));
  const y = castHexagram(makeRng(5), 'yarrow');
  const h = renderCastStep(y.lines[0], 'yarrow');
  assert.match(h, /mudança 1/i); assert.match(h, /mudança 3/i);
});
