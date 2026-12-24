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

## Documentos
Business_rules.md · UI_specs.md · Architecture.md · Content_standards.md · Acceptance_tests.md · Features.md · Implementation_plan.md · Log.md

## Estado
M0–M4 concluídos; M5 em andamento: Tarot Cap. 1–3 completos + 78 cartas; Cap. 4–12 `planned`. 38 testes passando.

## Última ação
2026-12-24: Cap. 3 (Escolas e tipos de Tarot) publicado e verificado no navegador. Próximo: Cap. 4 (Arcanos Maiores, 22 fichas).
