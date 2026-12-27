import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/core/geomancy.js';
import * as R from '../js/core/geomancy-reading.js';
import * as T from '../js/core/geomancy-tools.js';
import { makeRng } from '../js/core/rng.js';
import { renderReading } from '../js/ui/readingview.js';

const root = new URL('../', import.meta.url);
const figs = JSON.parse(readFileSync(new URL('content/data/geomancy-figures.json', root), 'utf8')).figures;
const houses = JSON.parse(readFileSync(new URL('content/data/geomancy-houses.json', root), 'utf8')).houses;
const sheets = Object.fromEntries(figs.map(f => [f.id, f]));
const chart = G.houseChart(G.shieldFromIds(['puer', 'via', 'albus', 'carcer']));
const opts = { question: 'Devo aceitar a nova proposta de trabalho?', subjectHouse: 10, tradition: 'Skinner' };

test('catálogo: cinco métodos e seis erros comuns, cada erro com correção', () => {
  assert.deepEqual(R.READING_METHODS.map(m => m.id), ['estrutural', 'simbólica', 'astrológica', 'contextual', 'temporal']);
  assert.equal(R.COMMON_ERRORS.length, 6);
  assert.deepEqual(R.COMMON_ERRORS.map(e => e.id), ['ignorar-pergunta', 'figuras-isoladas', 'confundir-testemunhas-juiz', 'ignorar-casas', 'significado-universal', 'tratar-como-certeza']);
  for (const e of R.COMMON_ERRORS) { assert.ok(e.title.length > 8 && e.fix.length > 15, e.id); }
});

test('leitura das Mães: 4 figuras nas casas I–IV, tendências somam 4, elemento dominante coerente', () => {
  const m = R.readMothers(chart, sheets);
  assert.deepEqual(m.figures.map(x => [x.house, x.figure]), [[1, 'puer'], [2, 'via'], [3, 'albus'], [4, 'carcer']]);
  assert.equal(m.tones['favorável'] + m.tones.neutra + m.tones['desfavorável'], 4);
  const count = {}; for (const x of m.figures) count[sheets[x.figure].element] = (count[sheets[x.figure].element] || 0) + 1;
  for (const e of m.dominantElements) assert.equal(count[e], Math.max(...Object.values(count)));
  assert.ok(m.figures.every(x => x.keywords.length === 5)); assert.match(m.text, /Puer/); assert.match(m.text, /condição do consulente/i);
});

test('leitura das Testemunhas: relação entre as figuras e concordância; o Juiz é a combinação delas', () => {
  const w = R.readWitnesses(chart, sheets);
  assert.equal(w.right, chart.rw.id); assert.equal(w.left, chart.lw.id);
  assert.equal(w.relation, G.figureRelation(chart.rw, chart.lw).kind);
  assert.equal(w.agreement, T.significatorAgreement(sheets[w.right], sheets[w.left]).kind);
  assert.equal(w.judge, G.combine(chart.rw, chart.lw).id); assert.match(w.text, /Juiz/); assert.match(w.text, /Testemunha Direita/);
});

test('leitura do Juiz: par, casas onde reaparece, relação com consulente e assunto, coerência', () => {
  const j = R.readJudge(chart, sheets, 10);
  assert.equal(j.figure, chart.judge.id); assert.equal(j.even, true);
  assert.deepEqual(j.inHouses, chart.houses.filter(h => h.figure.id === chart.judge.id).map(h => h.n));
  assert.equal(j.toConsultant, G.figureRelation(chart.judge, chart.houses[0].figure).kind);
  assert.equal(j.toSubject, G.figureRelation(chart.judge, chart.houses[9].figure).kind);
  assert.equal(typeof j.coherent, 'boolean');
  assert.equal(j.coherent, j.inHouses.length > 0 || j.toConsultant !== 'nenhuma' || j.toSubject !== 'nenhuma');
  assert.match(j.text, /síntese/i); assert.match(R.readJudge(chart, sheets).text, /Juiz/);
});

