# CLAUDE.md — Mahou School

## Projeto
Escola digital de ocultismo (trilhas → disciplinas → capítulos → aulas → exercícios → avaliações).
Estática, hospedada no GitHub Pages, dados 100% locais. Primeira disciplina: Tarot. A plataforma comporta dezenas de disciplinas.

## Stack
HTML5, CSS3, JavaScript ES Modules, JSON de conteúdo, LocalStorage. Sem backend, login, build, IA ou serviços pagos.

## Arquitetura (ver Architecture.md)
- `js/core/*` puro (sem DOM): rules, rng, storage, progression, grading, content-validate.
- `js/app.js` + `js/ui/*`: UI, sem regras de negócio.
- `content/*`: tracks, courses, lessons, questions, practical-exams, data.
- `tests/*.test.mjs`: `npm test`. Servir localmente: `npm run serve` (fetch não funciona em file://).

## Regras de desenvolvimento
1. Testes antes do código; sem teste não está concluído.
2. Regras de negócio só em `js/core` e em Business_rules.md; nunca duplicar na UI.
3. Conteúdo curricular fica em JSON, nunca na lógica de apresentação.
4. Sem conteúdo fictício simulando disciplina completa: capítulo sem conteúdo = `planned`.
5. Distinguir fato histórico, doutrina, interpretação, prática e alegação (Content_standards.md).
6. Não tratar crenças sobrenaturais como fato científico.
7. Mobile funcional sempre; acessível por teclado.
8. Atualizar Log.md e Implementation_plan.md a cada etapa; manter este arquivo ≤ 60 linhas.
9. Fora do escopo? Registrar a decisão no Log.md.
10. Nova disciplina: criar JSON em content/ e marcar `ready` na trilha; `npm test` valida o contrato.
11. Git: repositório PÚBLICO (github.com/nilberthsouza/mahou-school), site no GitHub Pages pela branch `main`, sem CI/Actions. NUNCA incluir Claude como autor ou coautor (sem `Co-Authored-By`, sem "Generated with"); commits em nome do usuário.

## Documentos
README.md · Business_rules.md · UI_specs.md · Architecture.md · Content_standards.md · Acceptance_tests.md · Features.md · Implementation_plan.md · Log.md

## Estado
M0–M4 concluídos; M5 em andamento: Tarot Cap. 1–5 completos (gerador das Mães #/mothers) + 78 cartas; Cap. 5–12 `planned`. I Ching: Cap. 1–14 `ready` (curso completo) + ferramentas (filtros, construtor, comparador, diário). 444 testes passando. Fichas dos Maiores: 22 de 22 (completas, dados validados) em content/data/tarot-major-arcana.json.

## Última ação
2026-12-27: Geomancia Cap. 11–13 (#/advanced, #/cases, #/geodiary, laboratório final js/core/geomancy-lab.js); 444 testes. Antes, 2026-12-25: I Ching Cap. 14 completo (ética, limites, revisão e avaliações finais; prática = Laboratório de Consulta e Interpretação, js/core/iching-lab.js e js/ui/labview.js); curso I Ching com os 14 capítulos; branch feat/iching-fundacao. Ferramentas do I Ching prontas (js/core/iching-tools.js, js/ui/toolsview.js, diário persistente em state.diary). Geomancia: motor (js/core/geomancy.js) e Cap. 1–13 completos (curso completo) (16 fichas #/figures, escudo #/shield, combinação #/xor, casas #/houses, mapa #/chart, leitura #/reading) (spec em docs/geomancia-spec.md; disciplina `ready` na trilha, ). Runas: curso completo (14 caps., branch feat/runas, `#/runes`, `#/runes-decoder`); faltam bindrunes e diário. Quiromancia: curso completo (14 caps., branch feat/quiromancia, `#/palmistry`); faltam ferramentas visuais. Bibliomancia retirada do escopo (2026-12-30).
