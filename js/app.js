// Mahou School — UI. Regras de negócio vivem em js/core; aqui só apresentação e roteamento.
import { RULES } from './core/rules.js';
import { createStore, memoryBackend } from './core/storage.js';
import * as P from './core/progression.js';
import * as G from './core/grading.js';
import { makeRng, hashSeed } from './core/rng.js';
import { esc, toast, confirmModal, progressBar, badge, fmtDate } from './ui/dom.js';
import { renderBlocks, bindBlocks } from './ui/blocks.js';
import { renderCardSheet, filterCards, roman } from './ui/cardsheet.js';
import { renderTrigramSheet, filterTrigrams } from './ui/trigramsheet.js';
import { renderFigureSheet, figureDotsHtml } from './ui/figuresheet.js';
import { filterRunes, compareRunes, layersOf, drawRunes, DRAW_SIZES, SPREADS, ETTIR, LAYERS } from './core/runes.js';
import { toRunes, toLatin } from './core/runes-decoder.js';
import { filterItems as filterPalm, compareItems as comparePalm, countByKind as countPalm, CATEGORIES as PALM_CATS } from './core/palmistry.js';
import { filterSpirits, countByRank, totalLegions, RANKS as GOETIA_RANKS } from './core/goetia-catalog.js';
import { filterFigures, findHousesBySubject, readFigureInHouse, chartTendencies, significatorAgreement } from './core/geomancy-tools.js';
import { renderMothers } from './ui/mothersview.js';
import { METHODS, castMothersBy, validateMothers, FIGURES, shieldFromIds, checkShield, explainPosition, houseChart, significators, repeatedFigures, houseAngularity } from './core/geomancy.js';
import { renderShield } from './ui/shieldview.js';
import { renderCombine } from './ui/xorview.js';
import { renderHouseCards, renderHouseReading } from './ui/housesheet.js';
import { renderChart, renderSignificators } from './ui/chartview.js';
import { renderReading } from './ui/readingview.js';
import { renderCase, renderLenses, renderGeoDiaryList, issueText } from './ui/casesview.js';
import { buildCase, compareLenses, saveGeoDiaryEntry, deleteGeoDiaryEntry, geoDiaryList, GEO_DIARY_ISSUE_TEXT } from './core/geomancy-cases.js';
import { renderPerfections, renderViaPuncti, renderProfiles } from './ui/advancedview.js';
import { perfections, viaPuncti, witnessCase, advancedProfile } from './core/geomancy-advanced.js';
import { interpretConsultation, auditReading, COMMON_ERRORS } from './core/geomancy-reading.js';
import { figure as geoFigure } from './core/geomancy.js';
import { renderCastResult, renderCastSteps } from './ui/castview.js';
import { castHexagram } from './core/iching.js';
import { gradeLab } from './core/iching-lab.js';
import { renderLabForm, renderLabResult } from './ui/labview.js';
import { gradeGeoLab } from './core/geomancy-lab.js';
import { renderGeoLabForm, renderGeoLabResult } from './ui/geolabview.js';
import { filterHexagramList, buildHexagram, comparisonSet } from './core/iching-tools.js';
import { saveDiaryEntry, deleteDiaryEntry, diaryList, DIARY_ISSUE_TEXT } from './core/diary.js';
import { renderBuilder, renderComparison, renderDiaryForm, renderDiaryList } from './ui/toolsview.js';
import { renderHexagramSheet, filterHexagrams } from './ui/hexagramsheet.js';

