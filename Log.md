# Log.md

## 2026-12-24
**Planejamento (M0)** — Criados Business_rules, UI_specs (texto fornecido), Architecture, Content_standards, Features, Acceptance_tests, Implementation_plan e CLAUDE.md antes de qualquer código. Uma gravação de arquivo falhou na primeira tentativa e foi refeita.

**Implementação (M1–M4 + parte do M5)**
- Testes escritos antes do core: storage, progression, grading, content (34 testes, `npm test`, todos passando).
- Core puro em `js/core`: rules, rng, storage (versionado, migração, recuperação, import/export), progression, grading (objetiva + rubrica com estado `pending`), content-validate.
- UI sem framework: dashboard, biblioteca, disciplina, sala de estudos, sala de avaliação, resultado comentado, histórico, conquistas, configurações/backup, laboratório de leitura.
- Conteúdo real: 5 trilhas (todas as disciplinas do escopo; só Tarot `ready`), 78 cartas, Tarot Cap. 1 completo (4 aulas, 7 exercícios, 40 questões, prática `classify` com 12 afirmações), prática `reading` de exemplo (laboratório).
- Verificação manual no navegador: concluir as 4 aulas → teórica 70% aprova → prática 60% reprova (registrada) → prática 100% aprova → Cap. 1 concluído; Cap. 2 segue bloqueado (planned). Progresso persiste após recarregar.

**Problemas** — "Nova tentativa" apontava para a mesma URL e não recarregava; corrigido (`data-retry` → `route()`).

**Decisões** — Item "Trilhas" da sidebar omitido (a Biblioteca já lista as trilhas). Prática do Cap. 1 é `classify` (objetiva). Rubrica `reading` é determinística e pode ser enganada por palavras-chave; por isso existe `pending` (Business_rules RB-13/14). Capítulos sem conteúdo ficam `planned`, nunca fictícios.

**Próximas ações** — Cap. 2–12 do Tarot (aulas, ≥40 questões cada, práticas); fichas das 78 cartas e página de carta; 12 tiragens em SVG + simulador; testes manuais de acessibilidade; publicar no GitHub Pages.

## 2026-12-24 (2) — Capítulo 2: Anatomia do Tarot
- Teste novo antes do conteúdo: a prática do Cap. 2 deve concordar com `tarot-cards.json` (carta citada no enunciado e categoria correta) e capítulos `ready` não podem vir depois de `planned`. Falhou como esperado, depois passou (36 testes).
- Conteúdo: 4 aulas (estrutura de 78 cartas; Maiores e nomes em Marselha/RWS/Thoth; naipes e elementos; corte e classificação), 9 exercícios, 40 questões, prática de classificação de 15 cartas (sorteia 10).
- Revisão de fatos antes de fechar: removida a afirmação de que a estrutura da corte "vem dos baralhos italianos"; reescrita como "baralhos latinos"; corrigida a redação de Magus (Thoth).
- Verificado no navegador: concluir sem exercícios é bloqueado; erro em exercício não resolve; 4 aulas + teórica 100% + prática 100% concluem o Cap. 2; Cap. 3 permanece bloqueado (planned).
- Próximo: Cap. 3 — Escolas e tipos de Tarot.

## 2026-12-24 (3) — Capítulo 3: Escolas e tipos de Tarot
- Teste antes do conteúdo: a prática do Cap. 3 deve cobrir os 5 sistemas e usar as mesmas opções em todos os itens (falhou, depois passou).
- Conteúdo: 5 aulas com a mesma ficha para cada sistema (contexto, autores, estrutura, visual, simbologia, filosofia, diferenças interpretativas, vantagens, limitações): Visconti-Sforza, Marselha, Rider-Waite-Smith, Thoth, contemporâneos + quadro comparativo; 9 exercícios; 40 questões; prática de identificação de sistema (14 itens, sorteia 10).
- Problema 1: o primeiro rascunho tinha 41 questões; a verificação (`assert`) pegou antes de gravar; removida a mais redundante.
- Problema 2: 23 das 40 respostas corretas estavam na alternativa B. Rebalanceado (8 por posição) e criado teste que impede qualquer posição acima de 40% em bancos `ready`. (Na prova a ordem das alternativas já é embaralhada por tentativa.)
- Fato conferido: o Thoth usa a numeração de Marselha (Ajuste VIII, Luxúria XI), ao contrário de Golden Dawn/RWS (Força VIII, Justiça XI). Suavizada a frase sobre Waite "ocultar" doutrina para "segundo comentadores, deixou parte implícita".
- Verificado no navegador: prova bloqueada antes das aulas; teórica 50% reprova e mantém o capítulo em andamento; prática 100% aprova; nova teórica 100% conclui o Cap. 3; Cap. 4 segue bloqueado (planned).
- Próximo: Cap. 4 — Arcanos Maiores (ficha completa das 22 cartas: exige redigir ~22 fichas com 16 campos cada; revisar fatos e diferenciar escolas).

## 2026-12-24 (4) — Git e Cap. 4, fichas 0–7
- Git: repositório local privado (branch `main`), sem remoto e sem CI (o usuário não usa CI). Regra do usuário registrada em CLAUDE.md: nunca incluir Claude como autor/coautor; commits em nome do usuário. Trabalho do Cap. 4 na branch `feat/tarot-ch04-fichas`.
- Decisão de arquitetura: o Cap. 4 só pode ser `ready` com as 22 cartas (regra 4). As fichas entram antes como dados em `content/data/tarot-major-arcana.json`, validados por `tests/major-arcana.test.mjs` (campos exigidos, ordem, referências a cartas existentes, e teste que mantém o Cap. 4 `planned` enquanto faltarem fichas).
- Fichas 0–7 (O Louco a O Carro) com os 16 campos da especificação e a diferenciação Marselha/RWS/Thoth. O campo `notes` declara o que é iconografia, interpretação, doutrina e aplicação.
- Fatos a conferir em fonte impressa antes de publicar o capítulo (escritos de memória, sem acesso a fonte): imagem do Graal no Carro do Thoth; atribuições hebraicas de Crowley (Imperador = Tzaddi).
- Pendente: fichas 8–21; bloco `cardsheet` na UI para renderizar as fichas nas aulas; aulas, 40 questões e prática do Cap. 4.

## 2026-12-24 (5) — Cap. 4, fichas 8–14
- Fichas A Justiça, O Eremita, A Roda da Fortuna, A Força, O Enforcado, A Morte e A Temperança, com os 16 campos e a diferenciação Marselha/RWS/Thoth. 42 testes passando (15 de 22 fichas).
- Consistência com capítulos anteriores: Justiça VIII em Marselha/Thoth (Ajuste) e XI em RWS; Força XI em Marselha/Thoth (Luxúria) e VIII em RWS; Temperança XIIII em muitos baralhos de Marselha.
- Limites jurídico/financeiro: campos de trabalho e finanças da Justiça avisam que não substituem orientação profissional; campo de crescimento da Temperança idem para saúde emocional (antecipa o Cap. 10).
- A conferir em fonte impressa antes de publicar o capítulo: Luxúria do Thoth associada a Babalon e ao Graal; símbolos exatos da Roda (letras T-A-R-O e hebraicas); descrição do Pendu de Marselha (galhos cortados); atribuição de Mem/Água e Nun/Escorpião.

## 2026-12-24 (6) — Cap. 4, fichas 15–21 (conjunto completo)
- Fichas O Diabo, A Torre, A Estrela, A Lua, O Sol, O Julgamento e O Mundo. Os 22 Arcanos Maiores têm ficha com os 16 campos e a diferenciação Marselha/RWS/Thoth. 42 testes passando.
- Cuidados de limite: O Diabo (dependência e endividamento) e A Lua (ansiedade) avisam que a leitura não substitui apoio profissional.
- Consistência: Estrela = Tzaddi (Golden Dawn) e Heh (Thoth), espelhando a ficha do Imperador (Heh na Golden Dawn, Tzaddi no Thoth).
- O Cap. 4 continua `planned`: os dados existem, mas faltam aula(s) que os apresentem, 40 questões e a prática.
- A conferir em fonte impressa antes de publicar: Crowley associa O Diabo ao deus Pan; Éon com Nuit, Hadit e Horus; detalhes das figuras de Marselha (Le Soleil com duas crianças; Le Jugement; Le Monde); letras hebraicas (Ayin, Peh, Tzaddi/Heh, Qoph, Resh, Shin, Tav).
- Próximo: (1) bloco `cardsheet` em js/ui/blocks.js lendo tarot-major-arcana.json; (2) aulas do Cap. 4 (introdução + 3 grupos de cartas); (3) 40 questões e prática; (4) ativar o capítulo.

## 2026-12-24 (7) — Cap. 4, fichas na interface
- TDD: `tests/cardsheet.test.mjs` (9 testes) antes do código. 51 testes passando.
- `js/ui/cardsheet.js` (puro): `renderCardSheet`, `filterCards` (busca sem acento por nome, número ou romano), `roman`. Bloco `cardsheet` em `renderBlocks` recebe `{cards, sheets}`; `validateLessons` rejeita `cardsheet` sem ficha (opção `sheetIds`).
- Rotas novas: `#/cards` (índice com busca) e `#/card/:id` (ficha, anterior/próxima, abas Marselha/RWS/Thoth). Item de menu "Cartas do Tarot". Só as 22 fichas dos Maiores existem; carta sem ficha mostra "Ficha indisponível".
- Cada seção da ficha traz selo epistêmico (descrição / interpretação / doutrina da tradição) e a ficha exibe o aviso de que amor/trabalho/finanças/crescimento não são previsões nem aconselhamento profissional.
- Verificado no navegador: 22 cartas listadas, busca (xiii, zzz), troca de aba de escola, carta inexistente, sem erros de console; 375px sem rolagem horizontal e abas com 44px de altura.
- Decisão: as páginas de carta ficam acessíveis mesmo com o Cap. 4 `planned` (material de consulta, não substitui o capítulo nem conta para progressão). Não simula disciplina completa: o índice declara "22 de 22 Maiores; Menores em capítulos futuros".
- Pendente: aulas do Cap. 4 usando `cardsheet`, 40 questões, prática e ativação do capítulo; teclado/leitor de tela nas abas ainda sem teste dedicado (passe de acessibilidade no M6).

## 2026-12-24 (8) — Cap. 4, aulas
- TDD: `tests/ch04-lessons.test.mjs` (6 testes) antes do conteúdo; 57 testes passando.
- `content/lessons/tarot-chapter-04.json`: l1 Introdução (22 trunfos, numeração por sistema, como ler uma ficha, Jornada do Louco como recurso moderno, alegação sem comprovação), l2 Cartas 0–VII, l3 VIII–XIV, l4 XV–XXI. Cada aula tem objetivos, blocos `cardsheet`, notas fato/doutrina/interpretação/prática/alegação e 4–5 exercícios obrigatórios (match, mcq, order). Cada Maior aparece uma única vez, na ordem certa (teste).
- Decisão: o arquivo de aulas NÃO foi ligado ao capítulo em `tarot.json`, porque o teste "planned não carrega aulas" e a regra 4 exigem que o capítulo só receba aulas ao ser publicado inteiro (aulas + 40 questões + prática). A ligação e o status `ready` ficam para o fim.
- Verificação no navegador: renderização com o mesmo código da UI (8/7/7 fichas, exercícios por aula conforme o arquivo), sem erros de console. O fluxo completo de estudo (concluir aula, desbloqueio) será testado na ativação.
- Cuidados: exercícios de leitura (Enamorados, Justiça, Diabo) reforçam que a carta não prevê, não diagnostica e não substitui profissional.
- A conferir em fonte impressa: Temperança XIIII em baralhos antigos; Thoth: Ajuste, Luxúria, Arte, Éon, Universo; Crowley liga O Diabo a Pan.

