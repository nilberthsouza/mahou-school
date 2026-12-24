# UI_specs.md — Mahou School
## Especificação de Interface e Experiência do Usuário

**Versão:** 1.0 · **Plataforma:** Web (GitHub Pages) · **Abordagem:** desktop-first, responsiva · **Tema padrão:** Dark Academia / Hermeticismo

---

## 1. Diretrizes de design

### 1.1 Conceito visual
Instituição dedicada ao estudo sistemático do ocultismo. Cinco referências: bibliotecas acadêmicas antigas; manuscritos herméticos; grimórios históricos; diagramas alquímicos e geométricos; instituições acadêmicas clássicas.
Deve transmitir: conhecimento, disciplina, mistério, autoridade intelectual, organização, progressão acadêmica. Sem estética infantil, fantasiosa em excesso ou de jogo mobile genérico.

### 1.2 Princípios
- **Hierarquia:** o estudante sabe onde está, o que estuda e qual o próximo objetivo.
- **Legibilidade:** textos longos confortáveis.
- **Consistência:** todas as disciplinas partilham navegação e interações.
- **Sobriedade:** decoração nunca prejudica o ensino.
- **Modularidade:** novos cursos sem redesenho.

## 2. Identidade visual

### 2.1 Paleta (tokens em `css/tokens.css`)
| Token | Cor | Aplicação |
|---|---|---|
| Background | #11110F | Fundo principal |
| Surface | #191916 | Cards e painéis |
| Surface Elevated | #22221D | Modais e elevados |
| Border | #39362D | Bordas e divisores |
| Primary | #B99A58 | Ações principais, destaques |
| Primary Hover | #D0B477 | Hover e foco |
| Text Primary | #E8E2D5 | Texto principal |
| Text Secondary | #AAA393 | Texto secundário |
| Text Muted | #777265 | Metadados |
| Success | #789477 | Aprovação e conclusão |
| Warning | #C29B55 | Atenção |
| Error | #A95F59 | Erros e reprovação |
| Burgundy | #713D43 | Destaques especiais |

Regras: dourado não em grandes superfícies; fundo predominantemente escuro; verde só para estados positivos; vermelho para erro/reprovação/alerta; bordas discretas; evitar gradientes (exceto decoração pontual).

### 2.2 Tipografia
- Títulos/institucional: Cormorant Garamond (alt.: Georgia).
- Interface e conteúdo didático: Inter (alt.: Arial).
- Técnico/código: JetBrains Mono (alt.: monospace).
- Sem dependência externa obrigatória: as alternativas são a pilha de fallback.

| Elemento | Desktop |
|---|---:|
| Título principal | 36–44 px |
| Título de seção | 26–32 px |
| Título de card | 18–22 px |
| Subtítulo | 16–18 px |
| Texto principal | 16 px |
| Texto secundário | 14 px |
| Metadados | 12 px |

Texto de aulas com largura máxima confortável de leitura (~70ch).

### 2.3 Elementos gráficos
Permitidos: linhas geométricas, círculos concêntricos, diagramas astrológicos, símbolos alquímicos, ornamentação discreta, molduras de livro antigo.
Evitar: excesso de pentagramas, símbolos sem relação com o conteúdo, texturas pesadas, animações constantes, brilhos excessivos.

## 3. Layout

### 3.1 Estrutura global
Três regiões: sidebar, header, conteúdo.
- **Desktop:** sidebar fixa 250 px; header 64 px; conteúdo flexível; padding 32 px; espaçamento entre seções 28–36 px.
- **Tablet:** sidebar recolhível; cards em 2 colunas.
- **Mobile:** sidebar vira menu lateral/navegação compacta; header reduzido; 1 coluna; aulas em largura total.
- Nenhuma funcionalidade essencial depende de hover.

### 3.2 Grid
Desktop até 4 colunas em galerias; tablet 2; mobile 1. Espaço entre cards 16 px; margem externa mínima mobile 16 px.

### 3.3 Bordas e superfícies
Raio padrão 8 px; cards especiais até 12; botões 6; modais 12; bordas 1 px; sombras discretas. Sem cards excessivamente arredondados.

## 4. Navegação