// ---------- dados e estado ----------
let storageOk = true;
function pickBackend() {
  try { const k = '__mahou_test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
  catch { storageOk = false; return memoryBackend(); }
}
const store = createStore(pickBackend());
store.load();
const S = () => store.state;
function commit(fn) { if (!store.update(fn)) toast('Não foi possível salvar os dados neste navegador.', 'bad'); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function log(type, text) { commit(s => { s.activity.push({ at: Date.now(), type, text }); }); }

const cache = new Map();
// Cartas e fichas (indexadas por id) para blocos cardsheet e páginas de carta.
async function cardData() {
  const [c, m] = await Promise.all([getJSON('content/data/tarot-cards.json'), getJSON('content/data/tarot-major-arcana.json')]);
  return { cards: Object.fromEntries(c.cards.map(x => [x.id, x])), sheets: Object.fromEntries(m.sheets.map(x => [x.id, x])) };
}
function getJSON(p) {
  if (!cache.has(p)) cache.set(p, fetch(p).then(r => { if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.json(); }));
  return cache.get(p);
}
let tracks = []; const courses = {};
const metas = () => tracks.flatMap(t => t.courses.map(c => ({ ...c, track: t })));
const completedIds = () => Object.values(courses).filter(c => P.courseCompleted(c, S())).map(c => c.id);
const courseStarted = c => Object.keys(S().lessons).some(k => k.startsWith(c.id + ':')) || S().attempts.some(a => a.courseId === c.id);
const chTitle = (cid, chid) => { const c = courses[cid]; const ch = c && c.chapters.find(x => x.id === chid); return ch ? ch.title : chid; };
const cTitle = cid => (courses[cid] ? courses[cid].title : cid);

function courseCardState(meta) {
  if (meta.status !== 'ready') return 'soon';
  if (!P.isCourseUnlocked(meta, completedIds())) return 'locked';
  const c = courses[meta.id];
  if (P.courseCompleted(c, S())) return 'completed';
  return courseStarted(c) ? 'in_progress' : 'available';
}

// ---------- shell ----------
const $ = id => document.getElementById(id);
const main = $('main');
// Trigramas do I Ching (indexados por id) para blocos trigramsheet e páginas de trigrama.
async function trigramData() {
  const d = await getJSON('content/data/iching-trigrams.json');
  return { list: d.trigrams.slice().sort((x, y) => x.order - y.order), trigrams: Object.fromEntries(d.trigrams.map(x => [x.id, x])) };
}

// Figuras geomânticas (indexadas por id) para blocos figuresheet e páginas da enciclopédia.
async function houseData() {
  const d = await getJSON('content/data/geomancy-houses.json');
  return { houses: d.houses, tradition: d.tradition };
}
async function figureData() {
  const d = await getJSON('content/data/geomancy-figures.json');
  return { list: d.figures, figures: Object.fromEntries(d.figures.map(x => [x.id, x])) };
}

// Dez Asas do I Ching (indexadas por id) para blocos wingsheet.
async function wingData() {
  const d = await getJSON('content/data/iching-ten-wings.json');
  return { wings: Object.fromEntries(d.wings.map(x => [x.id, x])) };
}

// Escolas e tradições interpretativas do I Ching (indexadas por id) para blocos schoolsheet.
async function schoolData() {
  const d = await getJSON('content/data/iching-schools.json');
  return { schools: Object.fromEntries(d.schools.map(x => [x.id, x])) };
}

// Hexagramas do I Ching: catálogo (n → nome), fichas (n → ficha) e trigramas, para blocos hexagramlist e páginas.
async function hexagramData() {
  const [c, h, t] = await Promise.all([getJSON('content/data/iching-hexagrams.json'), getJSON('content/data/iching-hexagram-sheets.json'), trigramData()]);
  const sheets = Object.fromEntries(h.sheets.map(x => [x.n, x]));
  const catalog = Object.fromEntries(c.hexagrams.map(x => [x.n, { ...x, hanzi: sheets[x.n] && sheets[x.n].hanzi }]));
  return { catalog, sheets, trigrams: t.trigrams, list: Object.values(catalog).sort((x, y) => x.n - y.n) };
}

const NAV = [['#/', 'Dashboard'], ['#/library', 'Biblioteca'], ['#/history', 'Histórico acadêmico'], ['#/achievements', 'Conquistas'], ['#/lab/tarot', 'Laboratório de leitura'], ['#/cards', 'Cartas do Tarot'], ['#/gallery', 'Galeria de referência'], ['#/trigrams', 'Trigramas do I Ching'], ['#/hexagrams', 'Hexagramas do I Ching'], ['#/cast', 'Simulador de consulta'], ['#/builder', 'Construtor de hexagramas'], ['#/compare', 'Comparador de hexagramas'], ['#/diary', 'Diário de consultas'], ['#/figures', 'Figuras da Geomancia'], ['#/mothers', 'Gerador das Mães'], ['#/shield', 'Escudo geomântico'], ['#/xor', 'Laboratório de combinação'], ['#/houses', 'As doze casas'], ['#/chart', 'Mapa das casas'], ['#/reading', 'Leitura da consulta'], ['#/advanced', 'Técnicas avançadas'], ['#/cases', 'Estudos de caso'], ['#/geodiary', 'Diário geomântico'], ['#/goetia-spirits', 'Catálogo dos 72 espíritos'], ['#/runes', 'Enciclopédia rúnica'], ['#/runes-decoder', 'Decodificador de runas'], ['#/palmistry', 'Enciclopédia da mão'], ['sep'], ['#/settings', 'Configurações e backup'], ['#/about', 'Sobre a escola']];
function renderNav(path) {
  $('nav').innerHTML = NAV.map(n => {
    if (n[0] === 'sep') return '<div class="spacer"></div><div class="sep"></div>';
    const cur = n[0] === '#/' ? path === '/' : path.startsWith(n[0].slice(1)) || (n[0] === '#/library' && /^\/(course|study|exam)/.test(path));
    return `<a href="${n[0]}" ${cur ? 'aria-current="page"' : ''}>${n[1]}</a>`;
  }).join('');
}
function crumbs(list) {
  $('crumbs').innerHTML = list.map((c, i) => (i === list.length - 1 ? `<span aria-current="page">${esc(c[0])}</span>` : `<a href="${c[1]}">${esc(c[0])}</a><span class="sepc">/</span>`)).join('');
}
function setMenu(open) {
  $('sidebar').classList.toggle('open', open); $('scrim').hidden = !open; $('menuBtn').setAttribute('aria-expanded', open);
}
$('menuBtn').onclick = () => setMenu(!$('sidebar').classList.contains('open'));
$('scrim').onclick = () => setMenu(false);

const show = html => { main.onclick = main.onchange = main.oninput = null; main.innerHTML = html; main.scrollTop = 0; window.scrollTo(0, 0); };
const globalBanners = () => [
  !storageOk ? '<div class="banner bad"><strong>Armazenamento indisponível.</strong> Seu navegador bloqueou o armazenamento local: o progresso só vale enquanto esta aba estiver aberta.</div>' : '',
  store.recovered ? '<div class="banner bad"><strong>Dados anteriores ilegíveis.</strong> Uma cópia foi preservada no navegador e o progresso foi reiniciado. Se você tem um backup, importe-o em Configurações.</div>' : '',
  store.futureVersion ? '<div class="banner bad"><strong>Dados de uma versão mais nova.</strong> Para não sobrescrevê-los, nada será gravado nesta versão do aplicativo.</div>' : '',
].join('');

// ---------- helpers de currículo ----------
function nextLessonUrl(course) {
  for (let i = 0; i < course.chapters.length; i++) {
    const p = P.chapterProgress(course, S(), i);
    if (p.state === 'in_progress') {
      const ch = course.chapters[i];
      const l = ch.lessons.find(x => x.required !== false && !P.isLessonDone(S(), course.id, ch.id, x.id));
      return l ? `#/study/${course.id}/${ch.id}/${l.id}` : `#/course/${course.id}`;
    }
  }
  return `#/course/${course.id}`;
}
function currentChapterIdx(course) {
  const i = course.chapters.findIndex((_, k) => P.chapterProgress(course, S(), k).state === 'in_progress');
  return i < 0 ? course.chapters.length - 1 : i;
}

// ---------- views ----------
function viewDashboard() {
  crumbs([['Dashboard']]);
  const cs = Object.values(courses);
  const startedTracks = tracks.filter(t => t.courses.some(m => courses[m.id] && courseStarted(courses[m.id]))).length;
  const doneCourses = cs.filter(c => P.courseCompleted(c, S())).length;
  const doneChapters = cs.reduce((a, c) => a + c.chapters.filter((_, i) => P.chapterProgress(c, S(), i).state === 'completed').length, 0);
  const passed = S().attempts.filter(a => a.status === 'passed' && a.kind !== 'quiz').length;
  const lv = S().lastVisited; const lastCourse = lv && courses[lv.courseId];
  const cont = lastCourse || cs.find(c => c.chapters.some(ch => ch.status === 'ready'));
  let contHtml = '';
  if (cont) {
    const pr = P.courseProgress(cont, S()); const i = currentChapterIdx(cont); const ch = cont.chapters[i];
    const url = lv && lastCourse ? `#/study/${lv.courseId}/${lv.chapterId}/${lv.lessonId}` : nextLessonUrl(cont);
    contHtml = `<section class="block"><h2>Continuar estudando</h2><div class="card"><p class="eyebrow">${esc(cont.title)}</p><h3>Capítulo ${i + 1} — ${esc(ch.title)}</h3>
      ${progressBar(pr.pct)}<p class="meta">${pr.done} de ${pr.total} capítulos concluídos</p>
      <a class="btn" href="${url}">${courseStarted(cont) ? 'Continuar' : 'Começar'}</a> <a class="btn secondary" href="#/course/${cont.id}">Ver disciplina</a></div></section>`;
  }
  const recent = S().activity.slice(-8).reverse();
  const upcoming = cs.flatMap(c => c.chapters.map((ch, i) => ({ c, ch, i, p: P.chapterProgress(c, S(), i) })))
    .filter(x => x.p.state === 'in_progress' && x.p.lessonsComplete);
  show(`${globalBanners()}
  <p class="eyebrow">Mahou School · Institute of Occult Studies</p>
  <h1>Bem-vindo${S().profile.name ? ', ' + esc(S().profile.name) : ' ao Mahou School'}</h1>
  <p class="lead">Uma biblioteca hermética transformada em instituição de ensino. Estude cada disciplina em ordem, resolva os exercícios e seja aprovado nas avaliações para avançar.</p>
  <section class="block"><div class="grid">
    ${[[startedTracks, 'Trilhas iniciadas'], [doneCourses, 'Disciplinas concluídas'], [doneChapters, 'Capítulos concluídos'], [passed, 'Avaliações aprovadas']].map(s => `<div class="card"><div class="stat">${s[0]}</div><div class="stat-label">${s[1]}</div></div>`).join('')}
  </div></section>
  ${contHtml}
  <section class="block"><h2>Próximas avaliações</h2>${upcoming.length ? upcoming.map(x => `<div class="card" style="margin-bottom:.6rem"><strong>${esc(x.c.title)} · ${esc(x.ch.title)}</strong>
    <p class="meta">Teórica: ${x.p.theory.passed ? 'aprovada' : 'pendente'} · Prática: ${x.p.practical.passed ? 'aprovada' : x.p.practical.pending ? 'avaliação pendente' : 'pendente'}</p><a class="btn secondary" href="#/course/${x.c.id}">Ir às avaliações</a></div>`).join('') : '<div class="empty">Nenhuma avaliação liberada. Conclua as aulas obrigatórias de um capítulo para liberá-las.</div>'}</section>
  <section class="block"><h2>Atividades recentes</h2>${recent.length ? `<div class="card"><ul style="margin:0;padding-left:1.1rem">${recent.map(a => `<li>${esc(a.text)} <span class="meta" style="display:inline">${fmtDate(a.at)}</span></li>`).join('')}</ul></div>` : '<div class="empty">Nada registrado ainda.</div>'}</section>
  <section class="block"><h2>Conquistas</h2><div class="row">${P.achievements(S(), cs).map(a => `<span class="badge ${a.done ? 'ok' : ''}">${a.done ? '● ' : '○ '}${esc(a.title)}</span>`).join('')}</div></section>`);
}

let libFilter = 'all';
function viewLibrary() {
  crumbs([['Biblioteca']]);
  const stateOf = m => courseCardState(m);
  const trackState = t => { const st = t.courses.map(stateOf); return st.every(s => s === 'completed') ? 'completed' : st.some(s => s === 'in_progress' || s === 'completed') ? 'started' : st.some(s => s === 'available') ? 'open' : 'locked'; };
  const keep = t => libFilter === 'all' || (libFilter === 'started' && trackState(t) === 'started') || (libFilter === 'completed' && trackState(t) === 'completed') || (libFilter === 'locked' && ['locked'].includes(trackState(t)));
  const list = tracks.filter(keep);
  show(`${globalBanners()}<h1>Biblioteca</h1><p class="lead">O currículo completo, organizado em trilhas. Disciplinas marcadas como “Em breve” ainda não têm conteúdo publicado e não são abertas.</p>
  <div class="filters" role="group" aria-label="Filtrar trilhas">${[['all', 'Todas as trilhas'], ['started', 'Iniciadas'], ['completed', 'Concluídas'], ['locked', 'Bloqueadas']].map(f => `<button aria-pressed="${libFilter === f[0]}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>
  ${list.length ? list.map(t => `<section class="block"><p class="eyebrow">${esc(t.symbol)} ${esc(t.level)} · ${t.courses.length} disciplinas</p><h2>${esc(t.title)}</h2><p class="lead">${esc(t.description)}</p>
   <div class="grid two">${t.courses.map(m => {
    const st = stateOf(m); const c = courses[m.id]; const pr = c ? P.courseProgress(c, S()) : null;
    const inner = `<h3>${esc(m.title)}</h3><p>${esc(m.description)}</p><div class="meta"><span>${esc(m.level)}</span>${c ? `<span>${c.chapters.length} capítulos</span>` : ''}${m.prerequisites.length ? `<span>Pré-requisitos: ${m.prerequisites.map(esc).join(', ')}</span>` : ''}</div>${pr ? progressBar(pr.pct) : ''}${badge(st)}`;
    return st === 'soon' || st === 'locked' ? `<div class="card dim">${inner}</div>` : `<a class="card link" href="#/course/${m.id}">${inner}</a>`;
  }).join('')}</div></section>`).join('') : '<div class="empty">Nenhuma trilha neste filtro.</div>'}`);
  main.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { libFilter = b.dataset.f; viewLibrary(); } };
}

function chapterRow(course, i) {
  const ch = course.chapters[i]; const p = P.chapterProgress(course, S(), i);
  const key = p.state === 'in_progress' && p.practical.pending ? 'pending' : p.state;
  const lessons = ch.lessons.length ? `<ul>${ch.lessons.map(l => {
    const done = P.isLessonDone(S(), course.id, ch.id, l.id);
    return p.state === 'locked' ? `<li>○ ${esc(l.title)}</li>` : `<li>${done ? '● ' : '○ '}<a href="#/study/${course.id}/${ch.id}/${l.id}">${esc(l.title)}</a></li>`;
  }).join('')}</ul>` : '';
  let exams = '';
  if (ch.status === 'ready' && p.state !== 'locked') {
    const can = P.canTakeExam(course, S(), i);
    const sc = r => (r.best == null ? '—' : r.best + '%') + (r.passed ? ' ✓' : r.pending ? ' (pendente)' : '');
    exams = `<p class="meta"><span>Teórica: ${sc(p.theory)}</span><span>Prática: ${sc(p.practical)}</span><span>Aulas: ${p.lessonsDone}/${p.lessonsTotal}</span></p>
      <div class="row"><a class="btn" ${can.ok ? '' : 'aria-disabled="true" tabindex="-1"'} href="#/exam/${course.id}/${ch.id}/theory">Prova teórica</a>
      <a class="btn" ${can.ok ? '' : 'aria-disabled="true" tabindex="-1"'} href="#/exam/${course.id}/${ch.id}/practical">Prova prática</a>
      <a class="btn secondary" href="#/exam/${course.id}/${ch.id}/quiz">Quiz de revisão</a></div>${can.ok ? '' : `<p class="meta">Provas: ${esc(can.reason)}.</p>`}`;
  }
  return `<article class="chapter ${p.state}"><div class="num">${i + 1}</div><div><h3>${esc(ch.title)}</h3><p>${esc(ch.summary)}</p>${p.state === 'locked' && p.reason ? `<p class="meta">Bloqueado: ${esc(p.reason)}.</p>` : ''}${lessons}${exams}</div><div class="side">${badge(key)}</div></article>`;
}

async function viewCourse(id) {
  const course = courses[id]; const meta = metas().find(m => m.id === id);
  if (!course || !meta) return notFound();
  crumbs([['Biblioteca', '#/library'], [course.title]]);
  if (!P.isCourseUnlocked(meta, completedIds())) return show(`<h1>${esc(course.title)}</h1><div class="empty">Disciplina bloqueada: conclua os pré-requisitos antes.</div>`);
  const pr = P.courseProgress(course, S()); const done = P.courseCompleted(course, S());
  show(`${globalBanners()}<p class="eyebrow">${esc(meta.track.title)}</p><h1>${esc(course.title)}</h1><p class="lead">${esc(course.description)}</p>
   <div class="meta"><span>Nível: ${esc(course.level)}</span><span>${course.chapters.length} capítulos</span><span>${course.chapters.filter(c => c.status === 'ready').length} disponíveis</span></div>${progressBar(pr.pct)}
   ${done ? `<div class="seal">Certificado interno de conclusão<br><small>${esc(course.title)} — sem valor acadêmico formal</small></div>` : ''}
   <section class="block"><h2>Capítulos</h2>${course.chapters.map((_, i) => chapterRow(course, i)).join('')}</section>`);
}

async function viewStudy(cid, chid, lid) {
  const course = courses[cid]; const ci = course ? course.chapters.findIndex(c => c.id === chid) : -1;
  if (ci < 0) return notFound();
  const ch = course.chapters[ci]; const prog = P.chapterProgress(course, S(), ci);
  crumbs([['Biblioteca', '#/library'], [course.title, '#/course/' + cid], [ch.title]]);
  if (prog.state === 'locked') return show(`<h1>${esc(ch.title)}</h1><div class="empty">Capítulo bloqueado${prog.reason ? ': ' + esc(prog.reason) : ''}.</div>`);
  const li = ch.lessons.findIndex(l => l.id === lid);
  if (li < 0) return notFound();
  const lesson = ch.lessons[li];
  const file = await getJSON(ch.lessonsFile);
  const blocks = file.lessons[lid].blocks;
  const data = { ...(blocks.some(b => b.type === 'cardsheet') ? await cardData() : {}), ...(blocks.some(b => b.type === 'figuresheet' || b.type === 'reading' || b.type === 'geocase') ? { figures: (await figureData()).figures } : {}), ...(blocks.some(b => b.type === 'housesheet' || b.type === 'housechart' || b.type === 'reading' || b.type === 'geocase') ? { houses: (await houseData()).houses } : {}), ...(blocks.some(b => b.type === 'geocase') ? { geoCases: (await getJSON('content/data/geomancy-cases.json')).cases, adv: await getJSON('content/data/geomancy-advanced.json') } : {}), ...(blocks.some(b => b.type === 'trigramsheet') ? { trigrams: (await trigramData()).trigrams } : {}), ...(blocks.some(b => b.type === 'wingsheet') ? await wingData() : {}), ...(blocks.some(b => b.type === 'schoolsheet' || b.type === 'casestudy') ? await schoolData() : {}), ...(blocks.some(b => b.type === 'hexagramlist' || b.type === 'linesanalysis' || b.type === 'transformation' || b.type === 'casestudy' || b.type === 'consultation' || b.type === 'relations' || b.type === 'sequence') ? await hexagramData() : {}) };
  commit(s => { s.lastVisited = { courseId: cid, chapterId: chid, lessonId: lid }; });
  const reqEx = blocks.filter(b => b.type === 'exercise' && b.required !== false).map(b => b.id);
  const solved = id => !!S().exercises[P.exerciseKey(cid, chid, lid, id)];
  const prev = ch.lessons[li - 1]; const next = ch.lessons[li + 1];
  const href = l => `#/study/${cid}/${chid}/${l.id}`;
  show(`<div class="study"><nav class="toc" aria-label="Índice do capítulo"><strong>${esc(ch.title)}</strong><ol>${ch.lessons.map((l, k) => `<a href="${href(l)}" ${l.id === lid ? 'aria-current="page"' : ''}><span>${P.isLessonDone(S(), cid, chid, l.id) ? '●' : '○'}</span><span>${k + 1}. ${esc(l.title)}</span></a>`).join('')}</ol>
    <p class="meta" style="margin-top:.8rem">Aula ${li + 1} de ${ch.lessons.length}</p>${progressBar(Math.round((prog.lessonsDone / prog.lessonsTotal) * 100))}</nav>
   <article><p class="eyebrow">Capítulo ${ci + 1} · Aula ${li + 1}</p><h1>${esc(lesson.title)}</h1><div class="prose" id="lesson">${renderBlocks(blocks, solved, data)}</div>
   <div class="lessonfoot"><div>${prev ? `<a class="btn secondary" href="${href(prev)}">← Aula anterior</a>` : ''}</div><div class="row" id="foot"></div></div></article></div>`);
  const foot = $('foot');
  const paintFoot = () => {
    const done = P.isLessonDone(S(), cid, chid, lid);
    const can = P.canCompleteLesson(S(), cid, chid, lid, reqEx);
    const nextBtn = next ? `<a class="btn ${done ? '' : 'secondary'}" href="${href(next)}">Próxima aula →</a>` : `<a class="btn ${done ? '' : 'secondary'}" href="#/course/${cid}">Ir às avaliações</a>`;
    foot.innerHTML = done ? `<span class="badge ok">● Aula concluída</span>${nextBtn}`
      : `<button class="btn" id="finish" ${can.ok ? '' : 'disabled'}>Concluir aula</button>${can.ok ? '' : `<span class="meta">Resolva os exercícios: faltam ${can.missing.length}.</span>`}${nextBtn}`;
    const f = $('finish');
    if (f) f.onclick = () => { commit(s => { s.lessons[P.lessonKey(cid, chid, lid)] = { at: Date.now() }; }); log('lesson', `Aula concluída: ${lesson.title}`); toast('Aula concluída.', 'ok'); paintFoot(); };
  };
  paintFoot();
  bindBlocks($('lesson'), blocks, exId => { commit(s => { s.exercises[P.exerciseKey(cid, chid, lid, exId)] = { at: Date.now() }; }); toast('Exercício resolvido.', 'ok'); paintFoot(); });
}

// ---------- cartas (consulta) ----------
async function viewCards() {
  const { cards, sheets } = await cardData();
  const list = Object.keys(sheets).map(id => cards[id]).sort((a, b) => a.number - b.number);
  crumbs([['Cartas do Tarot']]);
  show(`<h1>Cartas do Tarot</h1><p class="lead">Fichas dos Arcanos Maiores: ${list.length} de 22 disponíveis. Os Arcanos Menores terão ficha em capítulos futuros.</p>
   <label for="cq" class="meta">Buscar por nome ou número (ex.: Sol, 13, XIII)</label><br><input id="cq" type="search" autocomplete="off" style="margin:.4rem 0 1rem;max-width:22rem;width:100%">
   <div class="tcards" id="cgrid"></div><p class="meta" id="cnone" hidden>Nenhuma carta encontrada.</p>`);
  const paint = () => {
    const f = filterCards(list, $('cq').value);
    $('cgrid').innerHTML = f.map(c => `<a class="tcard" href="#/card/${esc(c.id)}" style="text-decoration:none;color:inherit"><span class="n">${esc(roman(c.number))}</span><span class="nm">${esc(c.name)}</span><small>${esc(c.en)}</small></a>`).join('');
    $('cnone').hidden = f.length > 0;
  };
  $('cq').oninput = paint; paint();
}
async function viewCard(id) {
  const { cards, sheets } = await cardData();
  const card = cards[id];
  if (!card || !sheets[id]) { crumbs([['Cartas do Tarot', '#/cards'], ['Carta']]); return show(`<h1>Ficha indisponível</h1><div class="empty">Esta carta ainda não tem ficha.<br><br><a class="btn" href="#/cards">Ver cartas</a></div>`); }
  crumbs([['Cartas do Tarot', '#/cards'], [card.name]]);
  const order = Object.keys(sheets).map(k => cards[k]).sort((a, b) => a.number - b.number);
  const i = order.findIndex(c => c.id === id); const prev = order[i - 1]; const next = order[i + 1];
  show(`${renderCardSheet(sheets[id], card, { cards, sheets })}
   <div class="lessonfoot"><div>${prev ? `<a class="btn secondary" href="#/card/${prev.id}">← ${esc(prev.name)}</a>` : ''}</div><div>${next ? `<a class="btn secondary" href="#/card/${next.id}">${esc(next.name)} →</a>` : ''}</div></div>`);
  bindBlocks(main.querySelector('.sheet'), [], () => {});
}

// ---------- trigramas do I Ching (consulta) ----------
async function viewTrigrams() {
  const { list } = await trigramData();
  crumbs([['Trigramas do I Ching']]);
  show(`<h1>Trigramas do I Ching</h1><p class="lead">Os oito trigramas (bagua): ${list.length} de 8 disponíveis. Cada um tem uma página com linhas, atribuições do Shuogua e interpretação.</p>
   <label for="tq" class="meta">Buscar por nome, pinyin, caractere ou número (ex.: Trovão, Kan, 乾, 3)</label><br><input id="tq" type="search" autocomplete="off" style="margin:.4rem 0 1rem;max-width:22rem;width:100%">
   <div class="tcards" id="tgrid"></div><p class="meta" id="tnone" hidden>Nenhum trigrama encontrado.</p>`);
  const paint = () => {
    const f = filterTrigrams(list, $('tq').value);
    $('tgrid').innerHTML = f.map(t => `<a class="tcard" href="#/trigram/${esc(t.id)}" style="text-decoration:none;color:inherit"><span class="n">${esc(t.symbol)}</span><span class="nm">${esc(t.pt)}</span><small>${esc(t.hanzi)} · ${esc(t.pinyin)}</small></a>`).join('');
    $('tnone').hidden = f.length > 0;
  };
  $('tq').oninput = paint; paint();
}
async function viewGallery() {
  const d = await getJSON('content/data/reference-images.json');
  const g = await getJSON('content/data/reference-images-goetia.json');
  d.images = [...d.images, ...g.images];
  crumbs([['Galeria de referência']]);
  const sec = (g, title) => `<h2>${title}</h2><div class="gallery">${d.images.filter(i => i.group === g).map(i => `<figure><a href="${esc(i.file)}" target="_blank" rel="noopener"><img src="${esc(i.file)}" alt="${esc(i.title)}: ${esc(i.caption)}" loading="lazy"></a><figcaption><strong>${esc(i.title)}</strong><br>${esc(i.caption)}<br><span class="meta">${esc(i.author)} · ${esc(i.license)} · <a href="${esc(i.source)}" target="_blank" rel="noopener">fonte no Wikimedia Commons</a></span></figcaption></figure>`).join('')}</div>`;
  show(`<h1>Galeria de referência</h1><p class="lead">Imagens históricas citadas nos cursos de Tarot, I Ching e Goécia. ${esc(d.note)}</p>${sec('tarot', 'Tarot: baralhos históricos')}${sec('iching', 'I Ching: trigramas, hexagramas e manuscritos')}${sec('goetia', 'Goécia: figuras históricas dos grimórios salomônicos')}`);
}
async function viewFigures() {
  const { list } = await figureData();
  crumbs([['Figuras da Geomancia']]);
  const opt = (arr, all) => `<option value="">${all}</option>${arr.map(v => `<option>${esc(v)}</option>`).join('')}`;
  const uniq = k => [...new Set(list.map(s => s[k]))];
  show(`<h1>Figuras da Geomancia</h1><p class="lead">As 16 figuras geomânticas, cada uma com ficha própria. As correspondências são doutrina da tradição, e não fatos comprovados.</p>
   <div class="filters"><label for="fq" class="meta">Buscar por nome, tradução ou palavra-chave (ex.: Rapaz, Perda, impulso)</label><input id="fq" type="search" autocomplete="off">
   <label for="fp" class="meta">Planeta</label><select id="fp">${opt(uniq('planet'), 'Todos')}</select>
   <label for="fe" class="meta">Elemento</label><select id="fe">${opt(['Fogo', 'Ar', 'Água', 'Terra'], 'Todos')}</select>
   <label for="fk" class="meta">Qualidade</label><select id="fk">${opt(['estável', 'móvel'], 'Todas')}</select></div>
   <div class="tcards" id="fgrid"></div><p class="meta" id="fnone" hidden>Nenhuma figura encontrada.</p>`);
  const paint = () => {
    const f = filterFigures(list, { query: $('fq').value, planet: $('fp').value, element: $('fe').value, quality: $('fk').value });
    $('fgrid').innerHTML = f.map(s => `<a class="tcard figcard" href="#/figure/${esc(s.id)}" style="text-decoration:none;color:inherit">${figureDotsHtml(geoFigure(s.id))}<span class="nm">${esc(s.la)}</span><small>${esc(s.pt)} · ${esc(s.planet)}</small></a>`).join('');
    $('fnone').hidden = f.length > 0;
  };
  for (const id of ['fq', 'fp', 'fe', 'fk']) $(id).oninput = paint;
  paint();
}
async function viewGoetiaSpirits() {
  const d = await getJSON('content/data/goetia-spirits.json');
  const list = d.spirits; const cnt = countByRank(list);
  crumbs([['Catálogo dos 72 espíritos da Goécia']]);
  show(`<h1>Catálogo dos 72 espíritos da Ars Goetia</h1><p class="lead">Lista de referência para estudo histórico e textual. Cada atribuição é um resumo neutro do que o texto diz, e não uma promessa verificável.</p>
   <div class="banner">${esc(d.source)} Fontes: ${d.verifyAgainst.map(esc).join('; ')}.</div>
   <div class="filters"><label for="gq" class="meta">Buscar por nome, variante ou atribuição (ex.: Asmodai, astronomia)</label><input id="gq" type="search" autocomplete="off">
   <label for="gr" class="meta">Patente</label><select id="gr"><option value="">Todas</option>${GOETIA_RANKS.map(r => `<option value="${r}">${r} (${cnt[r]})</option>`).join('')}</select></div>
   <p class="meta" id="gcount" aria-live="polite"></p>
   <div class="table-wrap"><table class="data"><thead><tr><th>Nº</th><th>Nome</th><th>Patente</th><th>Legiões</th><th>Atribuição segundo o texto</th></tr></thead><tbody id="gbody"></tbody></table></div>`);
  const paint = () => {
    const f = filterSpirits(list, { query: $('gq').value, rank: $('gr').value });
    $('gbody').innerHTML = f.map(s => `<tr><td>${s.n}</td><td>${esc(s.name)}${s.variants.length ? `<br><small class="meta">também: ${s.variants.map(esc).join(', ')}</small>` : ''}</td><td>${s.ranks.map(esc).join(' e ')}</td><td>${s.legions}${s.legionsSloane3825 ? `<br><small class="meta">Sloane 3825: ${s.legionsSloane3825}</small>` : ''}</td><td>${esc(s.described)}</td></tr>`).join('');
    $('gcount').textContent = `${f.length} de ${list.length} espíritos${f.length ? ` · ${totalLegions(f)} legiões na seleção` : ''}`;
  };
  $('gq').oninput = paint; $('gr').oninput = paint; paint();
}
async function viewRunes() {
  const d = await getJSON('content/data/runes-elder-futhark.json'); const list = d.runes;
  crumbs([['Enciclopédia rúnica']]);
  const opt = list.map(r => `<option value="${r.id}">${r.n}. ${esc(r.symbol)} ${esc(r.id)}</option>`).join('');
  show(`<h1>Enciclopédia rúnica: as 24 runas do Elder Futhark</h1><p class="lead">Cada ficha separa três camadas: a histórica, a mitológica e tradicional e a esotérica moderna. Os significados modernos não são significados históricos.</p>
   <div class="banner">${esc(d.source)}</div>
   <div class="filters"><label for="rq" class="meta">Buscar por nome, símbolo ou palavra-chave (ex.: ᚠ, gelo, auroque)</label><input id="rq" type="search" autocomplete="off">
   <label for="re" class="meta">Ætt</label><select id="re"><option value="0">Todos</option>${Object.entries(ETTIR).map(([k, v]) => `<option value="${k}">${k}º: ${esc(v)}</option>`).join('')}</select>
   <label for="rl" class="meta">Camada exibida</label><select id="rl"><option value="all">Todas as camadas</option><option value="historical">${LAYERS.historical}</option><option value="mythological">${LAYERS.mythological}</option><option value="modern">${LAYERS.modern}</option></select></div>
   <p class="meta" id="rcount" aria-live="polite"></p><div id="rlist"></div>
   <h2>Comparar duas runas</h2><div class="filters"><label for="ca" class="meta">Primeira</label><select id="ca">${opt}</select><label for="cb" class="meta">Segunda</label><select id="cb">${opt}</select></div><div id="rcmp" aria-live="polite"></div>
   <h2>Sorteio de estudo</h2><p class="meta">Sorteio aleatório para praticar leitura. As posições são convenções modernas e variam entre autores; nada aqui prevê o futuro, e não há runas invertidas.</p>
   <div class="filters"><label for="dn" class="meta">Quantidade</label><select id="dn">${DRAW_SIZES.map(n => `<option>${n}</option>`).join('')}</select><button id="dg" class="btn" type="button">Sortear</button></div><div id="dout" aria-live="polite"></div>
   <p class="meta">Referências: ${d.refs.map(esc).join('; ')}.</p>`);
  const paint = () => {
    const f = filterRunes(list, { query: $('rq').value, ett: $('re').value }); const ly = $('rl').value;
    $('rcount').textContent = `${f.length} de ${list.length} runas`;
    $('rlist').innerHTML = f.map(r => `<section class="card"><h3><span aria-hidden="true">${esc(r.symbol)}</span> ${r.n}. ${esc(r.id)} <small class="meta">(${esc(r.protoGermanic)}; ${esc(r.translit)}; ${esc(r.ipa)})</small></h3>
      <p class="meta">${r.ett}º Ætt (${esc(ETTIR[r.ett])}) · Significado do nome: ${esc(r.nameMeaning)} · Inglês antigo: ${esc(r.oldEnglish)} · Nórdico antigo: ${esc(r.oldNorse)}</p>
      ${layersOf(r).filter(([k]) => ly === 'all' || ly === k).map(([k, v]) => `<p><strong>${LAYERS[k]}:</strong> ${esc(v)}</p>`).join('')}
      ${ly === 'all' || ly === 'modern' ? `<p><strong>Em consulta:</strong> ${esc(r.consultation)} <em>${esc(r.example)}</em></p>` : ''}</section>`).join('');
  };
  const cmp = () => { const a = list.find(r => r.id === $('ca').value), b = list.find(r => r.id === $('cb').value);
    $('rcmp').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th></th><th>${esc(a.symbol)} ${esc(a.id)}</th><th>${esc(b.symbol)} ${esc(b.id)}</th></tr></thead><tbody>${compareRunes(a, b).map(x => `<tr><th>${esc(x.label)}</th><td>${esc(x.a)}</td><td>${esc(x.b)}</td></tr>`).join('')}</tbody></table></div>`; };
  $('rq').oninput = paint; $('re').oninput = paint; $('rl').oninput = paint; $('ca').oninput = cmp; $('cb').oninput = cmp; $('cb').value = list[1].id;
  $('dg').onclick = () => { const r = drawRunes(list, Number($('dn').value), makeRng(Date.now()));
    $('dout').innerHTML = `<ol>${r.map(x => `<li><em>${esc(SPREADS[r.length][r.indexOf(x)])}</em>: <span aria-hidden="true">${esc(x.symbol)}</span> <strong>${esc(x.id)}</strong>: ${esc(x.nameMeaning)}. ${esc(x.consultation)}</li>`).join('')}</ol>`; };
  paint(); cmp();
}
async function viewRunesDecoder() {
  crumbs([['Decodificador de runas']]);
  show(`<h1>Decodificador de runas</h1><p class="lead">Exercício de transliteração entre letras latinas e o Elder Futhark. É didático: não reproduz a ortografia de inscrições históricas, que dependia da língua e da época.</p>
   <div class="filters"><label for="dl" class="meta">Texto em letras latinas (th vira ᚦ, ng vira ᛜ)</label><input id="dl" type="text" autocomplete="off" value="rúna">
   <label for="dr" class="meta">Texto em runas</label><input id="dr" type="text" autocomplete="off" lang="gem"></div>
   <p class="meta" id="dw" aria-live="polite"></p>`);
  const fromLatin = () => { const r = toRunes($('dl').value); $('dr').value = r.runes; $('dw').textContent = r.unknown.length ? `Sem equivalente: ${r.unknown.join(' ')}` : ''; };
  const fromRunes = () => { const r = toLatin($('dr').value); $('dl').value = r.latin; $('dw').textContent = r.unknown.length ? `Sem equivalente: ${r.unknown.join(' ')}` : ''; };
  $('dl').oninput = fromLatin; $('dr').oninput = fromRunes; fromLatin();
}
async function viewPalmistry() {
  const d = await getJSON('content/data/palmistry-reference.json'); const list = d.items; const cnt = countPalm(list);
  crumbs([['Enciclopédia da mão']]);
  const opt = list.map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('');
  show(`<h1>Enciclopédia da mão: formatos, dedos, montes e linhas</h1><p class="lead">Cada verbete separa a observação (o que se vê na mão) da atribuição simbólica de uma tradição. As atribuições não são achados anatômicos nem evidência sobre personalidade, saúde ou destino.</p>
   <div class="banner">${esc(d.source)}</div>
   <div class="filters"><label for="pq" class="meta">Buscar (ex.: Saturno, intuição, polegar)</label><input id="pq" type="search" autocomplete="off">
   <label for="pk" class="meta">Categoria</label><select id="pk"><option value="">Todas</option>${Object.entries(PALM_CATS).map(([k, v]) => `<option value="${k}">${esc(v)} (${cnt[k]})</option>`).join('')}</select></div>
   <p class="meta" id="pcount" aria-live="polite"></p><div id="plist"></div>
   <h2>Comparar dois verbetes</h2><div class="filters"><label for="pa" class="meta">Primeiro</label><select id="pa">${opt}</select><label for="pb" class="meta">Segundo</label><select id="pb">${opt}</select></div><div id="pcmp" aria-live="polite"></div>
   <p class="meta">Não infira mudanças biográficas ou psicológicas como fatos a partir de diferenças entre mãos.</p>`);
  const paint = () => { const f = filterPalm(list, { query: $('pq').value, kind: $('pk').value }); $('pcount').textContent = `${f.length} de ${list.length} verbetes`;
    $('plist').innerHTML = f.map(i => `<section class="card"><h3>${esc(i.name)} <small class="meta">${esc(PALM_CATS[i.kind])}${i.planet !== '—' ? ` · ${esc(i.planet)}` : ''}</small></h3>
      <p><strong>Observação:</strong> ${esc(i.where)}.</p><p><strong>Atribuição tradicional:</strong> ${esc(i.symbol)}.</p><p class="meta"><strong>Entre escolas:</strong> ${esc(i.schools)}.</p></section>`).join(''); };
  const cmp = () => { const a = list.find(i => i.id === $('pa').value), b = list.find(i => i.id === $('pb').value);
    $('pcmp').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th></th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr></thead><tbody>${comparePalm(a, b).map(x => `<tr><th>${esc(x.label)}</th><td>${esc(x.a)}</td><td>${esc(x.b)}</td></tr>`).join('')}</tbody></table></div>`; };
  $('pq').oninput = paint; $('pk').oninput = paint; $('pa').oninput = cmp; $('pb').oninput = cmp; $('pb').value = list[1].id; paint(); cmp();
}
async function viewMothers() {
  crumbs([['Gerador das quatro Mães']]);
  show(`<h1>Gerador das quatro Mães</h1><p class="lead">Gere as quatro primeiras figuras do escudo por um dos três métodos do Capítulo 5. É um exercício de estudo: a geração é aleatória e não prevê nada.</p>
   <div class="filters"><label for="mm" class="meta">Método</label><select id="mm">${METHODS.map(m => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('')}</select>
   <label for="ms" class="meta">Semente (opcional; a mesma semente repete o resultado)</label><input id="ms" type="text" autocomplete="off">
   <button id="mg" class="btn" type="button">Gerar as Mães</button></div>
   <div id="mout" aria-live="polite"></div>`);
  $('mg').onclick = () => {
    const seed = $('ms').value.trim();
    const r = castMothersBy(makeRng(seed ? hashSeed(seed) : Date.now()), $('mm').value);
    const errs = validateMothers(r.mothers);
    $('mout').innerHTML = renderMothers(r) + `<p class="meta">${errs.length ? esc(errs.join(' ')) : 'Verificação: as quatro Mães são figuras válidas.'}</p>`;
  };
}
async function viewCases() {
  const { houses } = await houseData(); const { figures } = await figureData();
  const adv = await getJSON('content/data/geomancy-advanced.json'); const cd = await getJSON('content/data/geomancy-cases.json');
  crumbs([['Estudos de caso']]);
  show(`<h1>Estudos de caso</h1><p class="lead">${esc(cd.warning)}</p>
   <div class="filters"><label for="kc" class="meta">Tema</label><select id="kc">${cd.cases.map(c => `<option value="${esc(c.id)}">${esc(c.theme)}</option>`).join('')}</select><label><input type="checkbox" id="kl"> Comparar três leituras (tradicional, astrológica e simbólica)</label></div>
   <div id="kout" aria-live="polite"></div>`);
  const paint = () => {
    const c = cd.cases.find(x => x.id === $('kc').value);
    $('kout').innerHTML = renderCase(buildCase(c, figures, houses, adv), houses) + ($('kl').checked ? renderLenses(compareLenses(houseChart(shieldFromIds(c.mothers)), figures, houses, adv, { subjectHouse: c.subjectHouse })) : '');
  };
  $('kc').onchange = paint; $('kl').onchange = paint; paint();
}
async function viewGeoDiary() {
  const { houses } = await houseData(); crumbs([['Diário geomântico']]);
  let editing = null;
  const sel = i => `<label for="gm${i}" class="meta">${i}ª Mãe</label><select id="gm${i}">${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)}</option>`).join('')}</select>`;
  const paint = () => {
    const e = editing || { date: new Date().toISOString().slice(0, 10), method: 'pontos', mothers: ['puer', 'via', 'albus', 'carcer'], subjectHouse: 10 };
    show(`<h1>Diário geomântico</h1><p class="lead">Registre consultas de estudo. Os registros ficam apenas neste navegador (entram no backup em Configurações). Escreva a interpretação inicial antes do acontecimento e registre depois uma reflexão crítica: coincidência não prova previsão.</p>
     <form id="gf" class="filters" data-id="${esc(e.id || '')}"><label for="g-date" class="meta">Data</label><input id="g-date" type="date" value="${esc(e.date)}">
     <label for="g-q" class="meta">Pergunta</label><input id="g-q" type="text" maxlength="200" value="${esc(e.question || '')}">
     <label for="g-m" class="meta">Método de geração</label><select id="g-m">${METHODS.map(m => `<option value="${esc(m.id)}"${m.id === e.method ? ' selected' : ''}>${esc(m.label)}</option>`).join('')}</select>
     ${[1, 2, 3, 4].map(sel).join('')}
     <label for="g-h" class="meta">Casa do assunto</label><select id="g-h">${houses.map(h => `<option value="${h.n}"${h.n === e.subjectHouse ? ' selected' : ''}>Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('')}</select>
     <label for="g-i" class="meta">Interpretação inicial</label><textarea id="g-i" rows="3">${esc(e.initial || '')}</textarea>
     <label for="g-l" class="meta">Observações posteriores</label><textarea id="g-l" rows="2">${esc(e.later || '')}</textarea>
     <label for="g-r" class="meta">Reflexão crítica</label><textarea id="g-r" rows="2">${esc(e.reflection || '')}</textarea>
     <button class="btn" type="submit">Salvar consulta</button> ${editing ? '<button class="btn secondary" type="button" id="g-cancel">Cancelar</button>' : ''}</form>
     <p class="feedback" id="g-msg" role="alert"></p><h2>Histórico</h2>${renderGeoDiaryList(geoDiaryList(S()))}`);
    e.mothers.forEach((m, i) => { $('gm' + (i + 1)).value = m; });
    $('gf').onsubmit = ev => {
      ev.preventDefault();
      const entry = { id: $('gf').dataset.id || undefined, date: $('g-date').value, question: $('g-q').value, method: $('g-m').value, mothers: [1, 2, 3, 4].map(i => $('gm' + i).value), subjectHouse: +$('g-h').value, tradition: 'Curso Mahou School', initial: $('g-i').value, later: $('g-l').value, reflection: $('g-r').value };
      let r; commit(st => { r = saveGeoDiaryEntry(st, entry); });
      if (!r.ok) { $('g-msg').textContent = 'Não foi possível salvar: ' + r.errors.map(issueText).join('; ') + '.'; return; }
      editing = null; toast(r.warnings.length ? 'Consulta salva, com avisos.' : 'Consulta salva.'); paint();
      if (r.warnings.length) $('g-msg').textContent = 'Avisos: ' + r.warnings.map(issueText).join('; ') + '.';
    };
    if ($('g-cancel')) $('g-cancel').onclick = () => { editing = null; paint(); };
    main.onclick = async ev => {
      const ed = ev.target.closest('[data-gedit]'), del = ev.target.closest('[data-gdel]');
      if (ed) { editing = S().geoDiary.find(x => x.id === ed.dataset.gedit); paint(); $('gf').scrollIntoView(); }
      if (del) { const ok = await confirmModal({ title: 'Excluir consulta?', body: '<p>O registro será apagado deste navegador e não poderá ser recuperado, a menos que exista um backup.</p>', confirmLabel: 'Excluir' }); if (ok) { commit(st => { deleteGeoDiaryEntry(st, del.dataset.gdel); }); paint(); } }
    };
  };
  paint();
}
async function viewAdvanced() {
  const { houses } = await houseData(); const { list, figures } = await figureData();
  const adv = await getJSON('content/data/geomancy-advanced.json');
  crumbs([['Técnicas avançadas']]);
  const sel = i => `<label for="am${i}" class="meta">${i}ª Mãe</label><select id="am${i}">${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)} (${esc(f.pt)})</option>`).join('')}</select>`;
  const hopt = houses.map(h => `<option value="${h.n}"${h.n === 10 ? ' selected' : ''}>Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('');
  const rows = list.map(f => { const p = advancedProfile(f, adv); return { la: f.la, planet: f.planet, sign: f.sign, dignity: p.dignity.kind, day: p.day, element: f.element, direction: p.direction }; });
  show(`<h1>Técnicas avançadas</h1><p class="lead">Perfeições, Via Puncti, Testemunhas e Juiz, dignidades, dias e direções. ${esc(adv.warning)}</p>
   <div class="filters">${[1, 2, 3, 4].map(sel).join('')}<label for="ah" class="meta">Casa do assunto (o consulente está na Casa I)</label><select id="ah">${hopt}</select><button id="ac" class="btn" type="button">Analisar</button></div>
   <p class="feedback" id="aerr" role="alert"></p><div id="aout" aria-live="polite"></div>
   <h2>Dignidades, dias e direções das 16 figuras</h2>${renderProfiles(rows)}<p class="meta">${esc(adv.directionsNote)} ${esc(adv.seasonsNote)}</p>`);
  ['puer', 'via', 'albus', 'carcer'].forEach((m, i) => { $('am' + (i + 1)).value = m; });
  $('ac').onclick = () => {
    try {
      const chart = houseChart(shieldFromIds([1, 2, 3, 4].map(i => $('am' + i).value))); const s = +$('ah').value;
      const w = witnessCase(chart.rw, chart.lw);
      $('aout').innerHTML = `<h2>Perfeições entre a Casa I e a Casa ${esc(houses[s - 1].roman)}</h2>${s === 1 ? '<p class="meta">Escolha uma casa de assunto diferente da Casa I.</p>' : renderPerfections(perfections(chart, 1, s))}
        <h2>Via Puncti (modelo didático)</h2>${renderViaPuncti(viaPuncti(chart, 1, s), figures)}
        <h2>Testemunhas e Juiz</h2><p>Testemunha Direita: ${esc(chart.rw.la)}. Testemunha Esquerda: ${esc(chart.lw.la)}. Caso: testemunhas ${esc(w.kind)}. Juiz: ${esc(figures[w.judge].la)}.</p>`;
      $('aerr').textContent = '';
    } catch (e) { $('aout').innerHTML = ''; $('aerr').textContent = e.message; }
  };
}
async function viewGeoReading() {
  const { houses } = await houseData(); const { figures } = await figureData();
  crumbs([['Leitura da consulta']]);
  const sel = i => `<label for="rm${i}" class="meta">${i}ª Mãe</label><select id="rm${i}">${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)} (${esc(f.pt)})</option>`).join('')}</select>`;
  show(`<h1>Leitura da consulta</h1><p class="lead">Escreva a pergunta e escolha a casa do assunto antes de ver as figuras. A leitura percorre Mães, Testemunhas, Juiz, casas e os cinco métodos. É uma síntese de estudo, e não uma previsão.</p>
   <div class="filters"><label for="rq" class="meta">Pergunta (mínimo 8 caracteres)</label><input id="rq" type="text" autocomplete="off" maxlength="200">
   <label for="rh" class="meta">Casa do assunto</label><select id="rh">${houses.map(h => `<option value="${h.n}">Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('')}</select>
   <label for="rt" class="meta">Tradição adotada</label><input id="rt" type="text" autocomplete="off" value="Curso Mahou School"></div>
   <div class="filters">${[1, 2, 3, 4].map(sel).join('')}<button id="rc" class="btn" type="button">Ler com estas Mães</button>
   <label for="rgm" class="meta">Ou gere as Mães (semente opcional)</label><select id="rgm">${METHODS.map(m => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('')}</select><input id="rg" type="text" autocomplete="off" placeholder="semente"><button id="rr" class="btn secondary" type="button">Gerar e ler</button></div>
   <p class="feedback" id="rerr" role="alert"></p><div id="rout" aria-live="polite"></div>
   <h2>Confira a sua leitura</h2><p class="meta">Marque o que a sua leitura percorreu e cole a conclusão. A conferência aponta os seis erros comuns.</p>
   <div class="filters">${[['maes', 'Mães'], ['testemunhas', 'Testemunhas'], ['juiz', 'Juiz'], ['casas', 'Casas']].map(([v, l]) => `<label><input type="checkbox" class="rl" value="${v}"> ${l}</label>`).join(' ')}
   <label for="rcl" class="meta">Conclusão</label><textarea id="rcl" rows="3"></textarea><button id="ra" class="btn secondary" type="button">Conferir</button></div><div id="raud" aria-live="polite"></div>`);
  const run = ids => {
    try {
      const chart = houseChart(shieldFromIds(ids));
      $('rout').innerHTML = renderReading(interpretConsultation(chart, figures, houses, { question: $('rq').value, subjectHouse: +$('rh').value, tradition: $('rt').value.trim() })); $('rerr').textContent = '';
    } catch (e) { $('rout').innerHTML = ''; $('rerr').textContent = e.message; }
  };
  $('rc').onclick = () => run([1, 2, 3, 4].map(i => $('rm' + i).value));
  $('rr').onclick = () => { const seed = $('rg').value.trim(); const r = castMothersBy(makeRng(seed ? hashSeed(seed) : Date.now()), $('rgm').value); r.mothers.forEach((m, i) => { $('rm' + (i + 1)).value = m.id; }); run(r.mothers.map(m => m.id)); };
  $('ra').onclick = () => {
    const issues = auditReading({ question: $('rq').value, subjectHouse: +$('rh').value, tradition: $('rt').value, layersRead: [...document.querySelectorAll('.rl:checked')].map(c => c.value), conclusion: $('rcl').value });
    $('raud').innerHTML = issues.length ? `<ul>${issues.map(i => `<li><b>${esc(i.msg)}.</b> ${esc(i.fix)}</li>`).join('')}</ul>` : `<p class="feedback ok">Nenhum dos ${COMMON_ERRORS.length} erros comuns foi encontrado.</p>`;
  };
}
async function viewChart() {
  const { houses } = await houseData(); const { figures } = await figureData();
  crumbs([['Mapa das casas']]);
  const sel = i => `<label for="cm${i}" class="meta">${i}ª Mãe</label><select id="cm${i}">${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)} (${esc(f.pt)})</option>`).join('')}</select>`;
  const hopt = d => houses.map(h => `<option value="${h.n}"${h.n === d ? ' selected' : ''}>Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('');
  show(`<h1>Mapa das casas</h1><p class="lead">As Mães ocupam as casas I a IV, as Filhas as casas V a VIII e as Sobrinhas as casas IX a XII. Escolha ou gere as Mães, clique em uma casa para ler a figura nela e compare a casa do consulente com a do assunto.</p>
   <div class="filters">${[1, 2, 3, 4].map(sel).join('')}<button id="cc" class="btn" type="button">Montar o mapa</button>
   <label for="cgm" class="meta">Ou gere as Mães (semente opcional)</label><select id="cgm">${METHODS.map(m => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('')}</select><input id="cg" type="text" autocomplete="off" placeholder="semente"><button id="cr" class="btn secondary" type="button">Gerar e montar</button></div>
   <div id="cout" aria-live="polite"></div>`);
  let chart = null, selected = 0, cH = 1, sH = 10;
  const paint = () => {
    const rep = repeatedFigures(chart), tend = chartTendencies(chart, figures);
    let html = renderChart(chart, houses, { selected });
    if (selected) html += renderHouseReading(readFigureInHouse(figures[chart.houses[selected - 1].figure.id], houses[selected - 1])) + `<p class="meta">Casa ${esc(houses[selected - 1].roman)} é ${houseAngularity(selected)}.</p>`;
    html += `<h2>Significadores</h2><div class="filters"><label for="csc" class="meta">Casa do consulente</label><select id="csc">${hopt(cH)}</select><label for="css" class="meta">Casa do assunto</label><select id="css">${hopt(sH)}</select></div>`;
    const s = significators(chart, cH, sH);
    html += renderSignificators(s, significatorAgreement(figures[s.consultant.figure.id], figures[s.subject.figure.id]), houses);
    html += `<p class="meta">Tendências nas 12 casas: ${tend['favorável']} favoráveis, ${tend.neutra} neutras, ${tend['desfavorável']} desfavoráveis. ${rep.length ? 'Figuras repetidas: ' + rep.map(r => `${esc(figures[r.figure].la)} nas casas ${r.houses.map(n => houses[n - 1].roman).join(', ')}`).join('; ') + '.' : 'Nenhuma figura se repete.'}</p>`;
    $('cout').innerHTML = html;
    $('csc').onchange = e => { cH = +e.target.value; paint(); }; $('css').onchange = e => { sH = +e.target.value; paint(); };
  };
  const build = ids => { chart = houseChart(shieldFromIds(ids)); selected = 0; paint(); };
  $('cc').onclick = () => build([1, 2, 3, 4].map(i => $('cm' + i).value));
  $('cr').onclick = () => { const seed = $('cg').value.trim(); const r = castMothersBy(makeRng(seed ? hashSeed(seed) : Date.now()), $('cgm').value); r.mothers.forEach((m, i) => { $('cm' + (i + 1)).value = m.id; }); build(r.mothers.map(m => m.id)); };
  $('cout').onclick = e => { const b = e.target.closest('[data-house]'); if (b && chart) { selected = +b.dataset.house; paint(); } };
}
async function viewHouses() {
  const { houses, tradition } = await houseData(); const { list } = await figureData();
  crumbs([['As doze casas']]);
  show(`<h1>As doze casas geomânticas</h1><p class="lead">${esc(tradition)}</p>
   <div class="filters"><label for="hq" class="meta">Buscar a casa de um assunto (ex.: dinheiro, filhos, contrato)</label><input id="hq" type="search" autocomplete="off"></div>
   <div id="hout"></div><p class="meta" id="hnone" hidden>Nenhuma casa trata desse assunto.</p>
   <h2>Uma figura em uma casa</h2><div class="filters"><label for="hf" class="meta">Figura</label><select id="hf">${list.map(f => `<option value="${esc(f.id)}">${esc(f.la)} (${esc(f.pt)})</option>`).join('')}</select>
   <label for="hh" class="meta">Casa</label><select id="hh">${houses.map(h => `<option value="${h.n}">Casa ${esc(h.roman)} — ${esc(h.name)}</option>`).join('')}</select></div><div id="hread" aria-live="polite"></div>`);
  const paint = () => { const q = $('hq').value.trim(); const sel = q ? findHousesBySubject(houses, q) : houses; $('hout').innerHTML = renderHouseCards(sel); $('hnone').hidden = !q || sel.length > 0; };
  const read = () => { $('hread').innerHTML = renderHouseReading(readFigureInHouse(list.find(f => f.id === $('hf').value), houses.find(h => h.n === +$('hh').value))); };
  $('hq').oninput = paint; $('hf').onchange = read; $('hh').onchange = read; paint(); read();
}
async function viewXor() {
  crumbs([['Laboratório de combinação']]);
  const sel = (id, v) => `<select id="${id}">${FIGURES.map(f => `<option value="${esc(f.id)}"${f.id === v ? ' selected' : ''}>${esc(f.la)} (${esc(f.bits)})</option>`).join('')}</select>`;
  show(`<h1>Laboratório de combinação</h1><p class="lead">Combine duas figuras linha por linha. Ímpar com ímpar dá par; par com par dá par; ímpar com par dá ímpar (é o XOR). Experimente Populus, Via ou a mesma figura duas vezes.</p>
   <div class="filters"><label for="xa" class="meta">1ª figura</label>${sel('xa', 'puer')}<label for="xb" class="meta">2ª figura</label>${sel('xb', 'via')}</div><div id="xout" aria-live="polite"></div>`);
  const paint = () => { $('xout').innerHTML = renderCombine(geoFigure($('xa').value), geoFigure($('xb').value)); };
  $('xa').onchange = paint; $('xb').onchange = paint; paint();
}
async function viewShield() {
  crumbs([['Escudo geomântico']]);
  const sel = i => `<label for="sm${i}" class="meta">${i}ª Mãe</label><select id="sm${i}">${FIGURES.map(f => `<option value="${esc(f.id)}">${esc(f.la)} (${esc(f.pt)})</option>`).join('')}</select>`;
  show(`<h1>Escudo geomântico</h1><p class="lead">Escolha as quatro Mães, ou gere-as, e veja as outras 12 posições. Clique em uma figura para ver de onde ela vem. O escudo é lido da direita para a esquerda.</p>
   <div class="filters">${[1, 2, 3, 4].map(sel).join('')}<button id="sc" class="btn" type="button">Calcular o escudo</button>
   <label for="sg" class="meta">Ou gere as Mães (semente opcional)</label><select id="sgm">${METHODS.map(m => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('')}</select><input id="sg" type="text" autocomplete="off" placeholder="semente"><button id="sr" class="btn secondary" type="button">Gerar e calcular</button></div>
   <div id="sout" aria-live="polite"></div><div id="sexp" class="note interpretation" aria-live="polite" hidden></div>`);
  let shield = null, selected = '';
  const paint = () => {
    $('sout').innerHTML = renderShield(shield, { selected }) + `<p class="meta">${checkShield(shield).length ? esc(checkShield(shield).join(' ')) : 'Verificação: as 16 posições conferem com as regras de derivação.'}</p>`;
    const ex = $('sexp'); ex.hidden = !selected; if (selected) ex.innerHTML = `<span class="tag">Origem</span>${esc(explainPosition(shield, selected).text)}`;
  };
  const calc = ids => { shield = shieldFromIds(ids); selected = ''; paint(); };
  $('sc').onclick = () => calc([1, 2, 3, 4].map(i => $('sm' + i).value));
  $('sr').onclick = () => {
    const seed = $('sg').value.trim(); const r = castMothersBy(makeRng(seed ? hashSeed(seed) : Date.now()), $('sgm').value);
    r.mothers.forEach((m, i) => { $('sm' + (i + 1)).value = m.id; }); calc(r.mothers.map(m => m.id));
  };
  $('sout').onclick = e => { const b = e.target.closest('[data-pos]'); if (b && shield) { selected = b.dataset.pos; paint(); } };
}
async function viewFigure(id) {
  const { list, figures } = await figureData();
  const s = figures[id];
  if (!s) { crumbs([['Figuras da Geomancia', '#/figures'], ['Figura']]); return show(`<h1>Ficha indisponível</h1><div class="empty">Esta figura não existe.<br><br><a class="btn" href="#/figures">Ver figuras</a></div>`); }
  crumbs([['Figuras da Geomancia', '#/figures'], [s.la]]);
  const i = list.findIndex(x => x.id === id); const prev = list[i - 1]; const next = list[i + 1];
  show(`${renderFigureSheet(s, { figures })}
   <div class="lessonfoot"><div>${prev ? `<a class="btn secondary" href="#/figure/${prev.id}">← ${esc(prev.la)}</a>` : ''}</div><div>${next ? `<a class="btn secondary" href="#/figure/${next.id}">${esc(next.la)} →</a>` : ''}</div></div>`);
}
async function viewTrigram(id) {
  const { list, trigrams } = await trigramData();
  const t = trigrams[id];
  if (!t) { crumbs([['Trigramas do I Ching', '#/trigrams'], ['Trigrama']]); return show(`<h1>Ficha indisponível</h1><div class="empty">Este trigrama não existe.<br><br><a class="btn" href="#/trigrams">Ver trigramas</a></div>`); }
  crumbs([['Trigramas do I Ching', '#/trigrams'], [t.pt]]);
  const i = list.findIndex(x => x.id === id); const prev = list[i - 1]; const next = list[i + 1];
  show(`${renderTrigramSheet(t, { trigrams })}
   <div class="lessonfoot"><div>${prev ? `<a class="btn secondary" href="#/trigram/${prev.id}">← ${esc(prev.pt)}</a>` : ''}</div><div>${next ? `<a class="btn secondary" href="#/trigram/${next.id}">${esc(next.pt)} →</a>` : ''}</div></div>`);
}

