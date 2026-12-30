# Implementation_plan.md

Regras: testes antes do código; Log.md após cada etapa; nada é "concluído" sem teste.

## M0 — Planejamento e documentação — **Concluído**
- Objetivo: arquitetura e documentos. Escopo: 9 documentos. Critério: documentos coerentes entre si.

## M1 — Fundação — **Concluído (verificação manual em desktop e 375 px)**
- Objetivo: projeto, design system, navegação, layout responsivo.
- Dependências: M0.
- Tarefas: index.html; tokens/reset/layout/components CSS; roteador por hash; sidebar/header/breadcrumb; toast e modal.
- Critério: AT-NAV-01..03.

## M2 — Motor educacional — **Concluído para o Cap. 1**
- Objetivo: trilhas, disciplinas, capítulos, aulas, exercícios, progressão.
- Dependências: M1.
- Tarefas: `progression.js` + testes; loader de conteúdo; renderizador de blocos; exercícios mcq/match/order/flashcards; biblioteca; página da disciplina; sala de estudos.
- Critério: AT-CNT-01,02,05; AT-PRG-*.

## M3 — Persistência — **Concluído**
- Objetivo: LocalStorage versionado, histórico, backup, restauração.
- Dependências: M1.
- Tarefas: `storage.js` + testes; migração; recuperação; export/import com modal; aviso de perda de dados.
- Critério: AT-PER-*, AT-EXP-*.

## M4 — Avaliações — **Concluído (objetiva + rubrica)**
- Objetivo: bancos de questões, quiz, provas teórica e prática, correção, aprovação.
- Dependências: M2, M3.
- Tarefas: `grading.js` + testes (objetiva e rubrica); sala de avaliação; resultado comentado; histórico acadêmico.
- Critério: AT-EXM-*.

