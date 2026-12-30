import test from 'node:test';
import assert from 'node:assert/strict';
import { toRunes, toLatin } from '../js/core/runes-decoder.js';

test('toRunes: exemplo didático ᚲᚨᛒᚨ e dígrafos th/ng', () => {
  assert.equal(toRunes('kaba').runes, 'ᚲᚨᛒᚨ');
  assert.equal(toRunes('thing').runes, 'ᚦᛁᛜ');
  assert.equal(toRunes('Rúna').runes, 'ᚱᚢᚾᚨ');
});
test('toRunes: espaço vira separador, x vira duas runas e desconhecidos são listados', () => {
  assert.equal(toRunes('a b').runes, 'ᚨ᛫ᛒ');
  assert.equal(toRunes('x').runes, 'ᚲᛊ');
  assert.deepEqual(toRunes('aß').unknown, ['ß']);
});
test('toLatin: ida e volta e variantes de forma', () => {
  assert.equal(toLatin('ᚠᚢᚦᚨᚱᚲ').latin, 'fuþark');
  assert.equal(toLatin('ᚺ ᚻ').latin, 'h h');
  assert.equal(toLatin(toRunes('mannaz').runes).latin, 'mannaz');
  assert.deepEqual(toLatin('ᚠ!').unknown, []);
});