## 2026-12-24 (9) — Cap. 4, 40 questões da prova teórica
- TDD: `tests/ch04-questions.test.mjs` (6 testes) antes do banco; 63 testes passando.
- `content/questions/tarot-chapter-04.json`: 40 questões (5 alternativas, explicação em todas), ids t04-01..40. Distribuição: 8 sobre fundamentos (aula 1), 11 sobre cartas 0–VII, 11 sobre VIII–XIV e 10 sobre XV–XXI; os 22 Maiores aparecem ao menos uma vez (teste). Posição da correta: 8/8/8/7/9 (limite do teste: 40%).
- Conteúdo: iconografia RWS, numeração por sistema, nomes de Marselha e Thoth, atribuições da Golden Dawn (marcadas como doutrina) e 4 questões de postura responsável (Morte/luto, Justiça/contrato, Diabo/relacionamento, Lua/ansiedade). Nenhuma correta usa "sempre/nunca/garante" (teste).
- Não ligado ao capítulo (ver decisão da entrada 8). O motor de prova (embaralhamento por tentativa) já existe e é o mesmo dos Caps. 1–3.
- Risco registrado: as questões dependem das mesmas atribuições que as fichas (a conferir em fonte impressa antes de publicar; ver entradas 4–8). Corrigir ficha e questão juntas se algum item mudar.
- Próximo: prática de classificação do Cap. 4 (22 cartas ↔ atributo), depois ligar tudo em `tarot.json`, rodar o fluxo completo no navegador e marcar `ready`.

## 2026-12-24 (10) — Cap. 4, prova prática
- TDD: `tests/ch04-practical.test.mjs` (4 testes) antes do conteúdo; 67 testes passando.
- `content/practical-exams/tarot-chapter-04-classify.json`: kind `classify`, 10 itens por tentativa sorteados de um banco de 20 (nota mínima 70% = 7 acertos). Tipos: 12 por elemento da imagem RWS, 4 por nome no Thoth (Ajuste, Luxúria, Arte, Éon), 4 por atribuição da Golden Dawn (Áries, Aquário, Peixes, Saturno). 16 cartas distintas.
- Cada item guarda `card`, `kind` e `src` (o trecho da ficha em que se baseia). O teste verifica que `src` consta na ficha da carta certa e que NENHUMA alternativa errada também satisfaz o enunciado (evita questões com duas respostas). Prática e fichas ficam, assim, sincronizadas: mudar a ficha sem mudar o item quebra o teste.
- Decisão: a prática oficial deste capítulo é objetiva (classificação). A prática de leitura com rubrica continua no Laboratório; incluí-la como avaliação oficial fica como melhoria futura, para não alterar as regras de aprovação dos Caps. 1–3.
- Próximo: ligar aulas, questões e prática em `tarot.json` (ch04 `ready`), rodar o fluxo completo no navegador (aulas → teórica → prática → desbloqueio do Cap. 5), atualizar a mensagem "Estado atual do currículo" em Sobre e revisar fontes pendentes.

## 2026-12-24 (11) — Cap. 4 ativado
- `tarot.json`: ch04 `ready` com 4 aulas, `questionsFile` e `practicalFile`. `tests/content.test.mjs` agora valida `cardsheet` contra as fichas. Página Sobre passou a calcular "N de 12 capítulos disponíveis" a partir do curso (antes era texto fixo).
- 67 testes passando. Fluxo completo verificado no navegador, sobre o estado do Cap. 3 já concluído: concluir aula bloqueado até resolver os exercícios; resposta errada não resolve; 4 aulas concluídas (4+5+5+5 exercícios); prova teórica de 40 questões (embaralhada, navegação por questão, confirmação de entrega) 100% aprovada; prática 100% aprovada; "Capítulo concluído" registrado no histórico; dashboard 4 de 12 após recarregar; Cap. 5 segue `planned`; sem erros de console.
- Não exercitado desta vez: reprovação na teórica do Cap. 4 (a tentativa de 50% do script não foi entregue por falha do script, não do app). O mesmo motor foi testado com reprovação nos Caps. 1 e 3.
- Pendências de conteúdo antes de divulgar o Cap. 4: conferência em fonte impressa (entradas 4–9). Ficha, aula, questão e prática compartilham as mesmas atribuições; corrigir juntas.
- Próximo marco: Cap. 5 (Arcanos Menores: 56 cartas). Sugere-se dividir por naipe (Paus, Copas, Espadas, Ouros) e criar dados `tarot-minor-arcana.json` com o mesmo método de esquema + testes antes.

## 2026-12-24 (12) — I Ching: fundação, Geomancia na memória, README
- Branch `feat/iching-fundacao` (a partir de main, com o Cap. 4 do Tarot mesclado). Especificação do I Ching recebida do usuário (14 capítulos, 64 hexagramas, provas, ferramentas).
- TDD: `tests/iching.test.mjs` (13), `tests/iching-course.test.mjs` (6). 87 testes passando.
- `js/core/iching.js` (puro): 8 trigramas com símbolos Unicode; sequência King Wen (superior/inferior) validada por propriedade independente (pares 1-2, 3-4… são inversos, ou complementares nos 8 simétricos: 1, 2, 27, 28, 29, 30, 61, 62); `reverse`, `complement`, `nuclear`; binário (linha 1 = bit menos significativo); moedas (cara 3, coroa 2; distribuição 1/8, 3/8, 3/8, 1/8); varetas de milefólio pelo procedimento do Grande Comentário (49 varetas, 3 mudanças por linha; 1ª retira 5 ou 9, 2ª e 3ª retiram 4 ou 8; distribuição 1/16, 5/16, 7/16, 3/16), sem sortear a linha diretamente (exigência 5.4 da especificação); `reading` (original, linhas mutáveis, resultante).
- Erro real encontrado pelo teste: o primeiro sorteio de divisão dos montes enviesava a distribuição (7 saía 28,6% em vez de 31,25%). Corrigido amostrando o espaço que mantém uniformes os restos módulo 4.
- Correção na especificação: o hexagrama 58 (Dui) estava como "O Abismal / Lago", repetindo o 29 (Kan). Usei "O Sereno (Lago)" e registrei a nota no arquivo de dados.
- Decisão de terminologia: "hexagrama oposto" e "complementar" aparecem separados na especificação (Cap. 10), mas muitos autores usam os dois como sinônimos. O motor implementa `complement` (todas as linhas trocadas) e `reverse` (de cabeça para baixo); o Cap. 10 deverá explicar a variação de termos e não criar um terceiro conceito sem fonte.
- Dados: `content/courses/iching.json` (14 capítulos `planned`, sem aulas) e `content/data/iching-hexagrams.json` (nomes de referência). Pinyin sem marcas de tom, a conferir nas páginas de cada hexagrama. A disciplina segue `planned` na trilha até haver o primeiro capítulo `ready`.
- Geomancia: especificação completa guardada na memória do projeto (13 capítulos, escudo, 16 figuras, provas e ferramentas). Ordem decidida pelo usuário: I Ching primeiro.
- README.md criado com prints do Tarot (dashboard, biblioteca, disciplina, ficha de carta) em `docs/img/`. O I Ching não tem interface, então não há print próprio: o README diz isso e aponta o cartão "Em breve" na biblioteca; os prints entram quando houver a primeira tela.
- Próximo: Cap. 1 a 3 do I Ching (aulas, 40 questões, prática) e, em paralelo ao Cap. 4, a primeira tela (construtor de hexagramas e simulador de moedas), que também gera os prints.

## 2026-12-24 (13) — I Ching Cap. 1: História e origens
- TDD: `tests/iching-ch01.test.mjs` (8 testes) escrito antes do conteúdo; 95 testes passando.
- Conteúdo: 4 aulas (Zhouyi e mundo Zhou; Fu Xi, Rei Wen, Duque de Zhou e Confúcio; camadas do texto; I Ching no Ocidente), banco de 40 questões (8 respostas por posição) e prática de classificação (18 afirmações em 5 categorias fixas, 10 por tentativa).
- Rigor: atribuições tradicionais aparecem como "tradição/teria", nunca como fato; as Dez Asas são tratadas como camada posterior; datações com ressalva; sincronicidade de Jung rotulada como alegação sem comprovação. O teste proíbe "Confúcio escreveu as Dez Asas" e "Fu Xi criou".
- Ajuste de teste: a checagem de palavras absolutas (`sempre/nunca/garante/comprova`) usava `\b`, que não reconhece letras acentuadas (casou "comprovação"); trocada por fronteira Unicode.
- Disciplina marcada `ready` na trilha; `tools/build-tracks.mjs` passou a manter o I Ching `ready` ao regerar (antes só o Tarot).
- Verificado no navegador: aulas com exercícios obrigatórios, prova teórica reprovada com 50% e aprovada com 100%, prática 100%, capítulo concluído, Cap. 2 bloqueado, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa as datas e grafias (Analectas 13.22, Lao Naixuan, Shao Yong, Music of Changes, pinyin sem tons) antes de divulgar.
- Próximo: Cap. 2 (fundamentos filosóficos: yin e yang, Dao, Wuxing, Taiji).

## 2026-12-25 (14) — I Ching Cap. 2: Fundamentos filosóficos
- TDD: `tests/iching-ch02.test.mjs` (8 testes) antes do conteúdo; 103 testes passando.
- Conteúdo: 4 aulas (yin e yang; ideia de mudança e os três sentidos de yi; Dao, Qi, Taiji, Wuji e Três Poderes; ser humano, natureza, correspondências e escolas), 40 questões (8 por posição) e prática de classificação de situações em 5 conceitos (polaridade, interdependência, transformação, Taiji, Qi; 18 itens, 10 por tentativa).
- Rigor: yin e yang e as Cinco Fases (Wuxing) são rotulados como camadas posteriores, ausentes do núcleo do Zhouyi (teste exige o aviso); Qi tratado como conceito filosófico, sem medida física; Wuji ligado ao Laozi e a Zhou Dunyi.
- Verificado no navegador: 15 exercícios de aula, teórica 100%, prática 100%, capítulo concluído, Cap. 3 liberado, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa o Guoyu como atestado antigo de yin-yang, a atribuição dos três sentidos de yi a Zheng Xuan, e as datas de Zhou Dunyi.
- Próximo: Cap. 3 (matemática: 2³=8, 2⁶=64, binário, usando o motor já testado).

## 2026-12-25 (15) — I Ching Cap. 3: A matemática e a estrutura
- TDD: `tests/iching-ch03.test.mjs` (9 testes) antes do conteúdo; 112 testes passando.
- Conteúdo: 4 aulas (linhas e trigramas 2³=8; hexagramas 2⁶=64 e trigramas inferior/superior; linhas como bits; sequências King Wen e binária e relação estrutura/significado), 40 questões (8 por posição) e prática de 25 itens (10 por tentativa) identificando trigramas por linhas, binário ou posição em um hexagrama.
- Conferência com o motor: cada item da prática traz `lines` ou `hex`+`part`, e o teste compara a resposta com `trigramOf` e `hexagram` de `js/core/iching.js`; também confere 64 valores binários distintos e exemplos citados (11 = 111000 = 7; 12 = 56; 29 = 18; 3 virado de cabeça para baixo = 4).
- Rigor: a leitura binária é declarada convenção moderna (linha 1 = bit menos significativo) e a ideia de que os antigos usavam binário é rotulada anacrônica; "I Ching é código binário antigo" aparece como alegação sem comprovação; Mawangdui citado como outra ordem de hexagramas.
- Verificado no navegador: 15 exercícios de aula, teórica 100%, prática 100%, capítulo concluído, sem erros no console.
- Pendências de conteúdo: conferir a atribuição da ordem binária a Shao Yong e a convenção de leitura do binário nas fontes impressas.
- Próximo: Cap. 4 (oito trigramas, uma página cada), que pede a primeira tela do I Ching (como as fichas do Tarot) e os dados em JSON.

