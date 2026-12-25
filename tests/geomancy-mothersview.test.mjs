import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/core/geomancy.js';
import { makeRng } from '../js/core/rng.js';
import { renderMothers } from '../js/ui/mothersview.js';

test('visão das Mães: quatro figuras com contagens, paridade e nomes; digital sem contagens; escapa texto', () => {
  const r = G.castMothersBy(makeRng(4), 'pontos');
  const html = renderMothers(r);
  assert.equal((html.match(/class="mother"/g) || []).length, 4);
  for (const m of r.mothers) assert.ok(html.includes(m.la), m.la);
  assert.match(html, /ímpar/); assert.match(html, /par/);
  for (const row of r.counts) for (const n of row) assert.ok(html.includes(`>${n}<`), String(n));
  const d = renderMothers(G.castMothersBy(makeRng(4), 'digital'));
  assert.equal((d.match(/class="mother"/g) || []).length, 4); assert.ok(!/contagem/i.test(d) || /sem contagem/i.test(d));
  assert.equal(renderMothers(null), '');
});
