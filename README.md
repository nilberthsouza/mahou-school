# Mahou School — Institute of Occult Studies

Escola digital de ocultismo e esoterismo: trilhas, disciplinas, capítulos, aulas, exercícios e avaliações.

**Site: https://nilberthsouza.github.io/mahou-school/**
Site estático publicado no GitHub Pages, sem backend, sem login e sem serviços pagos; todo o progresso fica no navegador (LocalStorage).

Cada tema distingue **fato histórico documentado**, **doutrina de uma tradição**, **interpretação esotérica**, **prática contemporânea** e **alegação sem comprovação científica**. Crenças sobrenaturais não são tratadas como fato demonstrado, e nenhuma leitura substitui orientação médica, jurídica, financeira ou psicológica.

## Estado atual

| Disciplina | Situação |
|---|---|
| **Tarot — Fundamentos e Prática Interpretativa** | Capítulos 1 a 4 completos (aulas, 40 questões e prática em cada um) + 78 cartas + fichas dos 22 Arcanos Maiores. Capítulos 5 a 12 em desenvolvimento. |
| **I Ching — O Livro das Mutações** | **Curso completo, 14 capítulos**: história, filosofia, matemática, trigramas, os 64 hexagramas, linhas, Dez Asas, métodos de consulta, transformação, relações, interpretação, escolas, prática avançada e ética, com o Laboratório de Consulta e Interpretação como prova final. Ferramentas: enciclopédia com filtros, construtor, comparador, simuladores de moedas e varetas e diário de consultas. |
| **Geomancia — A Ciência das Figuras** | Curso completo, 13 capítulos: história, matemática, as 16 figuras, correspondências astrológicas, métodos de geração, escudo geomântico, operações (XOR), as doze casas e o mapa das casas, interpretação, técnicas avançadas, estudos de caso, ética e laboratório final. Ferramentas: enciclopédia das 16 figuras, gerador das quatro Mães, escudo interativo, laboratório de combinação, guia das doze casas e mapa das casas. Capítulos 10 a 13 em desenvolvimento. |
| Demais disciplinas | Planejadas (aparecem como "Em breve"). |

## Capturas de tela

### Visão geral

| Dashboard com o progresso | Biblioteca: trilha de Sistemas Divinatórios |
|---|---|
| ![Dashboard com trilhas, capítulos concluídos, avaliações aprovadas e a próxima etapa](docs/img/dashboard-progresso.jpg) | ![Trilha de Sistemas Divinatórios](docs/img/biblioteca-trilha-divinatoria.jpg) |

### Geomancia

| Capítulos com aulas, provas e progresso | Aula com o escudo geomântico |
|---|---|
| ![Capítulos da Geomancia concluídos, com provas teórica e prática e quiz de revisão](docs/img/geomancia-disciplina.jpg) | ![Aula sobre a estrutura do escudo, com tabela de grupos e origens](docs/img/geomancia-aula-escudo.jpg) |

| As 16 figuras | Ficha de figura (Puer) |
|---|---|
| ![Enciclopédia com as 16 figuras geomânticas, desenhadas em pontos, com planeta](docs/img/geomancia-figuras.jpg) | ![Ficha da figura Puer com estrutura, palavras-chave e correspondências rotuladas como doutrina](docs/img/geomancia-ficha-puer.jpg) |

| Gerador das quatro Mães | Laboratório de combinação (XOR) |
|---|---|
| ![As quatro Mães geradas por pontos em papel, com a contagem de cada linha](docs/img/geomancia-maes.jpg) | ![Combinação de Puer com Via linha a linha, dando Albus](docs/img/geomancia-combinacao.jpg) |

| Escudo geomântico (16 posições) | As doze casas |
|---|---|
| ![Escudo com Mães, Filhas, Sobrinhas, Testemunhas, Juiz e Reconciliador, com uma posição selecionada](docs/img/geomancia-escudo.jpg) | ![Cartas das casas e síntese de estudo de uma figura em uma casa](docs/img/geomancia-casas.jpg) |

| Mapa das casas com significadores |
|---|
| ![Mapa das doze casas, com casas angulares, sucedentes e cadentes e a leitura da Casa X](docs/img/geomancia-mapa-casas.jpg) |

### Tarot

| Dashboard | Página da disciplina |
|---|---|
| ![Dashboard com progresso do Tarot](docs/img/tarot-dashboard.jpg) | ![Capítulos do Tarot com provas e progresso](docs/img/tarot-disciplina.jpg) |

| Ficha de carta (A Estrela) |
|---|
| ![Ficha da carta A Estrela com selos de interpretação](docs/img/tarot-ficha-estrela.jpg) |

### I Ching

| Ficha de hexagrama (11, A Paz) | Simulador de moedas |
|---|---|
| ![Ficha do hexagrama 11, A Paz, com estrutura, julgamento e imagem](docs/img/iching-hexagrama-paz.jpg) | ![Simulador de três moedas com as seis linhas lançadas e o hexagrama construído](docs/img/iching-simulador.jpg) |

| Comparador de hexagramas | Diário de consultas |
|---|---|
| ![Comparador do hexagrama 11 com o resultante, o nuclear, o invertido e o complementar](docs/img/iching-comparador.jpg) | ![Diário de consultas com uma entrada salva no navegador](docs/img/iching-diario.jpg) |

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

- `js/core/`: regras puras, sem DOM (progressão, notas, armazenamento, sorteio, validação de conteúdo e motores do I Ching e da Geomancia).
- `js/app.js` e `js/ui/`: interface, sem regras de negócio.
- `content/`: trilhas, disciplinas, aulas, questões, provas práticas e dados em JSON.
- `tests/`: testes automatizados (`node --test`).
- Documentos de projeto: `Business_rules.md`, `UI_specs.md`, `Architecture.md`, `Content_standards.md`, `Acceptance_tests.md`, `Features.md`, `Implementation_plan.md` e `Log.md`.

## Regras de avaliação

Cada capítulo exige prova teórica (40 questões de múltipla escolha, 5 alternativas) e prova prática, ambas com nota mínima de 70%, para liberar o capítulo seguinte. As tentativas são ilimitadas e todas ficam no histórico. Sem servidor, não há certificação formal nem proteção contra edição local das notas; exporte backups em Configurações.