async function viewHexagrams() {
  const { list, sheets, trigrams } = await hexagramData();
  const done = list.filter(h => sheets[h.n]).length;
  crumbs([['Hexagramas do I Ching']]);
  const triOpts = Object.values(trigrams).sort((x, y) => x.order - y.order).map(t => `<option value="${esc(t.id)}">${esc(t.symbol)} ${esc(t.pt)}</option>`).join('');
  show(`<h1>Hexagramas do I Ching</h1><p class="lead">Os 64 hexagramas na sequência King Wen: ${done} de 64 com ficha. Cada ficha tem estrutura, julgamento, imagem, interpretações, relações e um exercício.</p>
   <div class="filters"><label for="hq" class="meta">Número, nome, pinyin ou caractere (ex.: 11, Paz, Tai, 泰)</label><input id="hq" type="search" autocomplete="off">
   <label for="hu" class="meta">Trigrama superior</label><select id="hu"><option value="">Todos</option>${triOpts}</select>
   <label for="hl" class="meta">Trigrama inferior</label><select id="hl"><option value="">Todos</option>${triOpts}</select>
   <label for="ht" class="meta">Tema (ex.: espera, conflito, união)</label><input id="ht" type="search" autocomplete="off"></div>
   <p class="meta" id="hcount" aria-live="polite"></p><div class="tcards" id="hgrid"></div><p class="meta" id="hnone" hidden>Nenhum hexagrama encontrado.</p>`);
  const paint = () => {
    const f = filterHexagramList(list.filter(h => sheets[h.n]), { query: $('hq').value, upper: $('hu').value, lower: $('hl').value, theme: $('ht').value }, sheets);
    $('hgrid').innerHTML = f.map(h => `<a class="tcard" href="#/hexagram/${h.n}" style="text-decoration:none;color:inherit"><span class="n">${h.n}</span><span class="nm">${esc(h.hanzi)}</span><small>${esc(h.pt)}</small></a>`).join('');
    $('hnone').hidden = f.length > 0; $('hcount').textContent = `${f.length} de ${done} hexagramas`;
  };
  ['hq', 'hu', 'hl', 'ht'].forEach(id => { $(id).oninput = paint; $(id).onchange = paint; }); paint();
}
// Construtor de hexagramas (5.2)
async function viewBuilder() {
  const { catalog, trigrams } = await hexagramData(); const tri = trigrams;
  crumbs([['Construtor de hexagramas']]);
  const draw = () => {
    const lines = [1, 2, 3, 4, 5, 6].map(p => { const r = document.querySelector(`input[name="bl-${p}"]:checked`); return r ? Number(r.value) : null; });
    return lines.every(x => x !== null) ? buildHexagram(lines) : null;
  };
  const paint = () => {
    const keep = [1, 2, 3, 4, 5, 6].map(p => { const r = document.querySelector(`input[name="bl-${p}"]:checked`); return r ? Number(r.value) : null; });
    const b = keep.every(x => x !== null) ? buildHexagram(keep) : null;
    show(`<h1>Construtor de hexagramas</h1><p class="lead">Monte um hexagrama escolhendo cada linha e veja número, nome, trigramas, estrutura e posição na sequência King Wen.</p>${renderBuilder(b, { catalog, trigrams: tri })}`);
    if (!b) keep.forEach((v, i) => { if (v !== null) document.querySelector(`input[name="bl-${i + 1}"][value="${v}"]`).checked = true; });
    document.querySelectorAll('#bf input').forEach(r => { r.onchange = paint; });
  };
  void draw; paint();
}
// Comparador de hexagramas (5.5)
async function viewCompare(id) {
  const { catalog, trigrams, list } = await hexagramData(); const tri = trigrams;
  crumbs([['Comparador de hexagramas']]);
  let n = Number(id) || 1; let chg = [];
  const paint = () => {
    const set = comparisonSet(n, chg);
    show(`<h1>Comparador de hexagramas</h1><p class="lead">Compare um hexagrama com o resultante (se houver linhas mutáveis), o nuclear, o invertido e o complementar. As linhas que mudam aparecem destacadas.</p>
     <div class="filters"><label for="cn" class="meta">Hexagrama original</label><select id="cn">${list.map(h => `<option value="${h.n}" ${h.n === n ? 'selected' : ''}>${h.n} — ${esc(h.pt)}</option>`).join('')}</select>
     <fieldset class="meta"><legend>Linhas mutáveis (opcional)</legend>${[1, 2, 3, 4, 5, 6].map(p => `<label><input type="checkbox" data-ch="${p}" ${chg.includes(p) ? 'checked' : ''}> Linha ${p}</label>`).join(' ')}</fieldset></div>${renderComparison(set, n, { catalog, trigrams: tri })}`);
    $('cn').onchange = () => { n = Number($('cn').value); paint(); };
    document.querySelectorAll('[data-ch]').forEach(c => { c.onchange = () => { chg = [...document.querySelectorAll('[data-ch]')].filter(x => x.checked).map(x => Number(x.dataset.ch)); paint(); }; });
  };
  paint();
}
// Diário de consultas (5.6): dados só no navegador
async function viewDiary() {
  const { catalog } = await hexagramData(); crumbs([['Diário de consultas']]);
  let editing = null;
  const paint = () => {
    show(`<h1>Diário de consultas</h1><p class="lead">Registre suas consultas e volte a elas depois. Os registros ficam apenas neste navegador (entram no backup em Configurações). Anote a interpretação antes do acontecimento e uma reflexão crítica depois: coincidência não é prova de previsão.</p>
     ${renderDiaryForm(editing || { date: new Date().toISOString().slice(0, 10) }, { catalog })}<h2>Histórico</h2>${renderDiaryList(diaryList(S()), { catalog })}`);
    $('df').onsubmit = ev => {
      ev.preventDefault();
      const vals = [1, 2, 3, 4, 5, 6].map(p => Number(document.querySelector(`[name="dv-${p}"]`).value) || null);
      const entry = { id: $('df').dataset.id || undefined, date: $('d-date').value, question: $('d-question').value, method: $('d-method').value, values: vals, initial: $('d-initial').value, later: $('d-later').value, reflection: $('d-reflection').value };
      let r; commit(st => { r = saveDiaryEntry(st, entry); });
      if (!r.ok) { $('d-msg').textContent = 'Não foi possível salvar: ' + r.errors.map(e => DIARY_ERR[e]).join('; ') + '.'; return; }
      editing = null; toast(r.warnings.length ? 'Consulta salva, com avisos.' : 'Consulta salva.'); paint();
      if (r.warnings.length) $('d-msg').textContent = 'Avisos: ' + r.warnings.map(w => DIARY_ISSUE_TEXT[w]).join('; ') + '.';
    };
    main.onclick = async e => {
      const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]'), can = e.target.closest('[data-cancel]');
      if (ed) { editing = S().diary.find(x => x.id === ed.dataset.edit); paint(); $('df').scrollIntoView(); }
      if (can) { e.preventDefault(); editing = null; paint(); }
      if (del) { const ok = await confirmModal({ title: 'Excluir consulta?', body: '<p>O registro será apagado deste navegador e não poderá ser recuperado, a menos que exista um backup.</p>', confirmLabel: 'Excluir' }); if (ok) { commit(st => { deleteDiaryEntry(st, del.dataset.del); }); paint(); } }
    };
  };
  paint();
}
const DIARY_ERR = { 'missing-date': 'informe a data', 'missing-question': 'escreva a pergunta', 'invalid-method': 'escolha o método', 'invalid-values': 'informe os seis valores (6 a 9)' };
async function viewHexagram(id) {
  const d = await hexagramData(); const n = Number(id);
  const h = d.catalog[n]; const s = d.sheets[n];
  if (!h || !s) { crumbs([['Hexagramas do I Ching', '#/hexagrams'], ['Hexagrama']]); return show(`<h1>Ficha indisponível</h1><div class="empty">Este hexagrama não tem ficha.<br><br><a class="btn" href="#/hexagrams">Ver hexagramas</a></div>`); }
  crumbs([['Hexagramas do I Ching', '#/hexagrams'], [`${n}. ${h.pt}`]]);
  const prev = d.sheets[n - 1] && d.catalog[n - 1]; const next = d.sheets[n + 1] && d.catalog[n + 1];
  show(`${renderHexagramSheet(s, h, d)}
   <div class="lessonfoot"><div>${prev ? `<a class="btn secondary" href="#/hexagram/${prev.n}">← ${prev.n}. ${esc(prev.pt)}</a>` : ''}</div><div>${next ? `<a class="btn secondary" href="#/hexagram/${next.n}">${next.n}. ${esc(next.pt)} →</a>` : ''}</div></div>`);
}