## 2026-12-25 (16) — I Ching Cap. 4: Os oito trigramas (Bagua)
- TDD: `tests/iching-trigrams.test.mjs` (8 testes: dados, renderização, busca, bloco e validador) e `tests/iching-ch04.test.mjs` (8) antes do conteúdo; 128 testes passando.
- Dados: `content/data/iching-trigrams.json` com 8 fichas (hanzi, pinyin com tons, pronúncia aproximada, linhas, imagem, qualidade, família, animal, parte do corpo, direções Houtian e Xiantian, estação, fase, palavras-chave, simbologia, paráfrase do Daxiang, leitura psicológica, prática). Os testes conferem as linhas e os símbolos com o motor, a regra do Shuogua da família (linha solitária define filho/filha e a ordem de nascimento) e os pares complementares.
- UI: `js/ui/trigramsheet.js` (função pura, no molde de `cardsheet.js`), bloco `trigramsheet` nas aulas (validado por `trigramIds`), rotas `#/trigrams` (busca por nome, pinyin, hanzi ou número) e `#/trigram/:id`, item "Trigramas do I Ching" no menu, linhas desenhadas em CSS (yang na base).
- Conteúdo: 4 aulas com duas fichas cada (Qian e Kun; Zhen e Xun; Kan e Li; Gen e Dui, família e arranjos Xiantian/Houtian), 40 questões (8 por posição) e prática de 28 itens (10 por tentativa) com opções variáveis, conferida contra os dados (valor do campo e distratores).
- Rigor: atribuições do Shuogua separadas das direções e fases (tradições posteriores, variam); ficha traz aviso de que correspondências são classificações simbólicas; arranjo Xiantian atribuído a Fu Xi e Houtian ao Rei Wen como tradição, sem prova; textos do Daxiang são paráfrases.
- Verificado no navegador: lista de 8 com busca (nome sem acento, hanzi, sem resultado), ficha, página inexistente, 375 px sem rolagem horizontal, 14 exercícios de aula (cada aula com 2 fichas), teórica 100%, prática 100%, capítulo concluído, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa os tons de pinyin, os animais e partes do corpo do Shuogua, as direções e estações e as fases de cada trigrama; a pronúncia em português é aproximação.
- Próximo: Cap. 5 (64 hexagramas), em lotes e com ficha própria, reaproveitando `iching-hexagrams.json` e o motor.

## 2026-12-25 (17) — I Ching Cap. 5: Os 64 hexagramas
- TDD: `tests/iching-relations.test.mjs` (3), `tests/iching-hexagram-sheets.test.mjs` (6) e `tests/iching-ch05.test.mjs` (8) antes do conteúdo; 145 testes passando.
- Motor: `pairOf(n)` e `relations(n)` (par, invertido, complementar, nuclear) em `js/core/iching.js`. Estrutura e relações das fichas são calculadas, não escritas à mão.
- Dados: 64 fichas com hanzi, pinyin com tons, tema, julgamento, imagem, simbolismo, leituras filosófica e oracular, orientação, exemplo e exercício. O teste exige que a imagem cite o trigrama superior e o inferior e que os textos não se repitam.
- UI: `js/ui/hexagramsheet.js` (ficha com 17 elementos, selos de natureza do texto, links para trigramas e relações), bloco `hexagramlist` (validado por `hexagramIds`), rotas `#/hexagrams` (busca por número, nome, pinyin ou hanzi) e `#/hexagram/:n` com anterior e próximo, item no menu. Corrigida a grade de `.study` no celular (`minmax(0,1fr)`), que causava rolagem horizontal em aulas com tabela.
- Conteúdo: 8 aulas de 8 hexagramas, 40 questões (8 por posição, campo `check` conferido com o motor) e prática de 28 itens (linhas, trigramas e relações).
- Rigor: julgamentos e imagens são paráfrases; os nomes variam entre traduções; as leituras oracular e filosófica são interpretações; alegações de previsão são rotuladas como sem comprovação.
- Verificado no navegador: lista de 64 e busca (número, nome, hanzi, sem resultado), ficha, página inexistente, 375 px sem rolagem horizontal, 32 exercícios de aula, teórica 100%, prática 100%, capítulo concluído, sem erros no console.
- Pendências de conteúdo: os julgamentos, as imagens, os caracteres e os tons de pinyin foram escritos de memória e precisam ser conferidos em fonte impressa antes de qualquer uso como referência.
- Próximo: Cap. 6 (as seis linhas).

## 2026-12-25 (18) — I Ching Cap. 6: As seis linhas e seus significados
- TDD: `tests/iching-lines.test.mjs` (7), `tests/iching-linesview.test.mjs` (3) e `tests/iching-ch06.test.mjs` (6) antes do conteúdo; 161 testes passando.
- Motor: `lineName` (初九, 九二, ... 上六), `analyzeLines` (posição própria, centralidade, correspondência 1-4, 2-5 e 3-6, contagens) e `changedHexagram` (hexagrama resultante das linhas mutáveis). Os testes conferem, por exemplo, que o 63 tem as seis linhas em posição própria, o 64 nenhuma, e que os 64 hexagramas somam 192 de 384.
- UI: bloco `linesanalysis` (`js/ui/linesview.js`), com tabela por hexagrama (validado por `hexagramIds`); a tabela rola dentro do próprio quadro no celular.
- Conteúdo: 5 aulas (posições e nomes; linhas fixas e mutáveis; posição própria e centralidade; correspondência; textos das linhas e estudos de caso), 40 questões (8 por posição; campo `check` conferido com o motor) e prática de 29 itens (nomes, contagens e linhas mutáveis).
- Decisão: não foram escritos os 384 textos de linha, porque seriam produzidos de memória, com alto risco de erro. O capítulo ensina a estrutura (calculável) e o método de leitura; o único exemplo de texto é a paráfrase do dragão de Qian, rotulada como doutrina da tradição.
- Rigor: referências de posição apresentadas como didáticas, e não universais; critérios de compatibilidade e de vizinhança descritos como variáveis entre escolas; origem dos termos 九 e 六 apresentada como explicação comum, com fontes que variam.
- Verificado no navegador: 5 aulas com 20 exercícios resolvidos, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal na página, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa a explicação de 九 e 六 e a leitura do Qian por posição.
- Próximo: Cap. 7 (as Dez Asas).

## 2026-12-25 (19) — I Ching Cap. 7: As Dez Asas (Shi Yi)
- TDD: `tests/iching-wings.test.mjs` (5) e `tests/iching-ch07.test.mjs` (5) antes do conteúdo; 171 testes passando.
- Dados: `content/data/iching-ten-wings.json` com os 10 segmentos (Tuanzhuan I e II, Xiangzhuan I e II, Xici I e II, Wenyan, Shuogua, Xugua, Zagua): hanzi, pinyin, tema, contexto, conteúdo, conceitos, relação com os hexagramas, autoria, leitura filosófica, exemplo e três pistas de identificação. Os testes conferem os intervalos de hexagramas (1-30 e 31-64 em Tuan e Xiang; 1-2 no Wenyan; 1-64 no Xugua e no Zagua).
- UI: `js/ui/wingsheet.js` e bloco `wingsheet` (validado por `wingIds`), com aviso de autoria e datação em cada ficha. Não há páginas próprias para as asas (decisão de escopo: o conteúdo está nas aulas).
- Conteúdo: 6 aulas (origem, autoria e datação; Tuanzhuan e Xiangzhuan; Xici; Wenyan e Shuogua; Xugua e Zagua; comparação de camadas), 40 questões (8 por posição; 8 com campo `check` conferido com os dados) e prática de 30 itens (10 por tentativa) que associa descrições ao segmento.
- Rigor: atribuição a Confúcio tratada como tradição (Shiji), autoria e datação como questões em aberto, Mawangdui como indício de circulação no início da Han; as fichas são resumos em paráfrase; correspondências do Shuogua rotuladas como classificações simbólicas.
- Verificado no navegador: 6 aulas com 24 exercícios resolvidos e 10 fichas de asas exibidas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa o relato de Sima Qian sobre Confúcio e o Yi, a tradução das quatro virtudes de Qian, os detalhes do Mawangdui e a divisão em capítulos do Xici.
- Próximo: Cap. 8 (métodos de consulta e lançamento).

## 2026-12-25 (20) — I Ching Cap. 8: Métodos de consulta e lançamento
- TDD: `tests/iching-cast.test.mjs` (5), `tests/iching-castview.test.mjs` (3) e `tests/iching-ch08.test.mjs` (6) antes do conteúdo; 185 testes passando.
- Motor: `castCoins`, `castHexagram(rng, 'coins'|'yarrow')` (seis linhas da base ao topo com o rastro de cada lançamento e a leitura), `lineProbabilities` (moedas 1/8, 3/8, 3/8, 1/8; varetas 1/16, 5/16, 7/16, 3/16, conferidas por enumeração e por simulação) e `checkCastRecord` (contagem e faixa de 6 a 9).
- UI: `js/ui/castview.js` e rota `#/cast` (Simulador de consulta): escolha do método, lançamento linha a linha ou das seis, resultado com hexagrama original, linhas mutáveis e resultante, e aviso de que é uma simulação sem valor de previsão. Nada é gravado; o diário de consultas fica para as ferramentas do I Ching.
- Conteúdo: 6 aulas (preparação; três moedas; varetas; outros métodos; construção de hexagramas e simulador; erros e comparação), 40 questões (8 por posição; 22 com campo `check` conferido com o motor) e prática de 32 itens (soma, tipo de linha, original e resultante).
- Rigor: método das varetas apresentado em linhas gerais no Xici, com detalhes de reconstruções posteriores que variam; moedas apresentadas como documentadas em fontes posteriores, com datação variável e convenção de faces que varia; dados e geradores digitais como adaptações modernas; Meihua Yishu com atribuição a Shao Yong debatida; alegações de previsão rotuladas como sem comprovação.
- Verificado no navegador: simulador com os dois métodos (passo a passo, as seis de uma vez, reiniciar), 6 aulas com 24 exercícios, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa a reconstrução das varetas (passos e a vareta de lado), a datação das moedas e as convenções de faces.
- Próximo: Cap. 9 (hexagramas mutáveis e transformação).

## 2026-12-25 (21) — I Ching Cap. 9: Hexagramas mutáveis e transformação
- TDD: `tests/iching-transform.test.mjs` (6), `tests/iching-transformview.test.mjs` (3) e `tests/iching-ch09.test.mjs` (6) antes do conteúdo; 200 testes passando.
- Motor: `transformation(n, posições)` (original, resultante, trigramas novos e quais trigramas mudam), `changingCountWeights` (distribuição binomial sobre 4096: 729, 1458, 1215, 540, 135, 18 e 1, porque a linha é mutável com probabilidade 1/4 nos dois métodos, o que também foi testado por simulação) e `zhuXiRule` (convenção atribuída a Zhu Xi para escolher os textos, de zero a seis linhas mutáveis).
- UI: bloco `transformation` (`js/ui/transformview.js`) mostra original, linhas mutáveis marcadas, resultante e a mudança dos trigramas; validado por `hexagramIds`.
- Conteúdo: 6 aulas (fixas e mutáveis; original e resultante; zero a seis linhas mutáveis; convenções; trigramas novos; estudos de caso), 40 questões (8 por posição; 28 com campo `check` conferido com o motor) e prática de 32 itens (resultante, trigrama novo e convenção).
- Decisão de infraestrutura: `npm test` passou a usar `--test-concurrency=4`, porque com 36 arquivos de teste o Windows falhou ao criar processos (`spawn UNKNOWN`) em uma execução, sem relação com o código.
- Rigor: a convenção atribuída a Zhu Xi é apresentada como uma entre várias, sem regra universal, com a atribuição a conferir em fonte impressa; o caso especial de seis linhas em Qian e Kun é citado apenas de modo geral; alegações de futuro certo são rotuladas como sem comprovação.
- Verificado no navegador: 6 aulas com 24 exercícios e as figuras de transformação, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa as regras atribuídas a Zhu Xi (inclusive qual linha é a principal) e os textos especiais de Qian e Kun para seis linhas mutáveis.
- Próximo: Cap. 10 (relações e estruturas avançadas). A questão do 'hexagrama oposto' (invertido ou complementar) continua em aberto e precisa ser decidida lá.