## M5 — Tarot — **Em andamento (Cap. 1–4 + cartas)**
- Objetivo: disciplina completa de 12 capítulos.
- Dependências: M4.
- Tarefas: [x] 78 cartas; [x] Cap. 1 (4 aulas, 40 questões, prática classify); [x] Cap. 2 (4 aulas, 40 questões, prática classify); [x] Cap. 3 (5 aulas, 40 questões, prática classify); [x] Cap. 4 (4 aulas com 22 fichas, 40 questões, prática classify, páginas #/cards); [x] prática `reading` (prévia no laboratório); [ ] Cap. 5–12 (aulas, 40 questões cada, práticas); [ ] fichas das 78 cartas; [ ] 12 tiragens em SVG; [ ] simulador.
- Critério: MVP §10 da especificação.

## M6 — Polimento — **Pendente**
- Tarefas: acessibilidade, performance, testes manuais, publicação no GitHub Pages (Settings → Pages → branch main, raiz).
- Critério: todos os AT aprovados.

## M7 — I Ching — **Concluído (14 capítulos, ferramentas e prints)**
- Objetivo: disciplina I Ching — O Livro das Mutações (14 capítulos, 64 hexagramas, provas teórica e prática).
- Tarefas: [x] motor `js/core/iching.js` (trigramas, King Wen, moedas, varetas, linhas mutáveis, nuclear/reverso/complementar) com testes; [x] esqueleto dos 14 capítulos (`planned`) e catálogo dos 64 nomes; [x] Cap. 1 (história e origens: 4 aulas, 40 questões, prática de classificação; `ready`); [x] Cap. 2 (fundamentos filosóficos: 4 aulas, 40 questões, prática de conceitos; `ready`); [x] Cap. 3 (matemática e estrutura: 4 aulas, 40 questões, prática de trigramas conferida com o motor; `ready`); [x] Cap. 4 (8 trigramas, uma página cada: `content/data/iching-trigrams.json`, `js/ui/trigramsheet.js`, rotas `#/trigrams` e `#/trigram/:id`, bloco `trigramsheet`; 4 aulas, 40 questões, prática; `ready`); [x] Cap. 5 (64 fichas em `content/data/iching-hexagram-sheets.json`, `js/ui/hexagramsheet.js`, rotas `#/hexagrams` e `#/hexagram/:n`, bloco `hexagramlist`, relações `pairOf`/`relations` no motor; 8 aulas, 40 questões conferidas com o motor, prática de 28 itens; `ready`); [x] Cap. 6 (as seis linhas: `analyzeLines`, `lineName` e `changedHexagram` no motor, bloco `linesanalysis`, `js/ui/linesview.js`; 5 aulas, 40 questões e prática conferidas com o motor; `ready`); [x] Cap. 7 (Dez Asas: `content/data/iching-ten-wings.json` com 10 fichas, `js/ui/wingsheet.js`, bloco `wingsheet` validado por `wingIds`; 6 aulas, 40 questões, prática de 30 itens; `ready`); [x] Cap. 8 (métodos de consulta: `castCoins`, `castHexagram`, `lineProbabilities` e `checkCastRecord` no motor, `js/ui/castview.js` e rota `#/cast`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 9 (transformação: `transformation`, `changingCountWeights` e `zhuXiRule` no motor, bloco `transformation` e `js/ui/transformview.js`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 10 (relações e estruturas: `fuxiOrder`, `orbitOf`, `nuclearChain` e Wu Xing no motor, blocos `relations` e `sequence` em `js/ui/relationview.js`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 11 (métodos de interpretação: `analyzeConsultation` e `ZHUXI_TEXT` no motor, bloco `consultation` e `js/ui/consultview.js`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 12 (escolas e tradições: `content/data/iching-schools.json` com 7 fichas, bloco `schoolsheet` e `js/ui/schoolsheet.js`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 13 (prática avançada: `js/core/diary.js` com `diaryIssues`, blocos `casestudy` e `diaryentry` em `js/ui/casestudy.js`; 6 aulas, 40 questões, prática de 32 itens; `ready`); [x] Cap. 14 (ética, limites e avaliação final: prova prática `iching-lab` com `js/core/iching-lab.js` e `js/ui/labview.js`; 6 aulas, 40 questões com distribuição e níveis da especificação; `ready`); [ ] ferramentas (enciclopédia, construtor, simulador de moedas e de varetas, comparador, diário); [ ] provas.
- Pendências de conteúdo: conferir a atribuição da ordem binária a Shao Yong e, em fonte impressa, pinyin com tons, hanzi, julgamentos e imagens das fichas dos hexagramas e a explicação de 九 e 六.
- Ferramentas (5.1–5.6): [x] filtros da enciclopédia, [x] construtor, [x] simuladores (já existentes), [x] comparador, [x] diário persistente (`state.diary`, incluído no backup).
- Prints do I Ching no README: [x].
- Próximo: Geomancia (spec na memória do projeto).
- Critério: igual ao Tarot; disciplina só `ready` na trilha quando houver capítulo `ready`.

## M8 — Geomancia — **Concluído (13 capítulos)**
- Especificação completa em `docs/geomancia-spec.md`.
- Tarefas: [x] motor `js/core/geomancy.js` (16 figuras, convenção de pontos e bits, invertida e oposta, combinação/XOR, escudo de 16 posições, verificação, geração por pontos) com testes, inclusive o Juiz sempre par nas 65 536 combinações de Mães; [x] esqueleto dos 13 capítulos em `content/courses/geomancy.json` (todos `planned`; a trilha segue `planned` até haver capítulo `ready`); [x] Cap. 1 (4 aulas, 40 questões, prática de classificação; disciplina `ready` na trilha); [x] Cap. 2 (fundamentos matemáticos: paridade, binário, estrutura, XOR; prática de cálculo conferida com o motor); [x] Cap. 3 (16 fichas em content/data/geomancy-figures.json, bloco `figuresheet`, enciclopédia `#/figures`, 5 aulas, 40 questões, prática de reconhecimento); [x] Cap. 4 (planetas, signos e regentes, elementos, polaridade, temperamento, comparação de tradições; ferramentas em geomancy-tools.js); [x] Cap. 5 (preparação, pontos, sementes, digital, quatro Mães; gerador `#/mothers`); [x] Cap. 6 (escudo geomântico: Filhas, Sobrinhas, Testemunhas, Juiz, Reconciliador; visão interativa `#/shield`); [x] Cap. 7 (operações: paridade, combinação, XOR, verificação; `#/xor`); [x] Cap. 8 (as doze casas: assuntos, oposição, trígono, síntese de estudo; `#/houses`); [x] Cap. 9 (mapa das casas: construção, leitura, angularidade, significadores, repetições; `#/chart`); [x] Cap. 10 (interpretação: Mães, Testemunhas, Juiz, casas, cinco métodos, erros comuns; `#/reading`); [ ] Cap. 11–13; [ ] ferramentas (enciclopédia das 16 figuras, laboratório de figura, gerador de escudo, mapa das 12 casas, laboratório de XOR, diário geomântico).
- [x] Cap. 11 (técnicas avançadas), Cap. 12 (estudos de caso e diário), Cap. 13 (ética, revisão e laboratório final).
- Próximo: M9 — Runas.

## Fila de disciplinas (após Geomancia)
1. M9 — Runas (`Downloads/estrutura_curricular_runas.md`)
2. M10 — Quiromancia (`Downloads/estrutura_curricular_quiromancia.md`)
3. M11 — Bibliomancia (`Downloads/estrutura_curricular_bibliomancia.md`)
4. M12 — Goécia (`docs/goecia-spec.md`; 14 capítulos, 4 módulos, 72 espíritos da Ars Goetia; estudo histórico, textual e simbólico, sem instruções operacionais de evocação)

## Kimbanda (branch feat/kimbanda) — **Em andamento (Cap. 1–2 prontos)**
- [x] Curso `content/courses/kimbanda.json` e trilha IV; Cap. 1 (origens e fundamentos) e Cap. 2 (entidades, terreiro e rituais).
- [ ] Cap. 3 (intolerância, direitos e respeito), Cap. 4 (cantos, pontos e cultura material), Cap. 5 (revisão e avaliação final).

## Goécia (branch feat/goecia) — **Concluída em conteúdo (Cap. 1–14 prontos); citações bibliográficas por conferir**
- [x] Curso `goetia` com 14 capítulos; Cap. 1 a 3 (Módulo I — História e fundamentos).
- [x] Módulo II (Cap. 4 a 7): cosmologia, hierarquia, catálogo dos 72 (`#/goetia-spirits`) e selos. Falta conferir os dados do catálogo nas edições.
- [x] Módulo III (Cap. 8 a 11): instrumentos, estrutura, fórmulas e interpretações, em chave histórica.
- [x] Módulo IV (Cap. 12 a 14): correspondências, recepção moderna, ética, revisão e avaliação final.
- [x] Catálogo dos 72 conferido contra Mathers (1904) e Sloane 3825; 4 erros de legiões corrigidos.
- [ ] Conferir citações bibliográficas dos Cap. 8 a 14 e a Pseudomonarchia de Weyer.

## Runas (branch feat/runas) — **Cursos completos (14 capítulos); faltam ferramentas**
- [x] Curso `runes` com 14 capítulos; Módulo I (Cap. 1 a 3).
- [x] Módulo II (Cap. 4 a 7) e enciclopédia das 24 runas (`#/runes`).
- [x] Módulo III (Cap. 8 a 12).
- [x] Módulo IV (Cap. 13 e 14) e decodificador de runas (`#/runes-decoder`).
- [ ] Ferramentas restantes: construtor de bindrunes, diário rúnico e laboratório de consulta com correção automática.
- [ ] Conferir datas e citações do Módulo I em fontes.

## Quiromancia (branch feat/quiromancia) — **Em andamento (Cap. 1–12 prontos)**
- [x] Curso `palmistry` com 14 capítulos; Módulo I (Cap. 1 a 3).
- [x] Módulo II (Cap. 4 a 7) e enciclopédia da mão (`#/palmistry`).
- [x] Módulo III (Cap. 8 a 12); enciclopédia com 42 verbetes (linhas secundárias e marcas).
- [ ] Módulo IV (Cap. 13 e 14): laboratório, ética e avaliação final.
- [ ] Ferramentas restantes: atlas visual da mão, construtor de mapas palmares, laboratório de leitura e diário (a enciclopédia e o comparador de verbetes estão prontos).
- [ ] Conferir dados históricos e anatômicos do Módulo I.
