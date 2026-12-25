# Mahou School — Institute of Occult Studies

Escola digital de ocultismo e esoterismo: trilhas, disciplinas, capítulos, aulas, exercícios e avaliações.
Site estático (GitHub Pages), sem backend, sem login e sem serviços pagos; todo o progresso fica no navegador (LocalStorage).

Cada tema distingue **fato histórico documentado**, **doutrina de uma tradição**, **interpretação esotérica**, **prática contemporânea** e **alegação sem comprovação científica**. Crenças sobrenaturais não são tratadas como fato demonstrado, e nenhuma leitura substitui orientação médica, jurídica, financeira ou psicológica.

## Estado atual

| Disciplina | Situação |
|---|---|
| **Tarot — Fundamentos e Prática Interpretativa** | Capítulos 1 a 4 completos (aulas, 40 questões e prática em cada um) + 78 cartas + fichas dos 22 Arcanos Maiores. Capítulos 5 a 12 em desenvolvimento. |
| **I Ching — O Livro das Mutações** | Em construção: Cap. 1–14 de 14 disponíveis (história, filosofia, matemática, os oito trigramas, os 64 hexagramas com uma página para cada, as seis linhas, as Dez Asas e os métodos de consulta, com um simulador de moedas e varetas, a transformação de hexagramas mutáveis, as relações e sequências entre hexagramas, os métodos de interpretação de consultas completas, as escolas e tradições interpretativas, a prática avançada com estudos de caso e diário de consultas, e a ética, os limites da consulta e as avaliações finais, com o Laboratório de Consulta e Interpretação); ferramentas próprias: enciclopédia dos 64 hexagramas com filtros, construtor, comparador, simuladores de moedas e varetas e diário de consultas (salvo só no navegador); motor de trigramas, hexagramas, moedas e varetas testado. Demais capítulos em planejamento. |
| Geomancia e demais disciplinas | Planejadas (aparecem como "Em breve"). |

## Capturas de tela

### Tarot

| Dashboard | Biblioteca |
|---|---|
| ![Dashboard com progresso do Tarot](docs/img/tarot-dashboard.jpg) | ![Trilha de Sistemas Divinatórios](docs/img/biblioteca-trilha-divinatoria.jpg) |

| Página da disciplina | Ficha de carta (A Estrela) |
|---|---|
| ![Capítulos do Tarot com provas e progresso](docs/img/tarot-disciplina.jpg) | ![Ficha da carta A Estrela com selos de interpretação](docs/img/tarot-ficha-estrela.jpg) |

### I Ching

| Ficha de hexagrama (11, A Paz) | Simulador de moedas |
|---|---|
| ![Ficha do hexagrama 11, A Paz, com estrutura, julgamento e imagem](docs/img/iching-hexagrama-paz.jpg) | ![Simulador de três moedas com as seis linhas lançadas e o hexagrama construído](docs/img/iching-simulador.jpg) |

| Comparador de hexagramas | Diário de consultas |
|---|---|
| ![Comparador do hexagrama 11 com o resultante, o nuclear, o invertido e o complementar](docs/img/iching-comparador.jpg) | ![Diário de consultas com uma entrada salva no navegador](docs/img/iching-diario.jpg) |

Fora dos prints: os 14 capítulos do curso, com o Laboratório de Consulta e Interpretação como prova prática final, e as páginas dos oito trigramas e do construtor de hexagramas.

## Como rodar

Requer Node.js. O conteúdo é carregado por `fetch`, então é preciso um servidor local (não funciona abrindo o arquivo direto).

```powershell
npm run serve
```

Abra `http://localhost:5173`. Para rodar os testes:

```powershell
npm test
```

## Estrutura

- `js/core/`: regras puras, sem DOM (progressão, notas, armazenamento, sorteio, validação de conteúdo e motor do I Ching).
- `js/app.js` e `js/ui/`: interface, sem regras de negócio.
- `content/`: trilhas, disciplinas, aulas, questões, provas práticas e dados em JSON.
- `tests/`: testes automatizados (`node --test`).
- Documentos de projeto: `Business_rules.md`, `UI_specs.md`, `Architecture.md`, `Content_standards.md`, `Acceptance_tests.md`, `Features.md`, `Implementation_plan.md` e `Log.md`.

## Regras de avaliação

Cada capítulo exige prova teórica (40 questões de múltipla escolha, 5 alternativas) e prova prática, ambas com nota mínima de 70%, para liberar o capítulo seguinte. As tentativas são ilimitadas e todas ficam no histórico. Sem servidor, não há certificação formal nem proteção contra edição local das notas; exporte backups em Configurações.