### 4.1 Sidebar
- Cabeçalho: logotipo tipográfico MAHOU SCHOOL; subtítulo "Institute of Occult Studies".
- Principal: Dashboard, Biblioteca, Trilhas, Histórico acadêmico, Conquistas.
- Inferior: Configurações, Backup de dados, Informações da escola.
- Item ativo: fundo levemente destacado, indicador lateral dourado, texto em cor primária.

### 4.2 Header
Breadcrumb, título contextual quando necessário, indicador de progresso/atividade, menu de configurações. Sem notificações ou mensagens fictícias, nem recursos dependentes de backend.

## 5. Telas

### 5.1 Dashboard
- Boas-vindas ("Bem-vindo ao Mahou School"), mensagem contextual, última disciplina acessada.
- Resumo: trilhas iniciadas, disciplinas concluídas, capítulos concluídos, avaliações aprovadas.
- **Continuar estudando:** disciplina, capítulo atual, última aula, barra de progresso, botão continuar.
- Cards de trilhas: símbolo, nome, descrição, nº de disciplinas, progresso, estado.
- Atividades recentes (cronológico): aulas, quizzes, provas, aprovações.
- Nunca exibir dados inexistentes ou estatísticas inventadas.

### 5.2 Biblioteca
Título "Biblioteca" + descrição institucional. Filtros: todas, iniciadas, concluídas, bloqueadas. Cada trilha: nome, descrição, nº de disciplinas, nível, progresso. Ao abrir uma trilha, listar suas disciplinas.

### 5.3 Página da disciplina
Cabeçalho: nome, descrição, nível, nº de capítulos, progresso geral. Lista vertical de capítulos com número, título, descrição, nº de aulas, estado, nota.
Estados: **Bloqueado** (opacidade reduzida + cadeado); **Disponível** (borda neutra); **Em andamento** (indicador dourado); **Concluído** (verde); **Avaliação pendente** (atenção). Estados nunca dependem só de cor (ícone + texto).

### 5.4 Sala de estudos
Experiência de livro didático digital. Desktop: índice lateral esquerdo (capítulos, aulas, exercícios, estado), conteúdo central, navegação inferior.
Conteúdo suportado: títulos hierárquicos, parágrafos, citações, tabelas, imagens, diagramas, listas, fórmulas, cartões informativos, exemplos comentados.
Rodapé: aula anterior · marcar como concluída · próxima aula. Conclusão persistida imediatamente.

### 5.5 Página de uma carta de Tarot
Uma página por carta. Esquerda: imagem, nome, número, classificação, naipe. Direita: significado geral, simbologia, interpretação tradicional e invertida. Abaixo: interpretação por contexto, combinações, correspondências, comparação entre escolas, exercícios.
Navegação: anterior/próxima, seleção por número, filtro por arcano e naipe, busca por nome. Alternar entre Rider-Waite-Smith, Marselha e Thoth respeitando diferenças iconográficas e interpretativas.

### 5.6 Sala de avaliação
Aparência distinta da sala de estudos.
- Cabeçalho: nome, disciplina, capítulo, nº de questões, instruções.
- Questões: enunciado, alternativas, indicador da atual, navegação, respondidas/pendentes. **Nunca revelar a resposta durante a prova.**
- Finalização: confirmação, nº de pendentes, possibilidade de voltar.
- Resultado: nota, situação, acertos, erros, correção comentada, histórico de tentativas.
- Prova teórica: 40 questões.

### 5.7 Simulador de Tarot
- **Seleção de tiragem:** biblioteca visual; cada opção com nome, nº de cartas, diagrama geométrico, finalidade, dificuldade.
- **Mesa de leitura:** superfície escura, posições, cartas viradas, ação de revelar, identificação das posições.
- **Interação:** escolher tiragem, embaralhar, revelar, consultar significado, associar carta à posição, preencher interpretação, elaborar síntese.
- Cartas com proporção consistente; disposição respeita a geometria da tiragem.
- **Avaliação:** resumo da interpretação, critérios, nota, feedback.

### 5.8 Histórico acadêmico
Disciplinas iniciadas/concluídas, avaliações, notas, tentativas, aprovações, reprovações, datas. Filtros por disciplina e período.

