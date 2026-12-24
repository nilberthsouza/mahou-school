import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, memoryBackend, defaultState, migrate } from '../js/core/storage.js';
import { RULES } from '../js/core/rules.js';

test('AT-PER-01 salvar e recarregar devolve o mesmo estado', () => {
  const b = memoryBackend();
  const s1 = createStore(b);
  s1.load();
  s1.update(s => { s.lessons['tarot:c1:l1'] = { at: 1 }; });
  const s2 = createStore(b);
  s2.load();
  assert.deepEqual(s2.state.lessons['tarot:c1:l1'], { at: 1 });
  assert.equal(s2.state.schemaVersion, RULES.SCHEMA_VERSION);
});

test('AT-PER-02 estado sem versão é migrado preservando dados', () => {
  const r = migrate({ lessons: { a: { at: 5 } } });
  assert.ok(r.ok);
  assert.equal(r.state.schemaVersion, RULES.SCHEMA_VERSION);
  assert.deepEqual(r.state.lessons.a, { at: 5 });
  assert.ok(Array.isArray(r.state.attempts));
});

test('AT-PER-03 JSON corrompido: estado novo, cópia preservada, flag recovered', () => {
  const b = memoryBackend();
  b.setItem('mahou-school:state', '{not json');
  const s = createStore(b);
  s.load();
  assert.equal(s.recovered, true);
  assert.deepEqual(s.state.attempts, []);
  const keys = b.keys().filter(k => k.startsWith('mahou-school:corrupt:'));
  assert.equal(keys.length, 1);
  assert.equal(b.getItem(keys[0]), '{not json');
});

test('AT-PER-04 versão futura é recusada sem sobrescrever', () => {
  const b = memoryBackend();
  const future = JSON.stringify({ schemaVersion: 999, x: 1 });
  b.setItem('mahou-school:state', future);
  const s = createStore(b);
  s.load();
  assert.equal(s.futureVersion, true);
  s.update(st => { st.profile.name = 'x'; });
  assert.equal(b.getItem('mahou-school:state'), future, 'não deve sobrescrever');
});

test('AT-EXP-01 export → import reproduz o estado', () => {
  const a = createStore(memoryBackend()); a.load();
  a.update(s => { s.attempts.push({ id: 'x', kind: 'theory', score: 80, status: 'passed' }); });
  const txt = a.exportJSON();
  const b = createStore(memoryBackend()); b.load();
  const r = b.parseImport(txt);
  assert.ok(r.ok, r.errors && r.errors.join());
  b.replace(r.state);
  assert.deepEqual(b.state.attempts, a.state.attempts);
});

test('AT-EXP-02 import inválido retorna erros e não altera o estado', () => {
  const s = createStore(memoryBackend()); s.load();
  s.update(st => { st.profile.name = 'Ana'; });
  for (const bad of ['xx', '{}', JSON.stringify({ app: 'outro', data: {} }), JSON.stringify({ app: 'mahou-school', data: { attempts: 'x' } })]) {
    const r = s.parseImport(bad);
    assert.equal(r.ok, false);
    assert.ok(r.errors.length > 0);
  }
  assert.equal(s.state.profile.name, 'Ana');
});

test('activity é limitada a 200 itens', () => {
  const s = createStore(memoryBackend()); s.load();
  s.update(st => { for (let i = 0; i < 250; i++) st.activity.push({ at: i, type: 't', text: 'x' }); });
  assert.equal(s.state.activity.length, 200);
});

test('defaultState é válido', () => {
  assert.equal(defaultState().schemaVersion, RULES.SCHEMA_VERSION);
});
