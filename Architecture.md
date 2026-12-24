# Architecture.md

## 1. Visão geral
SPA estática (HTML + CSS + ES Modules), sem build e sem backend. Roteamento por hash (`#/...`) para funcionar no GitHub Pages. Conteúdo em JSON carregado por `fetch` relativo. Estado em `localStorage`.

Camadas (dependência só de cima para baixo):
```
UI (js/app.js, js/ui/*)      ← DOM, rotas, componentes (sem regras de negócio)
Core (js/core/*)             ← puro, sem DOM, testável em Node
Conteúdo (content/*.json)    ← dados curriculares (sem lógica)
```

## 2. Módulos do core
| Módulo | Responsabilidade |
|---|---|
| `rules.js` | Constantes de negócio (Business_rules.md) |
| `rng.js` | PRNG com semente (mulberry32), shuffle, pick |
| `storage.js` | Estado versionado, migração, validação, export/import, recuperação de corrupção. Backend injetável (localStorage ou memória) |
| `progression.js` | Estados de capítulo/disciplina, elegibilidade de provas, progresso, conquistas |
| `grading.js` | Montagem e correção de provas objetivas e de rubrica (`reading`) |
| `content-validate.js` | Valida contratos dos JSON de conteúdo (usado em testes e no diagnóstico) |

## 3. Estrutura de arquivos
```
index.html
css/  tokens.css app.css
js/   app.js  core/*.js  ui/dom.js ui/blocks.js
content/
  tracks/*.json            trilhas e lista de disciplinas
  courses/<id>.json        capítulos e aulas (ids) de uma disciplina
  lessons/<course>-chapter-NN.json   blocos de conteúdo das aulas
  questions/<course>-chapter-NN.json banco de questões
  practical-exams/*.json   provas práticas
  data/tarot-cards.json    78 cartas
tests/*.test.mjs           node --test
tools/                     scripts de geração de dados
docs: CLAUDE.md Implementation_plan.md Business_rules.md UI_specs.md Acceptance_tests.md Features.md Log.md Architecture.md Content_standards.md
```

## 4. Contratos
**Track** `{id,title,symbol,description,level,courses:[{id,title,description,level,status:"ready"|"planned",prerequisites:[id]}]}`

**Course** `{id,title,description,level,chapters:[{id,title,summary,status:"ready"|"planned",lessonsFile,questionsFile,practicalFile,lessons:[{id,title,required}]}]}`

**Lessons file** `{lessons:{<lessonId>:{blocks:[Block]}}}`. Blocks: `p, h, list, table, quote, note{kind:fact|doctrine|interpretation|practice|claim}, example, figure, flashcards, exercise{type:mcq|match|order}`.

**Questions file** `{questions:[{id,q,o:[5],a:index,e:explanation}]}`.

**Practical** `{kind:"classify", count, categories?, items:[{id,q,o,a,e}]}` ou `{kind:"reading", scenario, positions:[{id,label,hint}], cardPool, rubric:[{id,label,weight}], contextTerms, relationTerms, narrativeTerms, referenceNotes}`.

**Attempt** `{id,courseId,chapterId,kind:"theory"|"practical"|"quiz",at,score,status:"passed"|"failed"|"pending",detail}`.

## 5. Modelo de persistência (schemaVersion 1)
```
{ schemaVersion, profile:{name,createdAt}, prefs:{theme},
  lessons:{ "<course>:<chapter>:<lesson>":{at} },
  exercises:{ "<course>:<chapter>:<lesson>:<ex>":{at} },
  attempts:[Attempt], activity:[{at,type,text}] (máx. 200),
  lastVisited:{courseId,chapterId,lessonId} }
```
Migração: `migrations = {1: s => s2, ...}` aplicadas em cadeia até `SCHEMA_VERSION`.

## 6. Fluxos
- **Boot:** `store.load()` → (migrar | recuperar corrupção) → carregar `tracks/*.json` → render da rota.
- **Concluir aula:** UI valida exercícios obrigatórios via `progression.canCompleteLesson` → `store.update` grava → UI re-renderiza a partir do estado.
- **Prova:** `progression.canTakeExam` → `grading.buildExam` → UI coleta respostas → `grading.grade*` → resultado gravado como Attempt → `progression.chapterState` recalcula desbloqueios.
- **Importar:** ler arquivo → `store.parseImport` (valida+migra) → modal de confirmação → `store.replace`.

## 7. Decisões
- Sem framework: o volume de UI é pequeno e o core é a parte crítica; ES Modules bastam.
- Hash routing: GitHub Pages não faz fallback de SPA.
- Core puro: permite testar regras em Node sem navegador.
- Fonte única de regras: UI não decide aprovação nem desbloqueio.
