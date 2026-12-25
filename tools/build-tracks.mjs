// Gera content/tracks/*.json e content/index.json a partir da lista curricular.
import { writeFileSync } from 'node:fs';
const T = [
 ['divination','I','Sistemas Divinatórios','☉','Técnicas de leitura simbólica: do Tarot ao scrying.','Iniciante',[['tarot','Tarot — Fundamentos e Prática Interpretativa','ready'],['iching','I Ching — O Livro das Mutações','ready'],['geomancy','Geomancia — A Ciência das Figuras','ready'],['runes','Runas'],['astrology','Astrologia'],['palmistry','Quiromancia'],['bibliomancy','Bibliomancia'],['oneiromancy','Oniromancia'],['numerology','Numerologia'],['scrying','Scrying'],['hydromancy','Hidromancia']]],
 ['hermeticism','II','Simbolismo e Hermetismo','☿','Sistemas simbólicos e de correspondências da tradição hermética.','Intermediário',[['hermeticism','Hermetismo'],['hermetic-qabalah','Cabala hermética'],['tree-of-life','Árvore da Vida'],['alchemy','Alquimia'],['planetary-symbols','Simbologia planetária'],['elemental-correspondences','Correspondências elementais'],['astrological-correspondences','Correspondências astrológicas'],['sigils','Sigilos']]],
 ['ceremonial-magic','III','Magia Cerimonial','♃','Práticas rituais, grimórios e hierarquias espirituais na tradição ocidental.','Avançado',[['ceremonial-foundations','Fundamentos da magia cerimonial'],['magic-circles','Círculos mágicos'],['invocation-evocation','Invocação e evocação'],['theurgy','Teurgia'],['enochian','Magia enoquiana'],['historical-grimoires','Grimórios históricos'],['goetia','Goécia'],['angelology','Angelologia'],['demonology','Demonologia'],['talismanic','Talismânica']]],
 ['contemporary','IV','Sistemas Contemporâneos','♄','Magia do Caos, psicologia e construção de sistemas pessoais.','Intermediário',[['chaos-magic','Magia do Caos'],['psychology-of-occultism','Psicologia do ocultismo'],['altered-states','Estados alterados de consciência'],['meditation','Meditação e contemplação'],['automatic-writing','Escrita automática'],['personal-systems','Construção de sistemas mágicos pessoais']]],
 ['history','V','História e Filosofia do Ocultismo','☽','Contexto histórico e filosófico das tradições ocultistas.','Iniciante',[['antiquity','Ocultismo na Antiguidade'],['egyptian','Tradições egípcias'],['greek','Tradições gregas'],['neoplatonism','Neoplatonismo'],['gnosticism','Gnosticismo'],['medieval','Ocultismo medieval'],['hermetic-renaissance','Renascimento hermético'],['modern-orders','Ordens iniciáticas modernas'],['golden-dawn','Golden Dawn'],['thelema','Thelema'],['grimoire-history','História dos grimórios']]],
];
const READY_DESC = {
  tarot: 'Da história do Tarot à leitura interpretativa de tiragens, com provas teórica e prática.',
  geomancy: 'História, matemática, as 16 figuras, o escudo geomântico, as doze casas e a interpretação da geomancia divinatória, com provas teórica e prática.',
  iching: 'História, filosofia, estrutura matemática, trigramas, 64 hexagramas, métodos de consulta e interpretação do clássico chinês das mutações.',
};
const index = [];
for (const [id, num, title, symbol, description, level, courses] of T) {
  const out = { id, order: num, title: `Trilha ${num} — ${title}`, symbol, description, level, courses: courses.map(([cid, ctitle, status]) => ({ id: cid, title: ctitle, description: READY_DESC[cid] || 'Em planejamento. Conteúdo ainda não publicado.', level, status: status || 'planned', prerequisites: [] })) };
  writeFileSync(new URL(`../content/tracks/${id}.json`, import.meta.url), JSON.stringify(out, null, 1));
  index.push(id);
}
writeFileSync(new URL('../content/index.json', import.meta.url), JSON.stringify({ tracks: index }, null, 1));
console.log('trilhas:', index.length);