// Simulador de consulta do I Ching: moedas ou varetas, linha a linha, da base ao topo.
async function viewCast() {
  const { catalog } = await hexagramData();
  crumbs([['Simulador de consulta']]);
  let method = 'coins'; let cast = null; let shown = 0;
  const paint = () => {
    const part = cast ? { ...cast, lines: cast.lines.slice(0, shown) } : null;
    const done = cast && shown === 6;
    show(`<h1>Simulador de consulta</h1><p class="lead">Pratique a construção de um hexagrama, linha a linha, da base ao topo. É uma simulação didática: não prevê nada.</p>
     <fieldset class="meta"><legend>Método</legend>
      <label><input type="radio" name="m" value="coins" ${method === 'coins' ? 'checked' : ''}> Três moedas</label>
      <label><input type="radio" name="m" value="yarrow" ${method === 'yarrow' ? 'checked' : ''}> Varetas de milefólio</label></fieldset>
     <div class="actions"><button class="btn" id="cnext" ${done ? 'disabled' : ''}>${cast ? 'Lançar próxima linha' : 'Começar'}</button> <button class="btn secondary" id="call" ${done ? 'disabled' : ''}>Lançar as seis</button> <button class="btn secondary" id="creset">Reiniciar</button></div>
     ${part && shown ? (done ? renderCastResult(part, { catalog }) : `${renderCastSteps(part)}<p class="meta">Linhas lançadas: ${shown} de 6.</p>`) : ''}`);
    document.querySelectorAll('input[name=m]').forEach(r => { r.onchange = () => { method = r.value; cast = null; shown = 0; paint(); }; });
    $('cnext').onclick = () => { if (!cast) cast = castHexagram(makeRng(Date.now() ^ Math.floor(Math.random() * 1e9)), method); shown = Math.min(6, shown + 1); paint(); };
    $('call').onclick = () => { if (!cast) cast = castHexagram(makeRng(Date.now() ^ Math.floor(Math.random() * 1e9)), method); shown = 6; paint(); };
    $('creset').onclick = () => { cast = null; shown = 0; paint(); };
  };
  paint();
}