## 2026-12-25 (22) — I Ching Cap. 10: Relações e estruturas avançadas
- TDD: `tests/iching-structures.test.mjs` (6), `tests/iching-relationview.test.mjs` (3) e `tests/iching-ch10.test.mjs` (6) antes do conteúdo; 215 testes passando.
- Decisão (do usuário): 'hexagrama oposto' é ambíguo nas fontes (às vezes invertido, às vezes complementar). O capítulo usa os dois termos precisos, 'invertido' e 'complementar', e evita 'oposto' sozinho, com uma nota explicando a ambiguidade.
- Motor: `fuxiOrder`/`fuxiPosition` (ordem binária do Céu Anterior, com a linha 1 como bit mais significativo; posições p e 65 − p são complementares), `orbitOf`/`symmetryOrbits` (20 classes por inversão e complemento: 8 de 2 e 12 de 4), `nuclearChain` (todo hexagrama chega a um dos ciclos 1, 2 ou 63-64; 16 nucleares possíveis) e Wu Xing (`TRIGRAM_ELEMENT` conferido com as fichas, ciclos de geração e controle, `wuxingRelation`, `hexagramElements`).
- UI: blocos `relations` e `sequence` (`js/ui/relationview.js`), validados por `content-validate`.
- Conteúdo: 6 aulas (estruturas derivadas; trigramas e posições; sequências; correspondências; combinatória; comparação), 40 questões e prática de 32 itens, todos com campo `check` conferido com o motor. As tabelas de correspondência são geradas das fichas de trigramas.
- Rigor: Céu Anterior atribuído a Shao Yong (ligado a Fu Xi), correspondências de elementos, direções, estações e calendário apresentadas como atribuições que variam entre escolas; Luoshu citado só pela propriedade aritmética (quadrado mágico). Alegações de destino por nuclear ou elementos rotuladas como sem comprovação.
- Verificado no navegador: 6 aulas com 24 exercícios, tabelas de sequência e figuras de relações, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Pendências de conteúdo: conferir em fonte impressa a atribuição do Céu Anterior a Shao Yong, as atribuições de direção e estação das fichas e o esquema de calendário (apenas citado de modo geral).
- Próximo: Cap. 11 (métodos de interpretação).

## 2026-12-25 (23) — I Ching Cap. 11: Métodos de interpretação
- TDD: `tests/iching-consultation.test.mjs` (5) e `tests/iching-ch11.test.mjs` (6) antes do conteúdo; 226 testes passando.
- Motor: `analyzeConsultation(valores)` resume uma consulta (original, linhas mutáveis, resultante, trigramas que mudam, nuclear, elementos, convenção atribuída a Zhu Xi, contagens); `ZHUXI_TEXT` guarda os textos da convenção.
- UI: bloco `consultation` (`js/ui/consultview.js`) mostra valores linha a linha, original, nuclear, resultante e a convenção; perguntas são escapadas; valores inválidos são rejeitados pelo validador.
- Conteúdo: 6 aulas (textual, estrutural, contextual, construção de respostas em sete passos, erros comuns, consultas completas), 40 questões (24 com cálculo conferido pelo motor) e prática de 32 itens, todos com `check`.
- Decisão: o motor calcula só a estrutura. Síntese e orientações são leitura simbólica e ficam em texto, tratadas como hipóteses de reflexão. A aula contextual avisa que a consulta não substitui orientação médica, jurídica, financeira ou psicológica.
- Rigor: nenhum texto de julgamento, imagem ou linha é reproduzido. A ideia de não repetir a mesma pergunta é atribuída de modo geral a comentaristas, com a fonte a conferir.
- Verificado no navegador: 6 aulas com 24 exercícios, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console. Uma lista numerada de valores aparecia com numeração invertida; trocada por lista sem numeração.
- Pendências de conteúdo: conferir em fonte impressa a recomendação de não repetir a pergunta e as funções de julgamento e imagem na tradição.
- Próximo: Cap. 12.

## 2026-12-25 (24) — I Ching Cap. 12: Escolas e tradições interpretativas
- TDD: `tests/iching-schools.test.mjs` (6) e `tests/iching-ch12.test.mjs` (6) antes do conteúdo; 238 testes passando.
- Dados: `content/data/iching-schools.json` com 7 fichas (confucionista, taoista, imagens e números, filosófica, Richard Wilhelm, Carl Gustav Jung, leituras contemporâneas). Cada ficha traz natureza, pergunta ao texto, ênfases, método, figuras, limites e exemplo. Os marcadores e as afirmações de cada escola são únicos entre escolas (testado), o que permite perguntas sem ambiguidade; as questões e a prática citam esses dados e são conferidos com as fichas.
- UI: bloco `schoolsheet` (`js/ui/schoolsheet.js`) com aviso de que o I Ching não possui uma única tradição; validado por `schoolIds`.
- Conteúdo: 6 aulas (confucionista, taoista, Xiangshu, Yili, modernas, comparação de escolas e traduções), 40 questões (26 conferidas com as fichas) e prática de 32 itens de atribuição.
- Rigor: a sincronicidade de Jung é tratada como conceito sem comprovação empírica; a divisão Xiangshu/Yili é apresentada como classificação posterior e simplificadora; exemplos de traduções de termos (zhen, junzi, ji/xiong, li) são ilustrativos e marcados como variáveis.
- Pendências de conteúdo (escritas de memória; conferir em fonte impressa): datas de Wilhelm (1924) e Baynes (1950) e o prefácio de Jung; Wang Bi (século III), Cheng Yi e Zhu Xi (dinastia Song); a inclusão do Yijing nos Cinco Clássicos na era Han; o mestre chinês de Wilhelm (mencionado sem nome); nomes de comentaristas Han da escola Xiangshu (deixados em aberto).
- Observação (não corrigida): com os Cap. 13–14 `planned`, o cartão 'Continuar estudando' do Dashboard mostrou o título do Cap. 14 com o link da última aula visitada (Cap. 12). Verificar a regra do Dashboard para o próximo capítulo quando restam apenas capítulos `planned`.
- Verificado no navegador: 6 aulas com 24 exercícios, fichas e tabelas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console. A sessão foi interrompida durante a checagem mobile, que foi refeita.
- Próximo: Cap. 13.

## 2026-12-25 (25) — I Ching Cap. 13: Prática avançada e estudos de caso
- TDD: `tests/iching-casestudy.test.mjs` (6) e `tests/iching-ch13.test.mjs` (6) antes do conteúdo; 250 testes passando.
- Núcleo: `js/core/diary.js` (`diaryIssues`, `DIARY_ISSUE_TEXT`) verifica sete problemas mecânicos de uma entrada de diário: data, pergunta, método, valores, interpretação inicial, acontecimento posterior sem reflexão crítica e expressões que tratam coincidência como prova de capacidade preditiva (atende ao requisito de que o diário não induza o estudante a ver comprovação em coincidências).
- UI: blocos `casestudy` (nove partes na ordem da especificação, com cálculo pelo motor, convenção de leitura e interpretações comparadas por escola) e `diaryentry` (entrada e análise automática), em `js/ui/casestudy.js`; validados por `content-validate`.
- Conteúdo: 6 aulas (temáticas; estudos de caso; interpretações comparadas; diário; análise de erros; consultas simuladas e sínteses), com 8 estudos de caso (um por tema, moedas e varetas, de 0 a 4 linhas mutáveis), 3 deles com leituras de 2 ou 3 escolas; 40 questões (20 conferidas pelo motor ou pelo diário) e prática de 32 itens.
- Decisão: as interpretações esperadas dos casos descrevem só a estrutura e as imagens dos trigramas das fichas, e remetem à leitura de nome, julgamento e imagem em edição impressa; não há textos tradicionais reproduzidos nem previsões.
- Decisão fora do escopo: o diário aqui é ensinado e verificado (exercícios), mas o registro persistente do estudante (ferramenta de diário no LocalStorage) segue como ferramenta futura da disciplina.
- Pendência de conteúdo: conferir em fonte impressa as ressalvas sobre consulta repetida e sobre os métodos (herdadas dos capítulos anteriores).
- Verificado no navegador: 6 aulas com 24 exercícios, estudos de caso e entradas de diário exibidos, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console. O cartão do Dashboard mostrou o Cap. 13 corretamente; o desvio observado no Cap. 12 (título do Cap. 14) não se repetiu e segue como observação.
- Próximo: Cap. 14 (ética, limites e avaliação final).

## 2026-12-25 (26) — I Ching Cap. 14: Ética, limites e avaliação final (curso completo)
- TDD: `tests/iching-ch14.test.mjs` (7) e `tests/iching-lab.test.mjs` (7) antes do conteúdo; 264 testes passando. Testes de capítulos anteriores ajustados: o "ready sequencial" agora aceita curso sem capítulos `planned`.
- Núcleo: `js/core/iching-lab.js` (`gradeLab`, `LAB_WEIGHTS`) corrige o Laboratório de Consulta e Interpretação com a rubrica da especificação (10/15/15/15/20/15/10). A estrutura (método, hexagrama original, trigramas, linhas mutáveis, resultante) é conferida por `analyzeConsultation` a partir dos valores lançados pelo próprio laboratório; a pergunta, os textos, a relação e a síntese usam critérios verificáveis (nome e trigramas citados, termos de transformação, linguagem de hipótese, ausência de certeza). Aceita interpretações diferentes; abaixo de 60 palavras reprova, nota de 70 ou mais aprova e de 50 a 69 fica pendente (mesmas regras da leitura do Tarot).
- Validação: `validatePractical` ganhou o kind `iching-lab`. UI: `js/ui/labview.js` (formulário em sete etapas e resultado) e `viewIChingLab` em `js/app.js`; só o modo oficial (prova do capítulo).
- Conteúdo: 6 aulas (consentimento e privacidade; responsabilidade interpretativa e limites; medo e dependência; símbolo e evidência; revisão geral; avaliações finais e laboratório); prova teórica final de 40 questões com a distribuição por conteúdo (4/4/5/4/8/3/2/3/3/4) e níveis 12/18/10 (30/45/25), campos `topic` e `level`, 12 questões conferidas pelo motor.
- Decisão: a ética trata consentimento, privacidade (LocalStorage, sem servidor), medo, dependência e limites médicos, jurídicos e financeiros; previsão sobrenatural é descrita como sem comprovação científica. Telefones citados (SAMU 192, CVV 188) são do Brasil.
- Decisão fora do escopo: o laboratório não tem modo livre (sem registro) nem edição da correção por professor; ficam como melhorias. A correção de textos é heurística e pode dar pendência; só um envio com nota 100% foi exercitado no navegador.
- Observação: no Dashboard, depois de concluir os 14 capítulos, o cartão "Continuar estudando" continua aparecendo (com "14 de 14 concluídos") e o botão Continuar leva à última aula visitada; deveria indicar disciplina concluída. Registrado, não corrigido.
- Pendência de conteúdo (a conferir em fonte impressa): Efeito Forer (1948) e termo de Merton para profecia autorrealizável, números de emergência, e fatos herdados dos capítulos anteriores (escolas, Wang Bi, Cheng Yi e Zhu Xi, Shao Yong).
- Verificado no navegador: 6 aulas com 24 exercícios, teórica 100%, laboratório 100% com cliques reais, curso 14 de 14 concluído, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: ferramentas do I Ching (comparador, diário persistente), prints no README, Geomancia.

