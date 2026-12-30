// Decodificador didático: letras latinas <-> runas do Elder Futhark. Puro, sem DOM.
// É um exercício de transliteração; não reproduz a ortografia de inscrições históricas.
const DIGRAPHS = [['th', 'ᚦ'], ['ng', 'ᛜ']];
const TO_RUNE = { a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', k: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', o: 'ᛟ', p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚢ', w: 'ᚹ', y: 'ᛃ', z: 'ᛉ', 'þ': 'ᚦ', 'ŋ': 'ᛜ', 'ï': 'ᛇ' };
const TO_LATIN = { 'ᚠ': 'f', 'ᚢ': 'u', 'ᚦ': 'þ', 'ᚨ': 'a', 'ᚱ': 'r', 'ᚲ': 'k', 'ᚷ': 'g', 'ᚹ': 'w', 'ᚺ': 'h', 'ᚻ': 'h', 'ᚾ': 'n', 'ᛁ': 'i', 'ᛃ': 'j', 'ᛇ': 'ï', 'ᛈ': 'p', 'ᛉ': 'z', 'ᛊ': 's', 'ᛋ': 's', 'ᛏ': 't', 'ᛒ': 'b', 'ᛖ': 'e', 'ᛗ': 'm', 'ᛚ': 'l', 'ᛜ': 'ŋ', 'ᛞ': 'd', 'ᛟ': 'o' };

export function toRunes(text) {
  const s = String(text ?? '').normalize('NFC').toLowerCase(); let out = '', unknown = [];
  for (let i = 0; i < s.length;) {
    const d = DIGRAPHS.find(([g]) => s.startsWith(g, i));
    if (d) { out += d[1]; i += 2; continue; }
    const ch = s[i];
    if (ch === 'x') out += 'ᚲᛊ';
    else if (TO_RUNE[ch]) out += TO_RUNE[ch];
    else if (/\s/.test(ch)) out += '᛫';
    else { const b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (TO_RUNE[b]) out += TO_RUNE[b]; else if (/\p{L}/u.test(ch)) { unknown.push(ch); } }
    i++;
  }
  return { runes: out, unknown };
}

export function toLatin(text) {
  let out = '', unknown = [];
  for (const ch of String(text ?? '')) {
    if (TO_LATIN[ch]) out += TO_LATIN[ch]; else if (ch === '᛫' || /\s/.test(ch)) out += ' '; else if (/\p{L}/u.test(ch) || /[\u16A0-\u16FF]/.test(ch)) unknown.push(ch);
  }
  return { latin: out.trim(), unknown };
}