// ---------- avaliações ----------
let X = null; // sessão de prova em memória
const KIND_LABEL = { theory: 'Prova teórica', practical: 'Prova prática', quiz: 'Quiz de revisão' };

async function viewExam(cid, chid, kind) {
  const course = courses[cid]; const ci = course ? course.chapters.findIndex(c => c.id === chid) : -1;
  if (ci < 0) return notFound();
  const ch = course.chapters[ci];
  crumbs([['Biblioteca', '#/library'], [course.title, '#/course/' + cid], [KIND_LABEL[kind]]]);
  const prog = P.chapterProgress(course, S(), ci);
  if (prog.state === 'locked') return show('<div class="empty">Capítulo bloqueado.</div>');
  if (kind !== 'quiz') {
    const can = P.canTakeExam(course, S(), ci);
    if (!can.ok) return show(`<h1>${KIND_LABEL[kind]}</h1><div class="empty">Avaliação indisponível: ${esc(can.reason)}.<br><br><a class="btn" href="#/course/${cid}">Voltar à disciplina</a></div>`);
  }
  let bank; let count; let title = KIND_LABEL[kind]; let instr = '';
  if (kind === 'practical') {
    const pr = await getJSON(ch.practicalFile);
    if (pr.kind === 'reading') return viewReading(pr, { official: true, course, ch });
    if (pr.kind === 'iching-lab') return viewIChingLab(pr, { official: true, course, ch });
    if (pr.kind === 'geomancy-lab') return viewGeoLab(pr, { official: true, course, ch });
    bank = pr.items; count = pr.count; title = pr.title; instr = pr.instructions;
  } else {
    bank = (await getJSON(ch.questionsFile)).questions;
    count = kind === 'theory' ? RULES.THEORY_QUESTIONS : RULES.QUIZ_QUESTIONS;
  }
  X = { cid, chid, kind, title, instr, course, ch, exam: G.buildObjectiveExam(bank, makeRng(), count), answers: {}, i: 0, locked: {} };
  renderQuestion();
}