## 2026-12-25 (27) — Ferramentas próprias do I Ching (spec 5.1 a 5.6)
- TDD: `tests/iching-tools.test.mjs` (6) antes do código; 270 testes passando.
- 5.1 Enciclopédia: `/hexagramas` ganhou filtros por trigrama superior, trigrama inferior e tema, além de número ou nome (`filterHexagramList`). Decisão: a "categoria temática" usa o campo `theme` de cada ficha (texto livre, busca por palavra); não criei uma taxonomia fixa de categorias para não classificar os 64 hexagramas de memória.
- 5.2 Construtor (`#/builder`): seis linhas escolhidas à mão; mostra número, nome, trigramas, estrutura, valor binário, posição King Wen (e par) e Fu Xi (`buildHexagram`).
- 5.3 e 5.4: já existiam no Simulador de consulta (moedas e varetas pelo procedimento de contagem, sem sorteio direto de linhas).
- 5.5 Comparador (`#/compare/N`): original contra resultante (se houver linhas mutáveis), nuclear, invertido e complementar, com linhas e trigramas que mudam destacados (`compareHexagrams`, `comparisonSet`).
- 5.6 Diário (`#/diary`): salvar, editar e excluir consultas em `state.diary` (LocalStorage, entra na exportação de backup); campos de data, pergunta, método, resultado, interpretação, observações posteriores e reflexão. Só falhas estruturais (data, pergunta, método, valores) impedem salvar; os demais problemas de `diaryIssues` viram avisos. Estados antigos sem `diary` continuam válidos (sem mudar `schemaVersion`).
- Decisão fora do escopo: o diário não tem busca nem exportação própria (só o backup geral) e não importa consultas do simulador com um clique.
- Verificado no navegador: filtros, construtor (hexagrama 11), comparador (11 com linhas 2 e 5), diário (salvar, validar, recarregar, editar, excluir), 375 px sem rolagem horizontal. Um erro de console inicial (`trigrams.map`) veio de um dado já indexado por id e foi corrigido antes da verificação final.
- Próximo: prints do I Ching para o README, Geomancia.

## 2026-12-25 (28) — Prints do I Ching no README
- Quatro capturas em `docs/img/` (ficha do hexagrama 11, simulador de moedas, comparador, diário), referenciadas no README no mesmo padrão do Tarot.
- Ajuste visual achado na captura: as linhas do comparador ocupavam a largura toda; passaram a 7rem e a lista de trigramas virou lista vertical.
- Pendência: os prints do Laboratório (prova prática final) e do construtor não foram incluídos; a captura do diário mostra o aviso "Consulta salva".

## 2026-12-25 (29) — Geomancia: fundação (motor e esqueleto)
- A especificação completa foi recuperada do histórico da conversa e guardada em `docs/geomancia-spec.md`.
- TDD: `tests/geomancy.test.mjs` (7) e `tests/geomancy-course.test.mjs` (3) antes do código; 281 testes passando.
- Motor `js/core/geomancy.js`: 16 figuras na ordem da especificação (latim e tradução), convenção do curso (4 linhas de cima para baixo: Fogo, Ar, Água, Terra; 1 ponto = ímpar = 1; 2 pontos = par = 0), `reverseFigure` (de cabeça para baixo), `invertFigure` (linhas trocadas), `combine` (paridade = XOR; Populus é o neutro e toda figura é sua própria inversa), escudo de 16 posições (Filhas por transposição das linhas das Mães, Sobrinhas, Testemunhas, Juiz, Reconciliador = Juiz combinado com a 1ª Mãe), `checkShield` e geração pelo método dos pontos.
- Verificação matemática: o Juiz é sempre uma figura par, uma das 8 (Via, Populus, Fortuna Major, Fortuna Minor, Acquisitio, Amissio, Conjunctio, Carcer); testado nas 65 536 combinações de Mães. Os pares invertidos tradicionais (Laetitia/Tristitia, Caput/Cauda, Fortuna Major/Minor, Acquisitio/Amissio, Puer/Puella, Albus/Rubeus) e as 4 figuras simétricas conferem com a codificação.
- Decisão: a trilha mantém a Geomancia como `planned` até existir um capítulo `ready` (regra 4); o esqueleto fica em `content/courses/geomancy.json`. Correspondências (planeta, signo, elemento) ficam para o Cap. 4 e serão sempre atribuídas a uma tradição.
- Decisão: o Reconciliador usa a regra Juiz + 1ª Mãe; a especificação diz "quando utilizada pela tradição adotada", e o Cap. 6 deverá registrar que nem toda tradição o usa.
- Pendência de conteúdo: a tabela de bits de cada figura foi escrita de memória, validada pelos invariantes acima (pares invertidos, Juiz par), mas deve ser conferida em Skinner ou Greer antes do Cap. 3.
- Próximo: Cap. 1 (história e origens), com a spec em `docs/geomancia-spec.md`.

## 2026-12-25 (30) — Geomancia Cap. 1: História e origens
- TDD: `tests/geomancy-ch01.test.mjs` (8) antes do conteúdo; 289 testes passando.
- 4 aulas (etimologia e feng shui; origens árabes; Europa medieval; Renascimento e ocultismo moderno, com linha do tempo e bibliografia inicial), 16 exercícios (mcq, associação, ordenação), 40 questões (g01-01…g01-40, 8 por posição de resposta) e prática de classificação (21 afirmações, 10 sorteadas, 5 categorias).
- Tratamento de fontes: Idris e Tumtum al-Hindi tratados como atribuição lendária; autoria do tratado atribuído a Agrippa e da Geomantia de Gerard of Cremona marcada como debatida; origem exata e datação do raml como debatidas; relação do raml com o sikidy como sem consenso; geomancia divinatória distinta do feng shui.
- Decisão: a disciplina passa a `ready` na trilha (tools/build-tracks.mjs) porque há capítulo com conteúdo; os capítulos 2–13 seguem `planned`.
- Pendência de conteúdo: conferir em fonte impressa datas e títulos citados (Cattan 1558, Turner 1655, Heydon 1664, Skinner 1980, Greer 2009; Hugh of Santalla e Gerard of Cremona) antes da versão final.
- Verificado no navegador: 4 aulas com exercícios corretos, prova teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: Cap. 2 (fundamentos matemáticos e simbólicos).

## 2026-12-25 (31) — Geomancia Cap. 2: Fundamentos matemáticos e simbólicos
- TDD: `tests/geomancy-ch02.test.mjs` (7) antes do conteúdo; 296 testes passando.
- 4 aulas (pontos, linhas e paridade; representação binária e as 16 figuras; estrutura, de cabeça para baixo, invertida e simétricas; paridade, XOR e combinação), 16 exercícios, 40 questões (g02-01…g02-40; os cálculos das questões e da prática foram gerados com a mesma tabela de bits do motor).
- Prática: 21 itens de cálculo (combinar figuras, código binário, linhas de pontos para figura, total de pontos), 10 sorteados; o teste recalcula cada resposta com `js/core/geomancy.js`.
- Decisão: a notação binária (1 = ímpar, 0 = par; Fogo a Terra) é apresentada como convenção do curso, e não como notação histórica.
- Pendência: a tabela de bits continua a conferir em Skinner ou Greer antes do Cap. 3; os exemplos desta aula usam Via, Populus, Laetitia, Tristitia, Puer, Puella, Carcer, Conjunctio, Amissio, Acquisitio, Albus e Rubeus.
- Verificado no navegador: aulas, teórica 100%, prática 100%, desbloqueio do Cap. 2 pelo Cap. 1, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: Cap. 3 (as 16 figuras).

## 2026-12-25 (32) — Geomancia Cap. 3: as 16 figuras
- TDD: `tests/geomancy-figures.test.mjs` (6) e `tests/geomancy-ch03.test.mjs` (7) antes do código; 308 testes passando.
- Novo: `content/data/geomancy-figures.json` (16 fichas: planeta, signo, elemento, qualidade, movimento, tendência, palavras-chave da especificação, interpretação, contexto), `js/core/geomancy-tools.js` (filtros, elemento do signo, identificação por código e palavra-chave), `js/ui/figuresheet.js` (ficha e desenho em pontos), bloco `figuresheet` nas aulas, enciclopédia `#/figures` (filtros por nome, planeta, elemento e qualidade) e página `#/figure/<id>` com figuras relacionadas (de cabeça para baixo e invertida).
- Fonte das correspondências: síntese enciclopédica da tabela medieval europeia (Wikipedia, "Geomantic figures", que tem aviso de pesquisa original e não cita cada atribuição) e conferência cruzada com a regra do elemento. A tabela é apresentada como doutrina da tradição, com a ressalva de divergências entre autores.
- Conferência da tabela de bits (pendência do Log 29): para as 16 figuras, a linha do elemento (Fogo, Ar, Água, Terra) é ímpar, e as quatro de cada elemento batem com as listas da fonte; Puer (1101, linha de Água passiva) bate com a descrição explícita da fonte. Isso confirma a tabela por consistência, mas ainda não foi comparada com Skinner ou Greer impressos.
- Decisão: Caput Draconis em Sagitário e Cauda Draconis em Virgem, atribuição de Gerard of Cremona segundo a fonte, com aviso de que os autores divergem. A fonte listava o elemento exterior da Cauda como Fogo, o que contradiz o signo Virgem; o curso deriva o elemento do signo e não usa o elemento exterior.
- Decisão: o significado de cada figura em cada uma das 12 casas fica para o Cap. 8 (as casas ainda não foram apresentadas); as fichas trazem tendência e contexto gerais.
- Decisão: Caput Draconis classificada como neutra, favorável para começos (a fonte a chama de figura neutra); Fortuna Minor, Puer, Via, Populus e Conjunctio como neutras; classificações variam entre autores.
- Verificado no navegador: enciclopédia (filtros, ficha, navegação), 5 aulas com 20 exercícios corretos e 16 fichas nas aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: Cap. 4 (correspondências astrológicas).

## 2026-12-25 (33) — Geomancia Cap. 4: Correspondências astrológicas
- TDD: `tests/geomancy-corr.test.mjs` (4) e `tests/geomancy-ch04.test.mjs` (9) antes do conteúdo; 319 testes passando.
- `js/core/geomancy-tools.js`: `signRuler`, `planetNature`, `elementPolarity`, `elementTemperament`, `figuresBySign`, `figuresByPlanet`, `compareTables`.
- Invariante testado: nas 14 figuras planetárias, o planeta é o regente tradicional do signo atribuído; os Nodos (Caput em Sagitário, Cauda em Virgem) dividem o signo com uma figura planetária.
- 4 aulas (planetas e Nodos; signos e regentes; elementos, polaridade, temperamento, direção, velocidade, qualidade e movimento; interpretar e comparar tradições), 16 exercícios, 40 questões, prática de 19 itens conferidos com as ferramentas.
- Decisões de conteúdo: temperamentos e direções dos elementos apresentados como doutrina (teoria dos humores; direções do hermetismo ocidental, que variam); velocidade tratada como leitura de uso, não regra; a tabela do curso é declarada e a regra é citar a tradição usada.
- Pendência: conferir em Skinner, Greer e Agrippa onde exatamente divergem as tabelas (a aula afirma divergência principalmente nos Nodos e em figuras de tendência mista, a partir da fonte enciclopédica).
- Verificado no navegador: 4 aulas com 16 exercícios corretos, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: Cap. 5 (geração das figuras: métodos de consulta).

## 2026-12-25 (34) — Geomancia Cap. 5: Geração das figuras
- TDD: `tests/geomancy-generation.test.mjs` (5), `tests/geomancy-mothersview.test.mjs` (1) e `tests/geomancy-ch05.test.mjs` (8) antes do código; 331 testes passando.
- `js/core/geomancy.js`: `METHODS` (pontos 1–12, sementes 1–16, digital), `castMothersBy` (determinístico com semente; guarda contagens e bits), `mothersFromBits`, `validateMothers`, `validateSetup` (pergunta, consulente, assunto, método). Os três métodos dão as 16 figuras com frequência próxima de 1/16 (12.800 sorteios por método).
- Novo `#/mothers` (Gerador das quatro Mães, com método, semente opcional e verificação) e `js/ui/mothersview.js`.
- Decisão de conteúdo: a aula ensina que o intervalo de contagem das sementes deve ter tantos números ímpares quanto pares (senão há viés), e que repetir a consulta até agradar distorce a leitura; ética completa fica para o Cap. 13.
- 4 aulas, 16 exercícios, 40 questões (12 conversões de contagens em figura) e prática de 16 itens conferida com o motor.
- Verificado no navegador: gerador com os três métodos e semente repetindo o resultado, 4 aulas com exercícios corretos, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros no console.
- Próximo: Cap. 6 (o escudo geomântico).

