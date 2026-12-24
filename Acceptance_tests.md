# Acceptance_tests.md

Automáticos = `npm test` (Node ≥ 20, `node --test`). Manuais = checklist no navegador.

## Navegação
- **AT-NAV-01** (M) Todas as rotas abrem sem erro de console: dashboard, biblioteca, disciplina, aula, prova, histórico, configurações.
- **AT-NAV-02** (M) Navegação completa por teclado, foco visível.
- **AT-NAV-03** (M) Em 375 px nada transborda e o menu é acessível.

## Carregamento de conteúdo
- **AT-CNT-01** (A) 5 trilhas válidas; ids de disciplina únicos.
- **AT-CNT-02** (A) Todo arquivo referenciado por uma disciplina `ready` existe e passa em `content-validate`.
- **AT-CNT-03** (A) `tarot-cards.json` tem 78 cartas: 22 maiores (0–21), 56 menores (4 naipes × 14), ids únicos.
- **AT-CNT-04** (A) Banco de cada capítulo `ready` tem ≥ 40 questões, 5 alternativas, `a` válido, explicação presente.
- **AT-CNT-05** (A) Disciplina `planned` não é abrível.

## Persistência
- **AT-PER-01** (A) Salvar e recarregar devolve o mesmo estado.
- **AT-PER-02** (A) Estado v0/sem versão é migrado para a versão atual sem perder dados.
- **AT-PER-03** (A) JSON corrompido: estado novo, cópia preservada, flag `recovered`.
- **AT-PER-04** (A) Versão futura é recusada sem sobrescrever.
- **AT-PER-05** (M) Concluir aula, fechar e reabrir o navegador: progresso mantido.

## Exportação/importação
- **AT-EXP-01** (A) Export → import reproduz o estado.
- **AT-EXP-02** (A) Import de arquivo inválido retorna erros e não altera o estado.
- **AT-EXP-03** (M) Import exibe modal de confirmação antes de sobrescrever.

## Avaliações e correção
- **AT-EXM-01** (A) Prova teórica monta 40 questões × 5 alternativas, sem repetição.
- **AT-EXM-02** (A) Nota = round(acertos/total·100); em branco = erro.
- **AT-EXM-03** (A) 70 aprova, 69 reprova.
- **AT-EXM-04** (A) Rubrica `reading` soma 100 pontos; resposta vazia reprova; resposta mediana → `pending`; resposta boa aprova.
- **AT-EXM-05** (A) A mesma semente gera a mesma prova (reprodutível).
- **AT-EXM-06** (M) A resposta correta não aparece antes da entrega.
- **AT-EXM-07** (A) Todas as tentativas são gravadas, inclusive reprovações.

## Bloqueios e desbloqueios
- **AT-PRG-01** (A) Cap. 1 `in_progress`; cap. 2 `locked`.
- **AT-PRG-02** (A) Provas indisponíveis enquanto houver aula obrigatória pendente.
- **AT-PRG-03** (A) Só teórica aprovada → capítulo segue `in_progress`; cap. seguinte bloqueado.
- **AT-PRG-04** (A) Teórica e prática aprovadas → `completed`; próximo capítulo desbloqueia.
- **AT-PRG-05** (A) Reprovação posterior não revoga aprovação (melhor resultado).
- **AT-PRG-06** (A) Capítulo `planned` fica `locked` com motivo.
- **AT-PRG-07** (A) Pré-requisito de disciplina não cumprido bloqueia a disciplina.
- **AT-PRG-08** (A) Aula não conclui com exercício obrigatório pendente.
