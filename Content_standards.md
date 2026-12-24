# Content_standards.md — Padrões de conteúdo didático

## 1. Organização de uma aula
Ordem recomendada: objetivos → contexto histórico → fundamentação teórica → vocabulário → conteúdo principal → exemplos explicados → exercícios. Cada aula tem objetivo mensurável e 10–25 minutos de leitura.

## 2. Distinção epistêmica (obrigatória)
Todo bloco `note` declara um `kind`:
| kind | Significado |
|---|---|
| `fact` | Fato histórico documentado (com fonte ou época verificável) |
| `doctrine` | O que uma tradição/escola ensina (atribuir: "Para a Golden Dawn…") |
| `interpretation` | Leitura simbólica/esotérica posterior |
| `practice` | Prática contemporânea |
| `claim` | Alegação sem comprovação científica ou histórica |
Crenças sobrenaturais nunca são narradas como fato. Origem lendária (ex.: "Tarot egípcio") é apresentada como `claim`, com a evidência contrária.

## 3. Fontes e qualidade
Preferir: fontes primárias (baralhos, manuscritos, tratados) e acadêmicas (Dummett, Decker, Depaulis, Kaplan, Place, Greer) a divulgação. Datas incertas usam "c." e intervalo. Atribuições debatidas dizem que são debatidas. Sem inventar citações; sem afirmar o que não se pode sustentar.

## 4. Terminologia
Português do Brasil. Termo original entre parênteses na primeira ocorrência (ex.: *trionfi*). Glossário por capítulo. Nomes de cartas seguem o padrão do `tarot-cards.json`; variações por escola (Justiça/Ajuste) são explicitadas.

## 5. Exercícios
Tipos: `mcq`, `match`, `order`, `flashcards`. Cada exercício tem feedback explicativo e testa um objetivo de aprendizagem. Exercícios obrigatórios têm resposta objetiva inequívoca.

## 6. Provas
- **Teórica:** banco ≥ 40 questões por capítulo, 5 alternativas, 1 correta, explicação obrigatória, ids únicos, posição da correta variada, distratores plausíveis, sem "todas as anteriores", sem pegadinhas lexicais.
- **Prática `classify`:** afirmações a classificar nas categorias da seção 2.
- **Prática `reading`:** cenário, posições, rubrica fixa (RB-13), termos de contexto e notas de referência elaboradas antes da correção. Não exige interpretação única.

## 7. Revisão
Checklist antes de marcar um capítulo como `ready`: aulas completas; ≥40 questões validadas por `content-validate`; prática definida; fatos conferidos; categorias epistêmicas aplicadas; sem texto-placeholder.