## 2026-12-25 (35) — Geomancia Cap. 6: O escudo geomântico
- TDD: `tests/geomancy-shieldview.test.mjs` (5), `tests/geomancy-ch06.test.mjs` (7); 343 testes passando.
- `js/core/geomancy.js`: `SHIELD_ORIGIN` (origem e regra de cada uma das 16 posições), `SHIELD_ROWS` (disposição, da direita para a esquerda), `shieldFromIds`, `explainPosition` (explica passo a passo a origem de uma posição).
- Novo `#/shield` (Escudo geomântico: escolher ou gerar as Mães, clicar em uma figura para ver a origem) e `js/ui/shieldview.js`; novo bloco de aula `shield`.
- 5 aulas (estrutura; Filhas; Sobrinhas; Testemunhas, Juiz e Reconciliador; escudo completo), 20 exercícios, 40 questões (21 de cálculo conferidas com o motor), prática de 20 itens.
- Decisão: o Reconciliador (Juiz + 1ª Mãe) é apresentado como opcional, dependente da tradição adotada. A propriedade do Juiz par é ensinada como fato matemático (testada em 65.536 combinações).
- Verificado no navegador: escudo interativo, 5 aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal. Os erros "trigrams.map" do console são antigos.
- Pendente: conferir a regra do Reconciliador e a disposição em Skinner/Greer.
- Próximo: Cap. 7 (operações sobre as figuras).

## 2026-12-25 (36) — Geomancia Cap. 7: As operações geomânticas
- TDD: `tests/geomancy-operations.test.mjs` (8) e `tests/geomancy-ch07.test.mjs` (7); 359 testes passando.
- `js/core/geomancy.js`: `XOR_TABLE`, `PARITY_RULES`, `combineSteps` (passo a passo por linha), `judgeFromWitnesses`, `findShieldErrors` (conferência local: cada posição contra suas origens, erro apontado só onde começa; Juiz ímpar também é erro), `completeShield` (completa o que for calculável e lista o que falta).
- Novo `#/xor` (Laboratório de combinação), `js/ui/xorview.js` e bloco de aula `combine`.
- 5 aulas (paridade; combinação; XOR; verificação; completar e corrigir), 20 exercícios, 40 questões (cálculos conferidos), prática de 20 itens em 4 formatos (combinar, Juiz a partir das Testemunhas, achar a Sobrinha errada, ler o escudo).
- Decisão de conteúdo: um Juiz par é condição necessária, não suficiente (dois erros podem se compensar); XOR é apresentado como vocabulário moderno equivalente às regras de ímpar e par dos tratados.
- Correção: o CLAUDE.md tinha a linha do Tarot alterada por engano no Cap. 6; restaurada.
- Verificado no navegador: laboratório, 5 aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros.
- Próximo: Cap. 8 (as doze casas).

## 2026-12-25 (37) — Geomancia Cap. 8: As doze casas
- TDD: `tests/geomancy-houses.test.mjs` (5) e `tests/geomancy-ch08.test.mjs` (7); 371 testes passando.
- Dados: `content/data/geomancy-houses.json` (12 casas: nome e assuntos da especificação, signo natural, resumo, 2 perguntas-exemplo).
- `js/core/geomancy-tools.js`: `houseOpposite`, `houseTrines`, `houseRelation` (por distância: contígua, sextil, quadratura, trígono, oposição), `findHousesBySubject` (sem acento nem caixa), `readFigureInHouse`.
- Novo `#/houses` (cartas das casas, busca por assunto, figura em casa) e `js/ui/housesheet.js`; bloco de aula `housesheet`.
- 5 aulas (origem e estrutura; casas I–IV; V–VIII; IX–XII; interpretar pela localização), 20 exercícios, 40 questões, prática de 25 itens em 5 formatos conferidos com dados e motor.
- Decisão de conteúdo: o significado de cada figura em cada casa NÃO é apresentado como tabela da tradição, pois os autores divergem; a ferramenta gera uma "síntese de estudo" rotulada, que combina tendência e palavras-chave da figura com os assuntos da casa. Aspectos (oposição, trígono etc.) são vocabulário astrológico emprestado; angulares, sucedentes e cadentes ficam para o Cap. 9.
- Cuidado ético: Casas VI, VIII e XII têm notas contra diagnóstico, previsão de morte e leitura fatalista.
- Casa do assunto deve ser escolhida antes de olhar as figuras (evita viés).
- Pendente: conferir a lista de assuntos por casa em Skinner/Greer.
- Verificado no navegador: `#/houses`, 5 aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros.
- Próximo: Cap. 9 (o mapa das casas).

## 2026-12-27 (38) — Geomancia Cap. 9: O mapa das casas
- TDD: `tests/geomancy-chart.test.mjs` (8) e `tests/geomancy-ch09.test.mjs` (7); 386 testes passando.
- `js/core/geomancy.js`: `HOUSE_POSITIONS`, `houseChart` (Mães nas casas I–IV, Filhas V–VIII, Sobrinhas IX–XII; Testemunhas, Juiz e Reconciliador acompanham o mapa), `houseAngularity`, `repeatedFigures`, `figureRelation` (igual, invertida, reversa, nenhuma), `significators`.
- `js/core/geomancy-tools.js`: `chartTendencies` e `significatorAgreement` (concordam, contradizem, um é neutro).
- Novo `#/chart` (montar ou gerar o mapa, clicar em casa para ler, painel de significadores, tendências e repetições), `js/ui/chartview.js` e bloco de aula `housechart`.
- 5 aulas (construção; leitura casa a casa; relações astrológicas; interpretação aprofundada; montar e comparar), 20 exercícios, 40 questões, prática de 24 itens em 6 formatos, tudo conferido com o motor.
- Decisões: a grade 3×4 é lida da direita para a esquerda, como o escudo, e a numeração é a do quadrado tradicional; angulares, sucedentes e cadentes são doutrina astrológica, não fato; a concordância entre significadores só aponta a tensão, sem decidir. Casa do assunto escolhida antes de olhar as figuras.
- Pendente: conferir em Skinner/Greer a distribuição das figuras nas casas e o uso do Reconciliador.
- Verificado no navegador: mapa interativo, 5 aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros.
- Próximo: Cap. 10 (interpretação).

## 2026-12-27 (39) — Geomancia Cap. 10: Métodos de interpretação
- TDD: `tests/geomancy-reading.test.mjs` (7) e `tests/geomancy-ch10.test.mjs` (7); 400 testes passando.
- `js/core/geomancy-reading.js`: `READING_METHODS` (estrutural, simbólica, astrológica, contextual, temporal), `COMMON_ERRORS` (6 erros com correção), `readMothers`, `readWitnesses`, `readJudge` (coerência: reaparece nas casas ou se relaciona com consulente/assunto; critério de estudo do curso), `interpretConsultation` (pontos de observação, sem previsão; exige pergunta de 8+ caracteres e casa do assunto) e `auditReading` (aponta os seis erros, inclusive linguagem de certeza).
- Nova rota `#/reading` (Leitura da consulta, com conferência da própria leitura), `js/ui/readingview.js` e bloco de aula `reading`. A rota antiga `viewReading` do Tarot foi preservada; a nova função se chama `viewGeoReading`.
- 5 aulas (Mães; Testemunhas; Juiz; casas e cinco métodos; erros comuns), 20 exercícios, 40 questões, prática de 27 itens em 6 formatos, conferidos com o motor.
- Decisões: o "resultado tradicional" do Juiz (resposta global) é apresentado como doutrina, não como previsão; a leitura temporal indica só direção (entrando/saindo/ambos), sem datas; toda leitura gerada traz cuidados (não é previsão, citar tradição, nada de diagnóstico).
- Pendente: conferir em Skinner/Greer o papel tradicional do Juiz e a leitura das Testemunhas (Direita = consulente).
- Verificado no navegador: leitura interativa, 5 aulas, teórica 100%, prática 100%, capítulo concluído, 375 px sem rolagem horizontal, sem erros.
- Próximo: Cap. 11 (técnicas avançadas).

## Decisão: repositório público e GitHub Pages (2026-12-27)
O usuário pediu repositório público e publicação no GitHub Pages. Criado github.com/nilberthsouza/mahou-school; Pages servido da branch `main` (raiz, `.nojekyll`), sem CI nem workflow de Actions. Commits sempre no nome do usuário, sem Claude como autor ou coautor. O e-mail do autor aparece no histórico público. Corrigido o atributo `hidden` (regra CSS global).

## 2026-12-27 (40) — Geomancia Cap. 11: técnicas avançadas e correspondências
- TDD: `tests/geomancy-advanced.test.mjs` (9) e `tests/geomancy-ch11.test.mjs` (7).
- `js/core/geomancy-advanced.js`: cinco perfeições, Via Puncti, testemunhas e Juiz (caso iguais/invertidas), dignidades planetárias, dias, direções, estações. Dados em `content/data/geomancy-advanced.json`. Rota `#/advanced`.
- Decisão: perfeições e Via Puncti são apresentadas como **formulações didáticas do curso**; as fontes divergem. Direções seguem a tabela adotada (Fogo Sul, Água Oeste, Terra Norte, Ar Leste).
- Pendente: conferir em Skinner/Greer as definições de perfeição, a cadeia da Via Puncti, a regra do Reconciliador e as tabelas de dignidades e direções.
- 5 aulas, 20 exercícios, 40 questões, prática de 41 itens. Verificado no navegador (100% nas duas provas).

## 2026-12-27 (41) — Geomancia Cap. 12: estudos de caso e diário geomântico
- TDD: `tests/geomancy-cases.test.mjs` (6) e `tests/geomancy-ch12.test.mjs` (6).
- 8 casos fictícios temáticos (`content/data/geomancy-cases.json`), com as 10 etapas da consulta e comparação de lentes (tradicional, astrológica, simbólica). Bloco de aula `geocase`; rotas `#/cases` e `#/geodiary`; diário persistente em `state.geoDiary` (migração do estado incluída).
- Decisão: os casos são exemplos didáticos fictícios, sem pretensão de previsão; o diário exige reflexão crítica depois do acontecimento (coincidência não prova previsão).
- 5 aulas, 40 questões, prática de 30 itens. Verificado no navegador (diário salvo, lentes, provas 100%).

## 2026-12-27 (42) — Geomancia Cap. 13: ética, limitações, revisão e avaliações finais
- TDD: `tests/geomancy-lab.test.mjs` (10) e `tests/geomancy-ch13.test.mjs` (6); 444 testes passando.
- `js/core/geomancy-lab.js` (`expectedLab`, `gradeGeoLab`) e `js/ui/geolabview.js`: prática = Laboratório de Construção e Interpretação Geomântica (rubrica de 100 pontos: pergunta 10, geração 10, escudo 20, operações 15, mapa 15, interpretação simbólica 15, síntese 15). A parte estrutural é conferida pelo motor; os textos, por critérios de palavras (sem IA). `validatePractical` aceita `kind: 'geomancy-lab'`.
- 5 aulas (ética; limitações; revisão em duas partes; avaliações finais) e 40 questões distribuídas pelos 11 temas da especificação.
- Decisão: a ética é apresentada como recomendação contemporânea de cuidado, não como regra da tradição medieval; reforço de que a leitura não substitui orientação médica, jurídica ou financeira.
- Verificado no navegador: teórica 100%, laboratório entregue pelo modal (94%), disciplina Geomancia com os 13 capítulos, 375 px sem rolagem horizontal, sem erros.
- Disciplina concluída: Geomancia — A Ciência das Figuras. Próximo: Runas (spec em `Downloads/estrutura_curricular_runas.md`).