### 5.9 Conquistas
Reconhecimento interno discreto: primeiro capítulo, primeira avaliação aprovada, primeira disciplina, domínio dos Arcanos Maiores/Menores, conclusão de trilha. Sem tom de jogo infantil.

## 6. Componentes reutilizáveis
Independentes do conteúdo das disciplinas.
| Componente | Responsabilidade |
|---|---|
| Sidebar | Navegação principal |
| Header | Navegação contextual |
| Breadcrumb | Localização |
| CourseCard / TrackCard | Exibir disciplina / trilha |
| ChapterItem | Exibir capítulo |
| LessonContent | Renderizar conteúdo |
| ProgressBar | Progresso |
| StatusBadge | Estado |
| QuizQuestion | Questão |
| ExamNavigation | Navegar avaliações |
| ResultPanel | Resultado |
| TarotCard / TarotSpread | Carta / tiragem |
| Flashcard | Memorização |
| Modal | Diálogos |
| Toast | Feedback temporário |
| EmptyState | Sem conteúdo |

## 7. Interações e estados
- **Botões:** Primary (fundo dourado, texto escuro), Secondary (transparente, borda discreta), Danger (ações destrutivas). Estados: normal, hover, focus, active, disabled, loading.
- **Feedback** contextual (toast) para: aula concluída, resposta registrada, avaliação enviada, aprovação, reprovação, backup exportado/importado, erro de persistência. **Sem alert() nativo.**
- **Modais** para: entrega de prova, importação de backup, confirmação de restauração, ações destrutivas.

## 8. Responsividade
| Categoria | Largura |
|---|---:|
| Mobile | até 639 px |
| Tablet | 640–1023 px |
| Desktop | 1024–1439 px |
| Wide | ≥ 1440 px |

Adaptar ao conteúdo, não só reduzir: sala de estudos prioriza leitura; simulador reorganiza a mesa sem perder posições; provas mantêm alternativas fáceis de tocar; navegação sempre acessível.

## 9. Acessibilidade (WCAG 2.2 AA quando aplicável)
Contraste adequado; navegação por teclado; foco visível; labels; texto alternativo; estrutura semântica; não depender só de cor; respeitar `prefers-reduced-motion`; áreas de toque adequadas.

## 10. Microinterações
Permitidas: transição de páginas, menus, revelação de cartas, progresso, feedback de conclusão, mudança de estado. Duração: microinterações 120–180 ms; painéis 180–250 ms; revelação de cartas 300–450 ms. Sem animações contínuas ou efeitos pesados.

## 11. Persistência e interface
A UI reflete apenas dados realmente persistidos: progresso, última aula, avaliações, aprovação, histórico, preferências.
Configurações: exportar, importar, restaurar backup, limpar progresso, tema, informações sobre armazenamento local, aviso de que os dados ficam no navegador e podem ser perdidos.

## 12. Estrutura de implementação visual
Estilos por responsabilidade (`tokens, reset, typography, layout, components, pages, responsive`), componentes (`Sidebar, Header, CourseCard, TrackCard, ProgressBar, TarotCard, TarotSpread, QuizQuestion, Modal`) e páginas (`Dashboard, Library, Course, Lesson, Exam, TarotSimulator, AcademicHistory, Settings`). A organização real (ver Architecture.md) pode se adaptar, mantendo a separação de responsabilidades.

## 13. Critérios de aceitação visual
1. Identidade consistente em todas as páginas.
2. Dashboard com dados acadêmicos corretos.
3. Biblioteca permite explorar trilhas.
4. Disciplinas apresentam seus capítulos.
5. Sala de estudos suporta conteúdo extenso.
6. Páginas de carta com estrutura própria.
7. Simulador representa corretamente diferentes tiragens.
8. Sala de provas não revela respostas antecipadamente.
9. Histórico reflete avaliações reais.
10. Funciona em dispositivos móveis.
11. Navegação por teclado possível.
12. Sem botões decorativos sem função.
13. Estados de carregamento, vazio e erro previstos.
14. Navegação essencial não depende de imagens externas.

## 14. Diretriz final
Parecer uma instituição de conhecimento, não um produto de entretenimento. Flexível para novas disciplinas sem perder identidade. A experiência central é o estudo.
**Princípio:** "Uma biblioteca hermética transformada em uma instituição digital de ensino."