test('interpretação completa: camadas, cinco métodos, alertas; mesmas entradas, mesma leitura', () => {
  const r = R.interpretConsultation(chart, sheets, houses, opts);
  assert.deepEqual(Object.keys(r.methods), ['estrutural', 'simbólica', 'astrológica', 'contextual', 'temporal']);
  for (const k of Object.keys(r.methods)) { assert.ok(r.methods[k].points.length >= 2, k); assert.ok(r.methods[k].points.every(p => p.length > 15)); }
  assert.equal(r.significators.consultant.n, 1); assert.equal(r.significators.subject.n, 10);
  assert.match(r.methods.contextual.points.join(' '), /nova proposta/); assert.match(r.methods.contextual.points.join(' '), /Carreira/);
  assert.match(r.methods.astrológica.points.join(' '), /Planeta|planeta/);
  assert.ok(r.cautions.length >= 3); assert.ok(r.cautions.some(c => /certeza|previs/i.test(c)));
  assert.deepEqual(r, R.interpretConsultation(chart, sheets, houses, opts));
  assert.equal(r.setup.tradition, 'Skinner');
  assert.throws(() => R.interpretConsultation(chart, sheets, houses, { ...opts, subjectHouse: 0 }));
  assert.throws(() => R.interpretConsultation(chart, sheets, houses, { ...opts, question: 'curta' }));
  for (let i = 0; i < 40; i++) { const c = G.houseChart(G.castShield(makeRng(i + 1))); const x = R.interpretConsultation(c, sheets, houses, { question: 'Pergunta de teste longa', subjectHouse: (i % 12) + 1, tradition: 'curso' }); assert.equal(x.judge.even, true); }
});

test('auditoria dos erros comuns: cada falha é apontada, uma leitura completa passa limpa', () => {
  const good = { question: opts.question, subjectHouse: 10, tradition: 'Skinner', layersRead: ['maes', 'testemunhas', 'juiz', 'casas'], conclusion: 'A leitura sugere atenção à proposta, mas depende de outros fatores.' };
  assert.deepEqual(R.auditReading(good), []);
  const ids = x => R.auditReading({ ...good, ...x }).map(i => i.id);
  assert.ok(ids({ question: 'oi' }).includes('ignorar-pergunta')); assert.ok(ids({ subjectHouse: 0 }).includes('ignorar-pergunta'));
  assert.ok(ids({ layersRead: ['juiz'] }).includes('figuras-isoladas'));
  assert.ok(ids({ layersRead: ['maes', 'juiz', 'casas'] }).includes('confundir-testemunhas-juiz'));
  assert.ok(ids({ layersRead: ['maes', 'testemunhas', 'juiz'] }).includes('ignorar-casas'));
  assert.ok(ids({ tradition: '' }).includes('significado-universal'));
  for (const w of ['Certamente vai acontecer.', 'Com certeza será assim.', 'É inevitável.', 'Está garantido.', 'Sem dúvida alguma.']) assert.ok(ids({ conclusion: w }).includes('tratar-como-certeza'), w);
  assert.ok(R.auditReading({ ...good, question: 'oi', tradition: '', conclusion: 'Com certeza.' }).length >= 3);
  for (const i of R.auditReading({ ...good, tradition: '' })) assert.ok(i.msg && i.fix);
});

test('visão da leitura: seções, métodos, alertas; escapa texto', () => {
  const r = R.interpretConsultation(chart, sheets, houses, opts);
  const h = renderReading(r);
  for (const t of ['Mães', 'Testemunhas', 'Juiz', 'Casas', 'Leitura estrutural', 'Leitura simbólica', 'Leitura astrológica', 'Leitura contextual', 'Leitura temporal', 'Cuidados']) assert.ok(h.includes(t), t);
  assert.equal(renderReading(null), '');
  const evil = renderReading({ ...r, setup: { ...r.setup, question: '<script>x</script>' } });
  assert.ok(!evil.includes('<script>'));
});