## 2026-12-27 (44) — Kimbanda: nova disciplina (branch feat/kimbanda)
- Pedido do usuário: criar uma branch sobre Kimbanda explicando o básico da religião, rituais etc. Branch `feat/kimbanda`, criada a partir de `main`.
- Curso `kimbanda` (Trilha IV — Sistemas Contemporâneos), 5 capítulos: Cap. 1 (origens e fundamentos) e Cap. 2 (entidades, terreiro e rituais) `ready`; Cap. 3 (intolerância religiosa, direitos e respeito), Cap. 4 (cantos, pontos e cultura material) e Cap. 5 (revisão e avaliação final) `planned`.
- Cada capítulo pronto: 5 aulas com 4 exercícios, 40 questões e prática de classificação (24 itens) nas cinco naturezas do curso (fato histórico, doutrina, interpretação, prática contemporânea, alegação sem comprovação). Testes: `tests/kimbanda.test.mjs` (5).
- Decisões de abordagem: religião tratada com respeito e rigor histórico, sem tratar crenças como fato científico; descrição de rituais públicos (gira, pontos, oferendas) sem receitas, iniciação ou trabalhos; fundamentos reservados das casas não são divulgados; combate explícito ao estereótipo de "magia do mal" e à identificação de Exu com o diabo cristão. Cita Constituição art. 5º, VI, Lei 7.716/1989 e RE 494.601 (STF, 2019).
- Pendente: revisão por praticantes ou pesquisadores da área (Prandi, Ortiz, Birman e outros) das atribuições de Exus e Pombagiras, da etimologia de pombagira e dos termos de organização do terreiro, que variam entre casas; produzir Cap. 3 a 5.

## 2026-12-27 (43) — Galeria de referência: imagens do Tarot e do I Ching
- Pedido do usuário: buscar no DuckDuckGo imagens da Wikipédia dos baralhos citados no Tarot e de itens do I Ching. As páginas foram localizadas pelo DuckDuckGo e as licenças conferidas na API do Wikimedia Commons antes de baixar.
- 13 imagens em `docs/img/ref/` (3,7 MB): Rider-Waite-Smith (3), Visconti-Sforza (2), Marselha/Conver, Etteilla, tarocchi "de Mantegna", Fuxi, ordem de Fuxi (Legge, 1882), diagrama de Leibniz (1701), seda de Mawangdui e Bagua do Céu Anterior. Todas em domínio público ou CC BY 4.0; metadados (autoria, licença, fonte) em `content/data/reference-images.json`. Nova rota `#/gallery`.
- Decisão: o baralho Thoth (Crowley/Harris, 1969) tem direitos autorais e não foi incluído. A foto das varetas de milefólio (CC BY-SA 4.0) foi evitada por exigir a mesma licença.
- Pendente: o Commons limitou (429) o download do Bagua do Céu Posterior e da sequência do Rei Wen; tentar de novo depois.
- Testes: `tests/reference-images.test.mjs` (2). Verificado no navegador: 13 de 13 imagens carregam.

## 2026-12-29 (45) — Goécia: Módulo I (Cap. 1–3) e imagens (branch feat/goecia)
- Pedido do usuário: implementar a Goécia agora e usar o DuckDuckGo para conseguir imagens. Branch `feat/goecia`, a partir de `main`, em worktree separado.
- Curso `goetia` (Trilha III — Magia Cerimonial) com os 14 capítulos da especificação (`docs/goecia-spec.md`). Cap. 1 (origens históricas), Cap. 2 (Lemegeton e Ars Goetia) e Cap. 3 (fontes e tradições relacionadas, com a atividade de comparar os catálogos) `ready`; Cap. 4 a 14 `planned`.
- Cada capítulo pronto: 5 aulas com 4 exercícios, 40 questões, prática de classificação (24 itens). Testes: `tests/goetia.test.mjs` (6).
- Diretriz: estudo histórico, textual e simbólico. O curso não traz instruções de operação nem de evocação, e os testes barram frases operacionais no texto. Crenças sobrenaturais não são tratadas como fato; cada nota diz se é fato, doutrina, interpretação, prática ou alegação.
- Imagens (DuckDuckGo para localizar as páginas do Commons, licenças conferidas na API): 4 figuras em `docs/img/ref/` (círculo de manuscrito de 1572, tetragrama do mesmo manuscrito, círculo e triângulo da edição de 1904, círculos e selos em cópia da Wellcome). Metadados em `content/data/reference-images-goetia.json`. Deixei de fora duas imagens com licença CC BY-SA (selos da Goetia) e as pranchas do Dictionnaire infernal, que não tratam da Goécia.
- Pendente: Cap. 4 a 14, a enciclopédia dos 72 espíritos (dados a conferir contra Mathers/Peterson e Weyer, sem inventar atributos) e conferir as datas e atribuições do Cap. 1–3 em Kieckhefer, Davies e Klaassen.

## 2026-12-30 (46) — Goécia: Módulo II (Cap. 4–7) e catálogo dos 72 espíritos (branch feat/goecia)
- Cap. 4 (cosmologia goética), Cap. 5 (hierarquia: patentes e legiões), Cap. 6 (catálogo dos 72) e Cap. 7 (selos, nomes e simbolismo) `ready`; Cap. 8 a 14 `planned`. Cada um com 5 aulas, 40 questões e prática de classificação.
- Novo: `content/data/goetia-spirits.json` (72 entradas: nome, variantes, patente, legiões e resumo neutro da atribuição), `js/core/goetia-catalog.js` (filtros puros), rota `#/goetia-spirits` com busca e filtro por patente, testes em `tests/goetia-catalog.test.mjs`. Sem selos reproduzidos, sem fórmulas e sem instruções de operação.
- **Pendente e importante:** os dados do catálogo foram transcritos da memória do editor e NÃO foram conferidos contra Mathers e Crowley (1904), Peterson (2001) e Weyer. Patentes, legiões, variantes de nome e os resumos das atribuições devem ser conferidos entrada por entrada antes de publicar. O arquivo declara isso no campo `source`, e a página mostra o aviso. As questões do Cap. 5 e 6 geradas desses dados herdam a mesma ressalva.
- Decisão: selos não são reproduzidos nem desenhados; as imagens da galeria são figuras de manuscritos e edições com licença livre.

## 2026-12-31 (47) — Goécia: Módulo III (Cap. 8–11) (branch feat/goecia)
- Cap. 8 (instrumentos e espaço ritual), Cap. 9 (estrutura de uma operação), Cap. 10 (orações, conjurações e fórmulas) e Cap. 11 (métodos de evocação e interpretações) `ready`. Cap. 12 a 14 `planned`.
- Decisão de escopo (Content_standards): os quatro capítulos tratam o material como **história, filologia e análise de gênero**. Não trazem fórmulas transcritas, medidas de círculo ou triângulo, ordem de procedimento, preparações recomendadas nem instruções de uso de selos. Os testes barram frases operacionais.
- Cada capítulo: 5 aulas, 40 questões (parte delas gerada das afirmações classificadas) e prática de classificação com 24 itens.
- Referências citadas e a conferir: Kieckhefer (Forbidden Rites, 1998), Davies (Grimoires, 2009), Klaassen (The Transformations of Magic, 2013), Manual de Munique (Clm 849), introdução de Crowley à edição de 1904. Conferir datas e títulos antes de publicar.

## 2026-12-31 (48) — Goécia: Módulo IV (Cap. 12–14) e curso completo (branch feat/goecia)
- Cap. 12 (correspondências e sistemas associados), Cap. 13 (Goécia na magia moderna) e Cap. 14 (laboratório, ética e avaliação final) `ready`. O curso `goetia` fica com os 14 capítulos prontos.
- Prática do Cap. 14: laboratório de classificação (24 afirmações) sobre todo o curso, sem prática operacional. A avaliação final é a prova teórica de 40 questões.
- Decisão: o Cap. 13 inclui cuidado com saúde mental e respeito a crenças; o curso não recomenda práticas nem promete resultados.
- Pendências de conferência (nada foi checado contra as fontes): catálogo dos 72 espíritos; datas e obras citadas (Reuchlin, Liber 777 de 1909, Golden Dawn 1888, Kieckhefer, Davies, Klaassen); a tradição dos 72 nomes (Êxodo 14:19 a 21); usos em cultura popular, citados sem títulos específicos.

## 2026-12-30 (49) — Goécia: conferência do catálogo dos 72 contra as fontes (branch feat/goecia)
- Conferido contra Mathers e Crowley (1904), na transcrição da Wikisource e na lista classificada do sacred-texts.com, e contra a transcrição de Peterson do manuscrito Sloane 3825 (CC BY 4.0).
- Numeração (1 a 72) e nomes: corretos. Patentes: corretas; Ipos (conde e príncipe) e Murmur (duque e conde) seguem o texto da entrada, enquanto a lista classificada de 1904 lhes dá uma patente só.
- **Erros achados e corrigidos (de legiões, vindos da memória):** Bifrons 26 para 6; Ose 3 para 30 (Mathers; o manuscrito Sloane tem 3); Valac 30 para 38; Haures 20 para 36. O Cap. 5 foi regenerado com Ose = 30.
- Grafias: o catálogo mantém os nomes comuns (Gamigin, Bathin, Uvall, Camio, Cimejes) e agora registra as formas de Mathers como variantes (Samigina, Bathim, Vual, Caim, Cimeies). Três atribuições foram ajustadas (Gamigin, Gusion, Balam).
- Divergências entre Mathers e Sloane ficam em `legionsSloane3825`: Marax 36, Focalor 348 (provável erro de cópia), Vine 35, Ose 3, Valac 30 e Belial 80. A página mostra o valor do Sloane sob o de Mathers.
- Limites: Bael (66), Paimon (200) e Gremory (26) foram conferidos só no Sloane, porque a extração automática da transcrição de 1904 não os alcançou. A Pseudomonarchia de Weyer não foi conferida. As datas e obras dos Cap. 8 a 14 (Reuchlin, Liber 777, Kieckhefer, Davies, Klaassen) continuam sem conferência.

## 2026-12-30 (50) — Runas: Módulo I (Cap. 1–3) (branch feat/runas)
- Curso `runes` (Trilha Divinação) com os 14 capítulos da especificação (`Downloads/estrutura_curricular_runas.md`). Cap. 1 (história das runas), Cap. 2 (sistemas rúnicos) e Cap. 3 (mitologia e cosmologia nórdica) `ready`; Cap. 4 a 14 `planned`.
- Cada capítulo pronto: 5 aulas com 4 exercícios, 40 questões, prática de classificação (24 itens). Testes em `tests/runes.test.mjs`.
- Diretriz da especificação aplicada: três camadas (histórica, mitológica/tradicional, esotérica moderna) mapeadas nas cinco categorias da prática; nenhuma correspondência moderna é tratada como histórica, e o Futhark Armanen, a runa em branco (Blum, 1982) e a apropriação nazista de símbolos aparecem com contexto crítico.
- A conferir (escritos de memória, sem checagem em fonte): datas e peças do Cap. 1 (Vimose, Øvre Stabu, Kylver, Vadstena, Rök, Jelling, Bryggen), contagens de runas do Futhorc, estrofes do Hávamál e obras citadas (Birkett, MacLeod e Mees, Düwel, Thorsson, Blum).
- Pendente de módulos seguintes: enciclopédia das 24 runas (dados e fichas), laboratório de consulta, construtor de bindrunes, decodificador de inscrições e diário rúnico.

