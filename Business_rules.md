# Business_rules.md — Regras de negócio (fonte única)

Constantes ficam em `js/core/rules.js`. Nenhuma regra abaixo pode ser reimplementada na UI: a UI chama `progression.js` / `grading.js`.

## 1. Constantes
| Constante | Valor |
|---|---|
| PASS_SCORE | 70 (nota mínima em cada avaliação) |
| THEORY_QUESTIONS | 40 por prova teórica |
| OPTIONS_PER_QUESTION | 5 (uma correta) |
| QUIZ_QUESTIONS | 10 por quiz de revisão |
| PENDING_BAND | 50–69 na prova prática de rubrica = "pendente" |
| SCHEMA_VERSION | 1 |

## 2. Estados e progressão
- **RB-01** Estados de capítulo: `locked`, `in_progress`, `completed`.
- **RB-02** O 1º capítulo de uma disciplina desbloqueada está `in_progress` desde o início.
- **RB-03** O capítulo N+1 só deixa de estar `locked` quando o capítulo N está `completed`.
- **RB-04** Capítulo `completed` ⇔ todas as aulas obrigatórias concluídas **e** prova teórica aprovada **e** prova prática aprovada.
- **RB-05** Provas só ficam disponíveis com todas as aulas obrigatórias concluídas.
- **RB-06** Uma aula só pode ser concluída se todos os exercícios obrigatórios dela estiverem resolvidos corretamente.
- **RB-07** Capítulo com `status: "planned"` no JSON permanece `locked` (motivo: "em desenvolvimento"). Nunca se exibe conteúdo fictício como disciplina completa.
- **RB-08** Disciplina só desbloqueia se todas as `prerequisites` (ids de disciplinas) estiverem concluídas. Disciplina `planned` aparece na Biblioteca como "Em breve" e não abre.
- **RB-09** Disciplina concluída = todos os capítulos `completed`; gera certificado interno (sem valor acadêmico).

## 3. Avaliações
- **RB-10** Nota = `round(acertos / total * 100)`. Aprovação: nota ≥ 70.
- **RB-11** Prova teórica: 40 questões sorteadas do banco do capítulo (banco ≥ 40, validado em teste); ordem das questões e das alternativas embaralhada por tentativa. Questão em branco conta como erro.
- **RB-12** Prova prática tem dois formatos: `classify` (objetiva, mesma correção da teórica) e `reading` (simulação de tiragem corrigida por rubrica).
- **RB-13** Rubrica `reading` (pesos): Identificação dos significados 20, Interpretação contextual 25, Relação entre cartas 25, Coerência da narrativa 20, Síntese final 10. Correção por critérios objetivos (vocabulário simbólico do sistema, termos de contexto, relações entre cartas, conectivos, extensão). Não há IA. Limitação conhecida: texto "recheado" de palavras-chave pode pontuar; por isso existe o estado pendente.
- **RB-14** Resultado `reading`: ≥70 `passed`; 50–69 `pending` (sem segurança suficiente; mostra resposta de referência; **não** conta como aprovação); <50 ou menos de 60 palavras `failed`.
- **RB-15** Tentativas ilimitadas; **todas** são registradas (nota, status, data, detalhe).
- **RB-16** A aprovação vale pelo **melhor** resultado: reprovação posterior não revoga aprovação anterior.
- **RB-17** Quiz de revisão: 10 questões com feedback imediato, registrado como tentativa `quiz`; não bloqueia progressão.

## 4. Persistência
- **RB-20** Tudo em `localStorage`, chave `mahou-school:state`, JSON com `schemaVersion`.
- **RB-21** Ao carregar, o estado é migrado em cadeia (`migrations[n]` leva n→n+1). Versão futura desconhecida é recusada sem sobrescrever.
- **RB-22** JSON ilegível/inválido: cópia preservada em `mahou-school:corrupt:<timestamp>`, estado novo criado, usuário avisado.
- **RB-23** Exportar gera `{app, exportedAt, schemaVersion, data}`. Importar valida, migra e **exige confirmação** antes de sobrescrever.
- **RB-24** Aviso permanente: limpar dados do navegador apaga o progresso; exporte backups.
- **RB-25** Não se armazenam dados sensíveis; o perfil é apenas um apelido opcional.

## 5. Integridade
- **RB-30** Sem backend: o sistema **não** oferece certificação formal nem proteção contra edição local de notas. Provas servem à progressão pessoal.
