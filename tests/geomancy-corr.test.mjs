import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../js/core/geomancy-tools.js';

const sheets = JSON.parse(readFileSync(new URL('../content/data/geomancy-figures.json', import.meta.url), 'utf8')).figures;

test('regente tradicional de cada signo, natureza do planeta, polaridade e temperamento do elemento', () => {
  const r = { Áries: 'Marte', Touro: 'Vênus', Gêmeos: 'Mercúrio', Câncer: 'Lua', Leão: 'Sol', Virgem: 'Mercúrio', Libra: 'Vênus', Escorpião: 'Marte', Sagitário: 'Júpiter', Capricórnio: 'Saturno', Aquário: 'Saturno', Peixes: 'Júpiter' };
  for (const [s, p] of Object.entries(r)) assert.equal(T.signRuler(s), p, s);
  assert.throws(() => T.signRuler('Ofiúco'));
  assert.equal(T.planetNature('Júpiter'), 'benéfico'); assert.equal(T.planetNature('Vênus'), 'benéfico');
  assert.equal(T.planetNature('Saturno'), 'maléfico'); assert.equal(T.planetNature('Marte'), 'maléfico');
  assert.equal(T.planetNature('Sol'), 'luminar'); assert.equal(T.planetNature('Lua'), 'luminar'); assert.equal(T.planetNature('Mercúrio'), 'neutro');
  assert.equal(T.planetNature('Nodo Norte'), 'ponto lunar'); assert.throws(() => T.planetNature('Plutão'));
  assert.equal(T.elementPolarity('Fogo'), 'ativa'); assert.equal(T.elementPolarity('Ar'), 'ativa');
  assert.equal(T.elementPolarity('Água'), 'passiva'); assert.equal(T.elementPolarity('Terra'), 'passiva');
  assert.deepEqual(['Fogo', 'Ar', 'Água', 'Terra'].map(T.elementTemperament), ['colérico', 'sanguíneo', 'fleumático', 'melancólico']);
});

test('cada signo tem uma ou duas figuras (16 no total); o planeta das 12 figuras planetárias é o regente do signo', () => {
  const bySign = T.figuresBySign(sheets);
  assert.equal(Object.keys(bySign).length, 12);
  assert.equal(Object.values(bySign).flat().length, 16);
  assert.deepEqual(bySign['Câncer'].sort(), ['populus', 'via']);
  assert.deepEqual(bySign['Sagitário'].sort(), ['acquisitio', 'caput-draconis']);
  assert.deepEqual(bySign['Virgem'].sort(), ['cauda-draconis', 'conjunctio']);
  assert.deepEqual(bySign['Áries'], ['puer']);
  for (const s of sheets) if (!/^Nodo/.test(s.planet)) assert.equal(T.signRuler(s.sign), s.planet, s.id);
});

test('figuras por planeta: Lua 2, Sol 2, Júpiter 2, Vênus 2, Saturno 2, Marte 2, Mercúrio 2, Nodos 1 cada', () => {
  const byPlanet = T.figuresByPlanet(sheets);
  for (const p of ['Lua', 'Sol', 'Júpiter', 'Vênus', 'Saturno', 'Marte', 'Mercúrio']) assert.equal(byPlanet[p].length, 2, p);
  assert.deepEqual(byPlanet['Nodo Norte'], ['caput-draconis']); assert.deepEqual(byPlanet['Nodo Sul'], ['cauda-draconis']);
  assert.deepEqual(byPlanet['Marte'].sort(), ['puer', 'rubeus']);
});

test('comparação de sistemas: figura a figura, onde duas tabelas divergem', () => {
  const alt = sheets.map(s => (s.id === 'caput-draconis' ? { ...s, sign: 'Virgem' } : s.id === 'cauda-draconis' ? { ...s, sign: 'Sagitário' } : s));
  const diff = T.compareTables(sheets, alt);
  assert.deepEqual(diff.map(d => d.id), ['caput-draconis', 'cauda-draconis']);
  assert.deepEqual(diff[0].fields, ['sign']);
  assert.deepEqual(T.compareTables(sheets, sheets), []);
});
