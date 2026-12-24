// Gera content/data/tarot-cards.json. Fonte editável dos dados das 78 cartas.
// Palavras-chave: sentido tradicional (linha RWS) em posição normal | invertida.
import { writeFileSync } from 'node:fs';

const major = `0|O Louco|The Fool|Ar|início,espontaneidade,confiança no desconhecido|imprudência,hesitação,ingenuidade
1|O Mago|The Magician|Mercúrio|iniciativa,habilidade,vontade|manipulação,dispersão,talento desperdiçado
2|A Sacerdotisa|The High Priestess|Lua|intuição,mistério,silêncio|segredos,desconexão da intuição,superficialidade
3|A Imperatriz|The Empress|Vênus|fertilidade,nutrição,abundância|dependência,estagnação criativa,excesso
4|O Imperador|The Emperor|Áries|estrutura,autoridade,estabilidade|rigidez,autoritarismo,descontrole
5|O Hierofante|The Hierophant|Touro|tradição,instrução,conformidade|dogmatismo,rebeldia,questionamento
6|Os Enamorados|The Lovers|Gêmeos|escolha,união,valores|desarmonia,indecisão,desalinhamento
7|O Carro|The Chariot|Câncer|determinação,avanço,controle|descontrole,estagnação,agressividade
8|A Justiça|Justice|Libra|equilíbrio,verdade,responsabilidade|injustiça,desonestidade,evasão
9|O Eremita|The Hermit|Virgem|introspecção,busca,prudência|isolamento,recusa,solidão
10|A Roda da Fortuna|Wheel of Fortune|Júpiter|ciclos,mudança,destino|resistência à mudança,azar,estagnação
11|A Força|Strength|Leão|coragem,paciência,domínio de si|fraqueza,insegurança,impulsividade
12|O Enforcado|The Hanged Man|Água|suspensão,entrega,novo ponto de vista|estagnação,sacrifício inútil,resistência
13|A Morte|Death|Escorpião|fim,transformação,transição|apego,estagnação,medo da mudança
14|A Temperança|Temperance|Sagitário|moderação,integração,paciência|excesso,desequilíbrio,pressa
15|O Diabo|The Devil|Capricórnio|apego,tentação,sombra|libertação,rompimento,consciência
16|A Torre|The Tower|Marte|ruptura,revelação,colapso|evitar a ruína,medo de mudança,desastre adiado
17|A Estrela|The Star|Aquário|esperança,renovação,serenidade|desesperança,desânimo,desconexão
18|A Lua|The Moon|Peixes|ilusão,medo,inconsciente|clareza,confusão dissipada,ansiedade
19|O Sol|The Sun|Sol|alegria,vitalidade,sucesso|otimismo excessivo,adiamento,ofuscamento
20|O Julgamento|Judgement|Fogo|chamado,avaliação,renascimento|autocrítica,dúvida,recusa do chamado
21|O Mundo|The World|Saturno|conclusão,integração,plenitude|incompleto,atraso,fechamento adiado`;

const suits = {
  wands: { name: 'Paus', en: 'Wands', element: 'Fogo', article: 'de Paus' },
  cups: { name: 'Copas', en: 'Cups', element: 'Água', article: 'de Copas' },
  swords: { name: 'Espadas', en: 'Swords', element: 'Ar', article: 'de Espadas' },
  pentacles: { name: 'Ouros', en: 'Pentacles', element: 'Terra', article: 'de Ouros' },
};
const ranks = ['Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Pajem', 'Cavaleiro', 'Rainha', 'Rei'];
const enRanks = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];