function renderQuestion() {
  const { exam, answers, i, kind, locked } = X; const q = exam.questions[i]; const n = exam.questions.length;
  const answered = Object.keys(answers).length; const fb = kind === 'quiz';
  show(`<div class="exam"><div class="exam-head"><p class="eyebrow">${esc(X.course.title)} · ${esc(X.ch.title)}</p><h1 style="margin:0">${esc(X.title)}</h1>
    <p class="meta">${n} questões · mínimo para aprovação: ${RULES.PASS_SCORE}% ${fb ? '· com feedback imediato' : '· o gabarito só aparece após a entrega'}</p>${X.instr ? `<p>${esc(X.instr)}</p>` : ''}</div>
   <p class="meta">Questão ${i + 1} de ${n} · ${answered} respondidas</p>${progressBar(Math.round((answered / n) * 100))}
   <fieldset style="border:0;padding:0;margin:1rem 0"><legend style="font-weight:600;font-size:1.1rem;margin-bottom:.6rem">${i + 1}. ${esc(q.q)}</legend>
   ${q.o.map((o, k) => {
    const picked = answers[q.id] === k; const cls = fb && locked[q.id] ? (k === q.a ? 'right' : picked ? 'wrong' : '') : picked ? 'picked' : '';
    return `<label class="opt ${cls}"><input type="radio" name="q" value="${k}" ${picked ? 'checked' : ''} ${fb && locked[q.id] ? 'disabled' : ''}><span>${'ABCDE'[k]}) ${esc(o)}</span></label>`;
  }).join('')}</fieldset>
   ${fb && locked[q.id] ? `<p class="feedback ${answers[q.id] === q.a ? 'ok' : 'bad'}">${answers[q.id] === q.a ? '✓ Correto.' : '✗ Incorreto.'} ${esc(q.e)}</p>` : ''}
   <div class="row"><button class="btn secondary" data-a="prev" ${i === 0 ? 'disabled' : ''}>← Anterior</button><button class="btn secondary" data-a="next" ${i === n - 1 ? 'disabled' : ''}>Próxima →</button><button class="btn" data-a="submit">Entregar</button></div>
   <div class="qgrid" role="group" aria-label="Navegação entre questões">${exam.questions.map((x, k) => `<button data-go="${k}" class="${answers[x.id] != null ? 'answered' : ''}" ${k === i ? 'aria-current="true"' : ''} aria-label="Questão ${k + 1}${answers[x.id] != null ? ', respondida' : ''}">${k + 1}</button>`).join('')}</div></div>`);
  main.onchange = e => {
    if (e.target.name === 'q') {
      answers[q.id] = Number(e.target.value);
      if (fb) locked[q.id] = true;
      renderQuestion(); const r = main.querySelector('input:checked'); if (r) r.focus();
    }
  };
  main.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go != null) { X.i = Number(b.dataset.go); renderQuestion(); }
    else if (b.dataset.a === 'prev') { X.i--; renderQuestion(); }
    else if (b.dataset.a === 'next') { X.i++; renderQuestion(); }
    else if (b.dataset.a === 'submit') submitExam();
  };
}

