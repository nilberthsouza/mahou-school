import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/core/geomancy.js';
import { makeRng } from '../js/core/rng.js';
import { renderShield } from '../js/ui/shieldview.js';

const shield = G.shieldFromIds(['puer', 'via', 'albus', 'carcer']);

test('shieldFromIds monta o mesmo escudo que buildShield e recusa ids inválidos', () => {
  assert.deepEqual(shield.positions.map(p => p.figure.id), G.buildShield(['puer', 'via', 'albus', 'carcer'].map(G.figure)).positions.map(p => p.figure.id));
  assert.throws(() => G.shieldFromIds(['puer', 'via', 'albus']));
  assert.throws(() => G.shieldFromIds(['puer', 'via', 'albus', 'xyz']));
});

test('origem de cada posição: Mães sem origem; Filhas, Sobrinhas, Testemunhas, Juiz e Reconciliador com regra', () => {
  assert.deepEqual(G.SHIELD_ORIGIN.m1, { from: [], rule: 'gerada' });
  assert.deepEqual(G.SHIELD_ORIGIN.d1, { from: ['m1', 'm2', 'm3', 'm4'], rule: 'transposição' });
  assert.deepEqual(G.SHIELD_ORIGIN.n1, { from: ['m1', 'm2'], rule: 'combinação' });
  assert.deepEqual(G.SHIELD_ORIGIN.n3, { from: ['d1', 'd2'], rule: 'combinação' });
  assert.deepEqual(G.SHIELD_ORIGIN.rw, { from: ['n1', 'n2'], rule: 'combinação' });
  assert.deepEqual(G.SHIELD_ORIGIN.lw, { from: ['n3', 'n4'], rule: 'combinação' });
  assert.deepEqual(G.SHIELD_ORIGIN.judge, { from: ['rw', 'lw'], rule: 'combinação' });
  assert.deepEqual(G.SHIELD_ORIGIN.reconciler, { from: ['judge', 'm1'], rule: 'combinação' });
  assert.equal(Object.keys(G.SHIELD_ORIGIN).length, 16);
  // toda regra de combinação reproduz a figura do escudo
  for (const p of G.SHIELD_POSITIONS.filter(x => G.SHIELD_ORIGIN[x.id].rule === 'combinação')) {
    const [a, b] = G.SHIELD_ORIGIN[p.id].from; assert.equal(G.combine(shield.byId[a], shield.byId[b]).id, shield.byId[p.id].id, p.id);
  }
});

test('explainPosition descreve a origem com os códigos e o resultado', () => {
  const e = G.explainPosition(shield, 'n1');
  assert.equal(e.figure.id, 'albus'); assert.deepEqual(e.from, ['1ª Mãe', '2ª Mãe']);
  assert.match(e.text, /Puer/); assert.match(e.text, /Via/); assert.match(e.text, /1101/); assert.match(e.text, /1111/); assert.match(e.text, /0010/); assert.match(e.text, /Albus/);
  const d = G.explainPosition(shield, 'd1');
  assert.equal(d.figure.id, 'puer'); assert.match(d.text, /Fogo/); assert.match(d.text, /1101/);
  assert.match(G.explainPosition(shield, 'm2').text, /gerada/i);
  assert.throws(() => G.explainPosition(shield, 'zz'));
});

test('disposição tradicional: da direita para a esquerda, Mãe 1 na extrema direita', () => {
  assert.deepEqual(G.SHIELD_ROWS.map(r => r.map(p => p)), [['m4', 'm3', 'm2', 'm1'], ['d4', 'd3', 'd2', 'd1'], ['n4', 'n3', 'n2', 'n1'], ['lw', 'rw'], ['judge'], ['reconciler']]);
  assert.equal(G.SHIELD_ROWS.flat().length, 16);
});

test('visão do escudo: 16 células, nomes, códigos e links; destaca a seleção; escapa texto', () => {
  const html = renderShield(shield, { selected: 'judge' });
  assert.equal((html.match(/class="scell/g) || []).length, 16);
  for (const t of ['1ª Mãe', '4ª Filha', '2ª Sobrinha', 'Testemunha Direita', 'Testemunha Esquerda', 'Juiz', 'Reconciliador']) assert.ok(html.includes(t), t);
  assert.ok(html.includes('data-pos="judge"')); assert.match(html, /aria-pressed="true"/);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.equal(renderShield(null), '');
  const r = G.castShield(makeRng(8)); assert.equal((renderShield(r).match(/class="scell/g) || []).length, 16);
});