const minor = {
  wands: `inspiração,início criativo,vitalidade|bloqueio,atraso,falta de impulso
planejamento,decisão,visão|medo do desconhecido,indecisão,planos falhos
expansão,previsão,cooperação|obstáculos,atrasos,frustração
celebração,estabilidade,comunidade|instabilidade,conflito em casa,transição
competição,conflito,disputa|evitar conflito,tensão interna,resolução
vitória,reconhecimento,orgulho|queda,ego,falta de reconhecimento
defesa,perseverança,posição|exaustão,rendição,sobrecarga
velocidade,movimento,notícias|atrasos,pressa,frustração
resiliência,cautela,persistência|exaustão,paranoia,teimosia
sobrecarga,responsabilidade,esforço|delegar,alívio,colapso
entusiasmo,exploração,mensagem|imaturidade,dispersão,atraso de notícias
energia,ação,impulso|impaciência,imprudência,raiva
carisma,confiança,calor|ciúme,egocentrismo,insegurança
liderança,visão,empreendedorismo|autoritarismo,impulsividade,tirania`,
  cups: `amor,abertura emocional,intuição|emoção reprimida,vazio,bloqueio
união,parceria,reciprocidade|desequilíbrio,ruptura,desencontro
amizade,celebração,comunidade|excesso,fofoca,isolamento
apatia,contemplação,desinteresse|nova oportunidade,retomada,consciência
perda,luto,arrependimento|aceitação,superação,seguir em frente
nostalgia,infância,memória|presa ao passado,idealização,amadurecer
fantasia,escolhas,ilusão|clareza,decisão,realismo
abandono,busca,partida|medo de partir,estagnação,fuga
satisfação,desejo realizado,contentamento|insatisfação,ganância,vaidade
harmonia,família,plenitude emocional|desarmonia,ruptura familiar,valores desalinhados
sensibilidade,criatividade,mensagem emocional|imaturidade emocional,bloqueio criativo,ingenuidade
romantismo,proposta,idealismo|ilusão,manipulação emocional,humor instável
compaixão,intuição,acolhimento|dependência emocional,martírio,insegurança
equilíbrio emocional,diplomacia,generosidade|manipulação,frieza,volatilidade`,
  swords: `clareza,verdade,ruptura mental|confusão,brutalidade,ideias nubladas
impasse,indecisão,equilíbrio forçado|sobrecarga de informação,decisão,verdade revelada
dor,desilusão,luto|recuperação,perdão,dor reprimida
descanso,recuperação,pausa|esgotamento,inquietação,retorno à ação
conflito,derrota,vitória vazia|reconciliação,arrependimento,perdão
transição,travessia,recuperação|resistência à transição,bagagem,retorno
estratégia,furtividade,engano|confissão,consciência,ser descoberto
restrição,aprisionamento,impotência|libertação,nova perspectiva,autopercepção
ansiedade,pesadelos,culpa|esperança,ajuda,aliviar o sofrimento
fim,colapso,esgotamento|recuperação,resistência,renascimento
curiosidade,vigilância,ideias|precipitação,fofoca,falta de preparo
ação rápida,ambição,franqueza|agressividade,impulsividade,dispersão
clareza,independência,franqueza|frieza,amargura,crueldade
autoridade intelectual,lógica,verdade|abuso de poder,manipulação,frieza`,
  pentacles: `oportunidade material,prosperidade,semente|oportunidade perdida,escassez,planejamento ruim
equilíbrio,adaptação,malabarismo|desorganização,sobrecarga,prioridades
trabalho em equipe,mestria,colaboração|falta de coordenação,mediocridade,conflito em equipe
segurança,controle,apego|desapego,generosidade,perda
dificuldade material,exclusão,necessidade|recuperação,ajuda,melhora
generosidade,troca,equilíbrio|dívida,dependência,desigualdade
paciência,avaliação,investimento|impaciência,frustração,retorno baixo
dedicação,aprendizado,ofício|perfeccionismo,tédio,trabalho sem propósito
independência,conforto,autossuficiência|dependência financeira,ostentação,insegurança
legado,família,estabilidade duradoura|instabilidade familiar,perda patrimonial,disputas
estudo,aplicação,oportunidade prática|procrastinação,falta de foco,imaturidade
persistência,rotina,confiabilidade|estagnação,teimosia,tédio
praticidade,cuidado,abundância|desleixo,dependência material,insegurança
prosperidade,segurança,gestão|ganância,rigidez,materialismo`,
};

const split = s => s.split(',').map(x => x.trim());
const cards = [];
for (const line of major.split('\n')) {
  const [n, name, en, gd, up, rev] = line.split('|');
  cards.push({ id: `maj-${String(n).padStart(2, '0')}`, name, en, number: +n, arcana: 'major', suit: null, rank: null, element: null, goldenDawn: gd, kw: { up: split(up), rev: split(rev) } });
}
for (const [suit, text] of Object.entries(minor)) {
  text.split('\n').forEach((line, i) => {
    const [up, rev] = line.split('|');
    const court = i >= 10;
    cards.push({
      id: `${suit}-${String(i + 1).padStart(2, '0')}`,
      name: `${ranks[i]} ${suits[suit].article}`, en: `${enRanks[i]} of ${suits[suit].en}`,
      number: i + 1, arcana: court ? 'court' : 'minor', suit, rank: ranks[i], element: suits[suit].element,
      goldenDawn: null, kw: { up: split(up), rev: split(rev) },
    });
  });
}
writeFileSync(new URL('../content/data/tarot-cards.json', import.meta.url), JSON.stringify({
  note: 'Palavras-chave segundo a linha interpretativa Rider-Waite-Smith; outras escolas divergem. Atribuições astrológicas dos Maiores: Golden Dawn. Elementos dos naipes: tradição Golden Dawn/RWS (Paus=Fogo, Copas=Água, Espadas=Ar, Ouros=Terra); a tradição francesa por vezes difere.',
  suits, cards,
}, null, 1));
console.log('cartas:', cards.length);