async function submitExam() {
  const n = X.exam.questions.length; const pend = n - Object.keys(X.answers).length;
  const ok = await confirmModal({ title: 'Entregar avaliação?', body: `<p>${pend ? `Há <strong>${pend}</strong> questão(ões) sem resposta; elas contarão como erro.` : 'Todas as questões foram respondidas.'} Após a entrega, o resultado é registrado no seu histórico.</p>`, confirmLabel: 'Entregar' });
  if (!ok) return;
  const r = G.gradeObjective(X.exam, X.answers);
  recordAttempt(X.cid, X.chid, X.kind, r.score, r.status, { correct: r.correct, total: r.total });
  const q = X.exam.questions;
  const stateClass = r.status;
  const prog = P.chapterProgress(X.course, S(), X.course.chapters.findIndex(c => c.id === X.chid));
  show(`<div class="exam"><div class="result ${stateClass}"><p class="eyebrow">${esc(X.title)}</p><div class="score">${r.score}%</div>
    <p><strong>${r.status === 'passed' ? 'Aprovado' : 'Reprovado'}</strong> — ${r.correct} acertos, ${r.total - r.correct} erros ${X.kind === 'quiz' ? '(quiz não bloqueia a progressão)' : `(mínimo ${RULES.PASS_SCORE}%)`}</p>
    ${prog.state === 'completed' && X.kind !== 'quiz' ? '<p class="badge ok">● Capítulo concluído</p>' : ''}
    <div class="row" style="justify-content:center"><a class="btn" href="#/course/${X.cid}">Voltar à disciplina</a><a class="btn secondary" href="#/exam/${X.cid}/${X.chid}/${X.kind}" data-retry>Nova tentativa</a></div></div>
    <h2>Correção comentada</h2>${q.map((x, k) => {
    const it = r.items[k];
    return `<details class="review" ${it.ok ? '' : 'open'}><summary>${it.ok ? '✓' : '✗'} ${k + 1}. ${esc(x.q)}</summary>
      <p>Sua resposta: ${it.chosen == null ? '<em>em branco</em>' : esc(x.o[it.chosen])}</p><p>Resposta correta: <strong>${esc(x.o[x.a])}</strong></p><p class="meta">${esc(x.e)}</p></details>`;
  }).join('')}</div>`);
  main.onclick = e => { if (e.target.closest('[data-retry]')) { e.preventDefault(); route(); } };
}

function recordAttempt(courseId, chapterId, kind, score, status, detail) {
  const course = courses[courseId]; const idx = course.chapters.findIndex(c => c.id === chapterId);
  const was = P.chapterProgress(course, S(), idx).state;
  commit(s => { s.attempts.push({ id: uid(), courseId, chapterId, kind, at: Date.now(), score, status, detail }); });
  const label = { passed: 'aprovado', failed: 'reprovado', pending: 'avaliação pendente' }[status];
  log(kind, `${KIND_LABEL[kind]} — ${chTitle(courseId, chapterId)}: ${score}% (${label})`);
  toast(`${KIND_LABEL[kind]}: ${score}% — ${label}.`, status === 'passed' ? 'ok' : status === 'failed' ? 'bad' : '');
  if (kind !== 'quiz' && was !== 'completed' && P.chapterProgress(course, S(), idx).state === 'completed') {
    log('chapter', `Capítulo concluído: ${chTitle(courseId, chapterId)}`); toast('Capítulo concluído! O próximo foi desbloqueado.', 'ok');
  }
}

// ---------- prática de leitura (rubrica) ----------
async function viewReading(task, ctx) {
  const cards = (await getJSON('content/data/tarot-cards.json')).cards;
  const drawn = G.drawReadingCards(cards, task.positions.length, makeRng());
  crumbs(ctx.official ? [['Biblioteca', '#/library'], [ctx.course.title, '#/course/' + ctx.course.id], ['Prova prática']] : [['Laboratório de leitura']]);
  const cardHtml = (d, i) => `<div class="tcard ${d.reversed ? 'rev' : ''}"><span class="n">${d.card.arcana === 'major' ? d.card.number : esc(d.card.rank)}</span><span class="nm">${esc(d.card.name)}</span><small>${d.reversed ? 'invertida' : 'posição normal'}</small><small>${esc(task.positions[i].label)}</small></div>`;
  show(`${ctx.official ? '' : '<div class="banner"><strong>Modo laboratório.</strong> Esta simulação não é registrada no histórico nem conta para aprovação.</div>'}
   <div class="exam"><div class="exam-head"><p class="eyebrow">${esc(task.spread)}</p><h1 style="margin:0">${esc(task.title)}</h1><p>${esc(task.scenario)}</p></div>
   <div class="tcards">${drawn.map(cardHtml).join('')}</div>
   <form id="rf">${task.positions.map((p, i) => `<label for="${p.id}"><strong>${esc(p.label)}</strong> — ${esc(drawn[i].card.name)}${drawn[i].reversed ? ' (invertida)' : ''}<br><span class="meta">${esc(p.hint)}</span></label><textarea id="${p.id}" rows="3"></textarea><br><br>`).join('')}
   <label for="syn"><strong>Síntese final</strong><br><span class="meta">Relacione as cartas e conclua, sem afirmar certezas.</span></label><textarea id="syn" rows="5"></textarea><br><br>
   <button class="btn" type="submit">Entregar leitura</button></form><div id="rres"></div></div>`);
  $('rf').onsubmit = async ev => {
    ev.preventDefault();
    const resp = { positions: Object.fromEntries(task.positions.map(p => [p.id, $(p.id).value])), synthesis: $('syn').value };
    const r = G.gradeReading(task, drawn, resp);
    if (ctx.official) {
      const ok = await confirmModal({ title: 'Entregar leitura?', body: '<p>A tentativa será registrada no histórico.</p>', confirmLabel: 'Entregar' });
      if (!ok) return;
      recordAttempt(ctx.course.id, ctx.ch.id, 'practical', r.score, r.status, { criteria: r.criteria.map(c => ({ id: c.id, earned: c.earned, max: c.max })) });
    }
    const msg = { passed: 'Aprovado', failed: 'Reprovado', pending: 'Avaliação pendente' }[r.status];
    $('rres').innerHTML = `<div class="result ${r.status}" style="margin-top:1.5rem"><div class="score">${r.score}%</div><p><strong>${msg}</strong>${r.tooShort ? ` — resposta curta demais (${r.words} palavras; mínimo ${RULES.READING_MIN_WORDS}).` : ''}</p>
      ${r.status === 'pending' ? '<p class="meta">A correção automática não tem segurança suficiente para aprovar ou reprovar. Compare com as notas de referência abaixo e refaça a prova.</p>' : ''}</div>
      <div class="table-wrap"><table><thead><tr><th>Critério</th><th>Pontos</th><th>Observação</th></tr></thead><tbody>${r.criteria.map(c => `<tr><td>${esc(c.label)}</td><td>${c.earned} / ${c.max}</td><td>${esc(c.note)}</td></tr>`).join('')}</tbody></table></div>
      <div class="note doctrine"><span class="tag">Resposta de referência</span>${esc(task.referenceNotes)}</div>
      <p class="meta">Palavras-chave tradicionais (linha Rider-Waite-Smith): ${drawn.map(d => `${esc(d.card.name)}: ${(d.reversed ? d.card.kw.rev : d.card.kw.up).map(esc).join(', ')}`).join(' · ')}</p>
      <div class="row">${ctx.official ? `<a class="btn" href="#/course/${ctx.course.id}">Voltar à disciplina</a>` : '<a class="btn" href="#/lab/tarot" data-retry>Nova simulação</a>'}</div>`;
    $('rres').scrollIntoView({ behavior: 'smooth' });
    main.onclick = e => { if (e.target.closest('[data-retry]')) { e.preventDefault(); route(); } };
  };
}
// Laboratório de Consulta e Interpretação do I Ching (prova prática final do Cap. 14).
async function viewIChingLab(task, ctx) {
  const h = await hexagramData();
  const lctx = { catalog: h.catalog, trigrams: h.trigrams };
  crumbs([['Biblioteca', '#/library'], [ctx.course.title, '#/course/' + ctx.course.id], ['Prova prática']]);
  show(`<div class="exam"><div class="exam-head"><p class="eyebrow">Prova prática</p><h1 style="margin:0">${esc(task.title)}</h1><p>${esc(task.instructions || '')}</p></div>${renderLabForm(task, lctx)}</div>`);
  let cast = null;
  const method = () => { const r = document.querySelector('input[name="lab-method"]:checked'); return r ? r.value : null; };
  $('lab-cast').onclick = () => {
    const m = method(); if (!m) { toast('Escolha o método antes de lançar.', 'bad'); return; }
    cast = castHexagram(makeRng(Date.now() ^ Math.floor(Math.random() * 1e9)), m);
    $('lab-values').innerHTML = `<ol class="meta" style="list-style:none;padding-left:0">${cast.lines.map(l => `<li>linha ${l.pos}: <strong>${l.line.value}</strong> (${l.line.yang ? 'yang' : 'yin'}${l.line.changing ? ', mutável' : ', fixa'})</li>`).join('')}</ol>`;
  };
  $('labf').onsubmit = async ev => {
    ev.preventDefault();
    const num = id => { const v = $(id).value; return v ? Number(v) : null; };
    const sub = {
      question: $('lab-question').value, method: method(), values: cast ? cast.lines.map(l => l.line.value) : [],
      originalNumber: num('lab-orig'), upperId: $('lab-upper').value, lowerId: $('lab-lower').value,
      changing: [1, 2, 3, 4, 5, 6].filter(p => $('lab-ch-' + p).checked), resultingNumber: num('lab-res'),
      texts: { original: $('lab-t-original').value, resulting: $('lab-t-resulting').value, relation: $('lab-t-relation').value }, synthesis: $('lab-syn').value,
    };
    const r = gradeLab(task, sub, lctx);
    if (ctx.official) {
      const ok = await confirmModal({ title: 'Entregar consulta?', body: '<p>A tentativa será registrada no histórico.</p>', confirmLabel: 'Entregar' });
      if (!ok) return;
      recordAttempt(ctx.course.id, ctx.ch.id, 'practical', r.score, r.status, { criteria: r.criteria.map(c => ({ id: c.id, earned: c.earned, max: c.max })) });
    }
    $('lab-result').innerHTML = `${renderLabResult(r, task, lctx)}<div class="row"><a class="btn" href="#/course/${ctx.course.id}">Voltar à disciplina</a></div>`;
    $('lab-result').scrollIntoView({ behavior: 'smooth' });
  };
}
// Laboratório de Construção e Interpretação Geomântica (prova prática final do Cap. 13).
async function viewGeoLab(task, ctx) {
  const { houses } = await houseData(); const { figures } = await figureData();
  const lctx = { sheets: figures, houses };
  crumbs([['Biblioteca', '#/library'], [ctx.course.title, '#/course/' + ctx.course.id], ['Prova prática']]);
  show(`<div class="exam"><div class="exam-head"><p class="eyebrow">Prova prática</p><h1 style="margin:0">${esc(task.title)}</h1><p>${esc(task.instructions || '')}</p></div>${renderGeoLabForm(task, lctx)}</div>`);
  let mothers = [];
  $('glab-cast').onclick = () => {
    const m = $('glab-method').value; if (!m) { toast('Escolha o método antes de gerar.', 'bad'); return; }
    mothers = castMothersBy(makeRng(Date.now() ^ Math.floor(Math.random() * 1e9)), m).mothers.map(f => f.id);
    $('glab-mothers').innerHTML = `<ol style="list-style:none;padding-left:0">${mothers.map((id, i) => `<li>${i + 1}ª Mãe: <strong>${esc(figures[id].la)}</strong></li>`).join('')}</ol>`;
  };
  $('glabf').onsubmit = async ev => {
    ev.preventDefault();
    const v = id => $(id).value;
    const sub = {
      question: v('glab-question'), subjectHouse: v('glab-house') ? Number(v('glab-house')) : null, method: v('glab-method') || null, mothers,
      shield: Object.fromEntries(['d1', 'd2', 'd3', 'd4', 'n1', 'n2', 'n3', 'n4', 'rw', 'lw', 'judge', 'reconciler'].map(k => [k, v('glab-sh-' + k)])),
      ops: { combine: v('glab-op-combine'), judgeParity: v('glab-op-parity'), witnessCase: v('glab-op-witness') },
      map: { consultant: v('glab-map-consultant'), subject: v('glab-map-subject'), angularity: v('glab-map-angularity'), perfections: v('glab-map-perf') },
      texts: { symbolic: v('glab-t-symbolic') }, synthesis: v('glab-syn'),
    };
    const r = gradeGeoLab(task, sub, lctx);
    if (ctx.official) {
      const ok = await confirmModal({ title: 'Entregar consulta?', body: '<p>A tentativa será registrada no histórico.</p>', confirmLabel: 'Entregar' });
      if (!ok) return;
      recordAttempt(ctx.course.id, ctx.ch.id, 'practical', r.score, r.status, { criteria: r.criteria.map(c => ({ id: c.id, earned: c.earned, max: c.max })) });
    }
    $('glab-result').innerHTML = `${renderGeoLabResult(r, task, lctx)}<div class="row"><a class="btn" href="#/course/${ctx.course.id}">Voltar à disciplina</a></div>`;
    $('glab-result').scrollIntoView({ behavior: 'smooth' });
  };
}
async function viewLab() { await viewReading(await getJSON('content/practical-exams/tarot-practical-01.json'), { official: false }); }

