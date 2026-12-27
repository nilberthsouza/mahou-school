// Persistência versionada. Sem DOM: o backend é injetado (localStorage ou memória).
import { RULES } from './rules.js';

const APP = 'mahou-school';

export function defaultState() {
  return {
    schemaVersion: RULES.SCHEMA_VERSION,
    profile: { name: '', createdAt: new Date().toISOString() },
    prefs: { theme: 'dark' },
    lessons: {}, exercises: {}, attempts: [], activity: [], diary: [], geoDiary: [],
    lastVisited: null,
  };
}

export function memoryBackend() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
    keys: () => [...m.keys()],
  };
}

// migrations[n] leva a versão n para n+1.
export const migrations = {
  0: raw => ({ ...defaultState(), ...raw, schemaVersion: 1 }),
};

export function validateState(s) {
  const e = [];
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['estado não é um objeto'];
  if (!Array.isArray(s.attempts)) e.push('attempts deve ser lista');
  if (!Array.isArray(s.activity)) e.push('activity deve ser lista');
  if (s.diary !== undefined && !Array.isArray(s.diary)) e.push('diary deve ser lista');
  if (s.geoDiary !== undefined && !Array.isArray(s.geoDiary)) e.push('geoDiary deve ser lista');
  for (const k of ['lessons', 'exercises', 'profile', 'prefs']) {
    if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) e.push(k + ' deve ser objeto');
  }
  return e;
}

export function migrate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'invalid', errors: ['dados inválidos'] };
  let v = Number.isInteger(raw.schemaVersion) ? raw.schemaVersion : 0;
  if (v > RULES.SCHEMA_VERSION) return { ok: false, error: 'future', errors: ['versão de dados mais nova que a suportada'] };
  let s = raw;
  if (s.diary === undefined && v >= RULES.SCHEMA_VERSION && typeof s === 'object') s = { ...s, diary: [] };
  if (s.geoDiary === undefined && v >= RULES.SCHEMA_VERSION && typeof s === 'object') s = { ...s, geoDiary: [] };
  while (v < RULES.SCHEMA_VERSION) { s = migrations[v](s); v = s.schemaVersion; }
  const errors = validateState(s);
  return errors.length ? { ok: false, error: 'invalid', errors } : { ok: true, state: s };
}

export function createStore(backend, { now = () => Date.now() } = {}) {
  const store = {
    state: defaultState(), recovered: false, futureVersion: false,
    load() {
      const txt = backend.getItem(RULES.STORAGE_KEY);
      if (txt == null) return store.state;
      let parsed;
      try { parsed = JSON.parse(txt); } catch { parsed = undefined; }
      const r = parsed === undefined ? { ok: false, error: 'invalid' } : migrate(parsed);
      if (r.ok) { store.state = r.state; return store.state; }
      if (r.error === 'future') { store.futureVersion = true; return store.state; }
      backend.setItem(`${APP}:corrupt:${now()}`, txt);
      store.recovered = true;
      store.state = defaultState();
      return store.state;
    },
    save() {
      if (store.futureVersion) return false;
      store.state.activity = store.state.activity.slice(-RULES.ACTIVITY_LIMIT);
      try { backend.setItem(RULES.STORAGE_KEY, JSON.stringify(store.state)); return true; } catch { return false; }
    },
    update(fn) { fn(store.state); return store.save(); },
    exportJSON() {
      return JSON.stringify({ app: APP, exportedAt: new Date(now()).toISOString(), schemaVersion: RULES.SCHEMA_VERSION, data: store.state }, null, 2);
    },
    parseImport(text) {
      let o;
      try { o = JSON.parse(text); } catch { return { ok: false, errors: ['arquivo não é JSON válido'] }; }
      if (!o || o.app !== APP || !o.data) return { ok: false, errors: ['arquivo não é um backup do Mahou School'] };
      const r = migrate(o.data);
      return r.ok ? { ok: true, state: r.state } : { ok: false, errors: r.errors };
    },
    replace(state) { store.state = state; store.futureVersion = false; return store.save(); },
    reset() { store.state = defaultState(); store.futureVersion = false; return store.save(); },
  };
  return store;
}