## 2026-12-30 (51) — Runas: Módulo II (Cap. 4–7) e enciclopédia rúnica
- Cap. 4 (estrutura do Elder Futhark), Cap. 5 (Primeiro Ætt), Cap. 6 (Segundo Ætt) e Cap. 7 (Terceiro Ætt) `ready`; 7 de 14 capítulos prontos. Cap. 5 a 7 são gerados a partir das 24 fichas, com 5 aulas, 40 questões e prática de 28 itens cada.
- `content/data/runes-elder-futhark.json`: 24 fichas (símbolo, nome proto-germânico, transliteração, IPA, significado do nome, nomes do inglês antigo e do nórdico, camadas histórica/mitológica/moderna, aspectos construtivo e destrutivo, consulta e exemplo).
- **Conferido** (2026-12-30, tabela da Wikipédia sobre o Elder Futhark): nomes proto-germânicos, transliteração, valores e significados dos nomes. Perthro marcada como de significado desconhecido; Eihwaz, Kenaz e Algiz com nome incerto.
- **A conferir:** nomes do inglês antigo e nórdico dos poemas rúnicos (escritos de memória), mitologia ligada a Mannus, Ing, Sól, Tyr; todas as colunas `modern`, `constructive`, `destructive`, `consultation` e `example`, que são leituras modernas de manuais e não têm fonte única.
- Nomes dos Ættir (Freyr e Freyja, Hagal, Tyr) tratados como convenção moderna, e não como dado histórico.
- `js/core/runes.js` (filtros, comparação, camadas, sorteio de 1/3/5/9 runas sem invertidas, validação) e rota `#/runes` (Enciclopédia rúnica, com alternância de camadas, comparador e sorteio de estudo). Corrigido na hora um bug em que o filtro 'Todos os Ættir' retornava 0 (valor '0' como texto).
- 472 testes passando (`tests/runes-data.test.mjs`, `tests/runes.test.mjs`).

## 2026-12-30 (52) — Runas: Módulo III (Cap. 8–12)
- Cap. 8 (magia germânica), 9 (correspondências), 10 (métodos de consulta), 11 (interpretação avançada) e 12 (invertidas e sistemas alternativos) `ready`: 12 de 14 capítulos prontos. Cada um com 5 aulas, 40 questões e prática de classificação de 23 itens.
- Postura aplicada: sem tabela universal de correspondências (cada correspondência exige autor, obra e ano); bindrunes de intenção, galdr reconstruído, runas invertidas, runa em branco (Blum, 1982) e Armanen (List) tratados como criações modernas; a Germânia de Tácito (cap. 10) descreve sorteio de varetas sem citar runas; viés de confirmação e efeito Forer ensinados como proteção do consulente; cautela com saúde, finanças, direito e luto.
- Sorteio de estudo da enciclopédia agora mostra o nome da posição (`SPREADS` em `js/core/runes.js`, convenções modernas para 1, 3, 5 e 9 runas).
- **A conferir:** Ljóðatal como Hávamál 146 a 163; MacLeod e Mees (2006) como ano; Tácito, Germânia 10; "merkstave" como termo; classificação de runas simétricas por forma (usei só Gebo, Isa, Ingwaz e Dagaz como exemplos); detalhes sobre o Armanen (18 runas) e o ambiente völkisch.
- 473 testes passando.

## 2026-12-30 (53) — Runas: Módulo IV (Cap. 13–14), curso com 14 capítulos
- Cap. 13 (laboratório de práticas: identificar, transliterar, leitura individual e combinada em camadas, registro e autoavaliação) e Cap. 14 (ética da consulta, responsabilidade e limites, uso político de símbolos rúnicos, natureza das fontes, revisão e avaliação final). Os 14 capítulos estão `ready`.
- A rubrica de 100 pontos da especificação (execução 15, identificação 15, conhecimento simbólico 20, interpretação individual 15, combinada 20, coerência e responsabilidade 15) está descrita nas aulas do Cap. 13 e 14. **Decisão:** a prática avaliada de cada capítulo segue sendo a classificação em cinco categorias (contrato `classify`), e não uma correção automática da leitura; a rubrica serve de autoavaliação guiada. Um laboratório com correção automática, como o do I Ching e o da Geomancia, fica como evolução possível.
- Ferramenta nova: Decodificador de runas (`js/core/runes-decoder.js`, rota `#/runes-decoder`): transliteração didática latim↔Elder Futhark, com th→ᚦ, ng→ᛜ, x→ᚲᛊ; lista letras sem equivalente; não reproduz a ortografia histórica.
- **Pendentes da especificação:** Construtor de bindrunes e Diário rúnico (a aula 5 do Cap. 13 avisa que o diário ainda não existe); laboratório de consulta com correção automática.
- **A conferir** (de memória): emblema da SS com Sowilo em duplicata (nas aulas do Cap. 14), natureza e título das obras citadas, e as marcações de "a conferir" dos módulos anteriores.
- 476 testes passando.

## 2026-12-30 (54) — Quiromancia: Módulo I (Cap. 1–3) (branch feat/quiromancia)
- Curso `palmistry` (Trilha Divinação) com os 14 capítulos da especificação (`Downloads/estrutura_curricular_quiromancia.md`). Cap. 1 (história), Cap. 2 (anatomia básica da mão) e Cap. 3 (preparação para uma leitura, consentimento e privacidade) `ready`; Cap. 4 a 14 `planned`. Cada capítulo pronto: 5 aulas com 4 exercícios, 40 questões e prática de classificação.
- Diretriz da especificação aplicada: três campos separados (anatomia e observação, história e tradição, interpretação esotérica) e limite científico explícito (não há evidência robusta de que linhas prevejam personalidade, saúde ou destino). Na prática de classificação, a primeira categoria passou a se chamar "Fato histórico ou anatômico", para abrigar a camada anatômica.
- Narrativas de origem (Aristóteles, Hermes, ciganos) tratadas como não comprovadas; Benham ("leitura científica") com a nota de que o título não prova validade, como pede a especificação.
- Correção de interface: os exercícios de associação estouravam a largura da tela quando as opções eram longas (`.matchrow` com colunas `minmax(0,1fr)` em `css/app.css`).
- **A conferir** (escrito de memória, sem fonte): Aristóteles (Historia Animalium) e a avaliação sobre a passagem; Cocles (Bartolomeo della Rocca) e a data; d'Arpentigny e Desbarolles; datas de Benham e Cheiro; contagem de 27 ossos e demais dados anatômicos (conferir em livro de anatomia); prega simiesca e relações clínicas.
- Pendente: Módulos II a IV; Atlas interativo, enciclopédia de linhas e marcas, construtor de mapas palmares, comparador de mãos e diário (imagens didáticas precisam de autoria livre).

## 2026-12-30 (55) — Quiromancia: Módulo II (Cap. 4–7) e enciclopédia da mão
- Cap. 4 (formatos de mão), Cap. 5 (dedos e polegar), Cap. 6 (montes da mão) e Cap. 7 (linhas principais) `ready`; 7 de 14 capítulos prontos. Cada um com 5 aulas, 40 questões e prática de classificação de 24 itens.
- `content/data/palmistry-reference.json`: 26 verbetes (6 formatos, 5 dedos, 9 montes, 6 linhas), cada um com observação (onde fica), planeta na tradição, atribuição simbólica e variação entre escolas. `js/core/palmistry.js` (filtros, contagem, comparação, validação) e rota `#/palmistry` (Enciclopédia da mão, com busca, filtro por categoria e comparador).
- Tradição de referência: a clássica de língua inglesa e francesa (d'Arpentigny, Cheiro, Benham). A fonte do arquivo declara que as atribuições não são achados anatômicos nem evidência sobre personalidade, saúde ou destino.
- Notas críticas aplicadas como pede a especificação: a linha da Saúde não permite avaliar condições médicas; a linha da Vida não determina a duração da vida; formatos de mão não são teste psicológico (efeito Forer); nodosidades podem ter causa clínica; comprimento de dedos como tema de pesquisa debatida, sem validar a leitura.
- Bug evitado nos testes: dois verbetes com o mesmo id (monte e linha de Mercúrio); a linha agora é `linha-mercurio`.
- Objetivos das aulas da Quiromancia corrigidos para "anatomia e observação, tradição e interpretação" (vinham com o texto das camadas de Runas); Cap. 1 a 3 regenerados.
- **A conferir** (de memória): localizações aproximadas dos montes e das linhas e suas variações entre escolas; atribuições por dedo e por monte nas obras clássicas; razão 2D:4D como tema de pesquisa; origem dos nomes "psíquica" e "filosófica".
- 484 testes passando.

## 2026-12-30 (56) — Quiromancia: Módulo III (Cap. 8–12)
- Cap. 8 (linhas secundárias e marcas), 9 (as duas mãos e a comparação), 10 (sistemas e escolas), 11 (método integrado de leitura) e 12 (interpretação avançada e estudos comparativos) `ready`: 12 de 14 capítulos prontos, cada um com 5 aulas, 40 questões e prática de classificação.
- A enciclopédia da mão (`#/palmistry`) passou de 26 para 42 verbetes: 8 linhas secundárias e 8 marcas (estrela, cruz, quadrado, triângulo, grade, ilha, ponto, ramificações), com observação, atribuição e variação entre escolas. Categorias novas: "Linha secundária" e "Marca".
- Pontos tratados com cuidado: Anel e Cinturão de Vênus (o uso dos nomes varia, e o verbete diz isso); braceletes do pulso são pregas de flexão e não medem expectativa de vida; marca duvidosa pode ser lesão ou dobra; grau de confiança da leitura registrado por marca; tradição indiana (Samudrika Shastra) tratada como sistema distinto, sem tradução entre sistemas; classificação por elementos tratada como proposta de manuais modernos; efeito Forer (1949) e viés de confirmação; registro e revisão de previsões.
- **A conferir** (de memória): localizações e atribuições das linhas secundárias e marcas; Samudrika Shastra e suas regras; convenções por sexo em tradições indianas (citadas só como algo "em certas tradições" de manuais); descrições da classificação por elementos; ano e autor do experimento de Forer.
- Decisão: a prática de cada capítulo segue sendo classificação; o laboratório da especificação (leitura guiada de imagens didáticas, relatório e rubrica de 100 pontos) fica para o Módulo IV, e dependerá de imagens ou esquemas com autoria livre.
- 484 testes passando.

## 2026-12-30 (57) — Quiromancia: Módulo IV (Cap. 13–14), curso com 14 capítulos
- Cap. 13 (laboratório: anatomia e formatos, montes e linhas, marcas e comparação das mãos, leitura guiada de um caso fictício, relatório e revisão crítica) e Cap. 14 (consentimento e privacidade, linguagem responsável, limites, crença/tradição/evidência, revisão e avaliação final). Os 14 capítulos estão `ready`.
- A rubrica de 100 pontos da especificação (observação e descrição anatômica 15; formatos, dedos e montes 15; linhas e marcas 20; tradição escolhida 15; integração e coerência 20; ética, limites e comunicação 15) e a composição da prova teórica estão descritas nas aulas. **Decisão:** a prática de cada capítulo segue sendo classificação em cinco categorias (contrato `classify`), e a rubrica é autoavaliação guiada, como em Runas. Os casos do laboratório são descrições textuais de mãos fictícias, porque não há imagens didáticas com licença livre no projeto.
- **Pendentes da especificação:** atlas interativo da mão, construtor de mapas palmares, comparador visual de mãos, laboratório de leitura com correção automática e diário (dependem de esquemas de mão com autoria livre, ou de desenho em SVG feito pelo projeto). A enciclopédia da mão (42 verbetes) e seu comparador de verbetes estão prontos.
- **A conferir** (de memória): conteúdo histórico do Cap. 1 (Aristóteles, Cocles, d'Arpentigny, Benham, Cheiro), dados anatômicos do Cap. 2, localizações e atribuições dos Cap. 4–8 e a descrição das escolas do Cap. 10.
- 484 testes passando.

## 2026-12-30 (58) — Decisão: Bibliomancia retirada do escopo
- A pedido do usuário, a disciplina Bibliomancia sai do escopo do projeto. Removido o espaço reservado `bibliomancy` (status `planned`) da trilha Divinação (`content/tracks/divination.json` e `tools/build-tracks.mjs`); a especificação em `Downloads/estrutura_curricular_bibliomancia.md` não foi usada e não entrou no repositório.
- Fila de disciplinas atualizada: Goécia, Runas, Quiromancia e Geomancia concluídas; sem disciplina pendente na fila.