// ---------- histórico, conquistas, config, sobre ----------
let histCourse = 'all';
function viewHistory() {
  crumbs([['Histórico acadêmico']]);
  const att = S().attempts.filter(a => histCourse === 'all' || a.courseId === histCourse).slice().reverse();
  const cs = Object.values(courses);
  show(`<h1>Histórico acadêmico</h1><p class="lead">Registro de todas as tentativas de avaliação, inclusive as reprovações.</p>
  <label>Disciplina <select id="hf"><option value="all">Todas</option>${cs.map(c => `<option value="${c.id}" ${histCourse === c.id ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}</select></label>
  <section class="block"><h2>Tentativas</h2>${att.length ? `<div class="table-wrap"><table><thead><tr><th>Data</th><th>Disciplina / capítulo</th><th>Avaliação</th><th>Nota</th><th>Situação</th></tr></thead><tbody>${att.map(a => `<tr><td>${fmtDate(a.at)}</td><td>${esc(cTitle(a.courseId))}<br><span class="meta">${esc(chTitle(a.courseId, a.chapterId))}</span></td><td>${KIND_LABEL[a.kind]}</td><td>${a.score}%</td><td>${a.status === 'passed' ? '<span class="badge ok">● Aprovado</span>' : a.status === 'pending' ? '<span class="badge warn">! Pendente</span>' : '<span class="badge bad">✗ Reprovado</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhuma avaliação realizada.</div>'}</section>
  <section class="block"><h2>Certificados internos</h2>${cs.filter(c => P.courseCompleted(c, S())).map(c => `<div class="seal">${esc(c.title)}<br><small>Conclusão registrada neste navegador — sem valor acadêmico formal</small></div>`).join('') || '<div class="empty">Nenhuma disciplina concluída ainda.</div>'}</section>`);
  $('hf').onchange = e => { histCourse = e.target.value; viewHistory(); };
}
function viewAchievements() {
  crumbs([['Conquistas']]);
  show(`<h1>Conquistas</h1><p class="lead">Reconhecimentos internos, discretos, derivados do seu histórico real.</p><div class="grid">${P.achievements(S(), Object.values(courses)).map(a => `<div class="card ${a.done ? '' : 'dim'}"><h3>${esc(a.title)}</h3>${a.done ? '<span class="badge ok">● Conquistada</span>' : '<span class="badge">○ Pendente</span>'}</div>`).join('')}</div>`);
}
function viewSettings() {
  crumbs([['Configurações e backup']]);
  const bytes = (localStorage.getItem ? (() => { try { return (localStorage.getItem(RULES.STORAGE_KEY) || '').length; } catch { return 0; } })() : 0);
  show(`${globalBanners()}<h1>Configurações e backup</h1>
  <div class="banner"><strong>Atenção:</strong> seus dados ficam apenas neste navegador. Limpar os dados do site, usar outro navegador ou outro dispositivo os apaga ou oculta. Exporte backups com frequência. Não há certificação formal nem proteção contra edição local das notas.</div>
  <section class="block"><h2>Perfil</h2><label for="pn">Apelido (opcional)</label><input type="text" id="pn" maxlength="40" value="${esc(S().profile.name)}" autocomplete="off"><br><br><button class="btn" id="psave">Salvar apelido</button></section>
  <section class="block"><h2>Backup</h2><div class="row"><button class="btn" id="exp">Exportar dados (JSON)</button><label class="btn secondary" for="imp" style="cursor:pointer">Importar backup…</label><input type="file" id="imp" accept="application/json,.json" hidden></div></section>
  <section class="block"><h2>Armazenamento local</h2><p class="meta">Chave: ${RULES.STORAGE_KEY} · versão do esquema: ${S().schemaVersion} · tamanho aproximado: ${(bytes / 1024).toFixed(1)} KB · tentativas: ${S().attempts.length} · aulas concluídas: ${Object.keys(S().lessons).length}</p></section>
  <section class="block"><h2>Limpar progresso</h2><p class="lead">Apaga todo o progresso e o histórico deste navegador. Exporte um backup antes.</p><button class="btn danger" id="rst">Limpar progresso…</button></section>`);
  $('psave').onclick = () => { commit(s => { s.profile.name = $('pn').value.trim().slice(0, 40); }); toast('Apelido salvo.', 'ok'); };
  $('exp').onclick = () => {
    const url = URL.createObjectURL(new Blob([store.exportJSON()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `mahou-school-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); toast('Backup exportado.', 'ok');
  };
  $('imp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const r = store.parseImport(await f.text());
    if (!r.ok) { toast('Importação recusada: ' + r.errors.join('; '), 'bad'); e.target.value = ''; return; }
    const ok = await confirmModal({ title: 'Substituir seus dados?', body: `<p>O backup contém ${r.state.attempts.length} tentativa(s) e ${Object.keys(r.state.lessons).length} aula(s) concluída(s). <strong>Todo o progresso atual será sobrescrito.</strong></p>`, confirmLabel: 'Importar e substituir', danger: true });
    if (ok) { store.replace(r.state); toast('Backup importado.', 'ok'); route(); } else e.target.value = '';
  };
  $('rst').onclick = async () => {
    const ok = await confirmModal({ title: 'Limpar todo o progresso?', body: '<p>Esta ação não pode ser desfeita. Aulas, exercícios e o histórico de avaliações serão apagados.</p>', confirmLabel: 'Apagar tudo', danger: true });
    if (ok) { store.reset(); toast('Progresso apagado.'); route(); }
  };
}
function viewAbout() {
  crumbs([['Sobre a escola']]);
  const tarot = courses.tarot; const tarotTotal = tarot ? tarot.chapters.length : 0; const tarotReady = tarot ? tarot.chapters.filter(c => c.status === 'ready').length : 0;
  show(`<h1>Sobre o Mahou School</h1><p class="lead">Institute of Occult Studies: uma escola digital de ocultismo, esoterismo, hermetismo e tradições mágicas, organizada em trilhas, disciplinas e capítulos progressivos.</p>
  <div class="note fact"><span class="tag">Como o conteúdo é apresentado</span>Cada tema distingue fatos históricos documentados, doutrinas de cada tradição, interpretações esotéricas, práticas contemporâneas e alegações sem comprovação científica. Crenças sobrenaturais não são apresentadas como fatos demonstrados.</div>
  <div class="note claim"><span class="tag">Limites</span>As avaliações servem à progressão educacional pessoal. Sem servidor, não há certificação acadêmica formal nem proteção contra manipulação local das notas. Nada aqui substitui aconselhamento médico, jurídico ou financeiro.</div>
  <p class="meta">Estado atual do currículo: a disciplina Tarot está em construção (${tarotReady} de ${tarotTotal} capítulos disponíveis; os demais estão em desenvolvimento). As outras disciplinas aparecem como “Em breve”.</p>`);
}
function notFound() { crumbs([['Página não encontrada']]); show('<h1>Página não encontrada</h1><div class="empty">O endereço não existe.<br><br><a class="btn" href="#/">Ir ao Dashboard</a></div>'); }

// ---------- roteador ----------
const routes = [
  [/^\/$/, viewDashboard], [/^\/library$/, viewLibrary], [/^\/course\/([\w-]+)$/, viewCourse],
  [/^\/study\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, viewStudy], [/^\/exam\/([\w-]+)\/([\w-]+)\/(theory|practical|quiz)$/, viewExam],
  [/^\/advanced$/, viewAdvanced], [/^\/cases$/, viewCases], [/^\/geodiary$/, viewGeoDiary], [/^\/cards$/, viewCards], [/^\/gallery$/, viewGallery], [/^\/card\/([\w-]+)$/, viewCard], [/^\/trigrams$/, viewTrigrams], [/^\/figures$/, viewFigures], [/^\/goetia-spirits$/, viewGoetiaSpirits], [/^\/runes$/, viewRunes], [/^\/runes-decoder$/, viewRunesDecoder], [/^\/palmistry$/, viewPalmistry], [/^\/mothers$/, viewMothers], [/^\/shield$/, viewShield], [/^\/xor$/, viewXor], [/^\/houses$/, viewHouses], [/^\/chart$/, viewChart], [/^\/reading$/, viewGeoReading], [/^\/figure\/([\w-]+)$/, viewFigure], [/^\/hexagrams$/, viewHexagrams], [/^\/cast$/, viewCast], [/^\/builder$/, viewBuilder], [/^\/compare(?:\/(\d+))?$/, viewCompare], [/^\/diary$/, viewDiary], [/^\/hexagram\/(\d+)$/, viewHexagram], [/^\/trigram\/([\w-]+)$/, viewTrigram], [/^\/history$/, viewHistory], [/^\/achievements$/, viewAchievements], [/^\/lab\/tarot$/, viewLab],
  [/^\/settings$/, viewSettings], [/^\/about$/, viewAbout],
];
async function route() {
  const path = location.hash.slice(1) || '/';
  setMenu(false); renderNav(path);
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      try { await fn(...m.slice(1)); }
      catch (err) { console.error(err); crumbs([['Erro']]); show(`<h1>Não foi possível carregar</h1><div class="banner bad">${esc(err.message)}<br>Se você abriu o arquivo direto do disco, use um servidor local (<code>npm run serve</code>).</div>`); }
      main.focus({ preventScroll: true });
      return;
    }
  }
  notFound();
}

async function boot() {
  try {
    const idx = await getJSON('content/index.json');
    tracks = await Promise.all(idx.tracks.map(t => getJSON(`content/tracks/${t}.json`)));
    for (const m of metas().filter(m => m.status === 'ready')) courses[m.id] = await getJSON(`content/courses/${m.id}.json`);
  } catch (err) {
    show(`<h1>Não foi possível carregar o currículo</h1><div class="banner bad">${esc(err.message)}<br>Se você abriu o arquivo direto do disco, use um servidor local (<code>npm run serve</code>).</div>`);
    return;
  }
  window.addEventListener('hashchange', route);
  route();
}
boot();
