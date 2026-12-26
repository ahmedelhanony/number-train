/** Broad sounds of a word with vowel marks, to compare its spelling with its IPA. Owner: VOICE.
 *  Length, stress, emphasis and long e / o are left out: the marks cannot write them. */
const C: Record<string, string> = { ب: 'b', ت: 't', ج: 'ɡ', ح: 'ħ', خ: 'x', د: 'd', ر: 'r', ز: 'z', س: 's', ش: 'ʃ', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'ʕ', غ: 'ɣ', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'j', ء: 'ʔ', أ: 'ʔ', إ: 'ʔ', ؤ: 'ʔ', ئ: 'ʔ', ا: 'ʔ' };
const V: Record<string, string> = { '\u064E': 'a', '\u064F': 'u', '\u0650': 'i' };
const SHADDA = '\u0651';

function word(w: string): string {
  const L: { c: string; m: string }[] = [];
  for (const c of w.normalize('NFC')) { if (/[\u064B-\u0652]/.test(c)) L.at(-1)!.m += c; else L.push({ c, m: '' }); }
  let out = '', vowel = '', from = 0;
  if (L[0]?.c === 'ا' && !L[0].m && L[1]?.c === 'ل') { out = 'i'; from = 1; if (L[2]?.m.includes(SHADDA)) from = 2; }
  for (let i = from; i < L.length; i++) {
    const { c, m } = L[i]!, mark = [...m].map((x) => V[x] ?? '').join(''), last = i === L.length - 1;
    if (c === 'آ') { out += 'ʔa'; vowel = ''; continue; }
    if ('اىة'.includes(c) && !m && i > 0) { vowel = ''; continue; }
    if (((c === 'ي' && vowel === 'i') || (c === 'و' && vowel === 'u')) && !m) { vowel = ''; continue; }
    if (c === 'ه' && last && (vowel === 'a' || vowel === 'u') && !m) continue;
    const s = C[c]; if (!s) throw new Error(`Letter "${c}" in ${w}`);
    out += (m.includes(SHADDA) ? s + s : s) + mark; vowel = mark;
  }
  return out.replace(/^ʔ/, '');
}
export const sounds = Object.assign((say: string): string => say.split(' ').map(word).join(' '), {
  ofIpa: (ipa: string): string => ipa.split(' ').map((w) => w.replace(/[ˈˌːˤ]/g, '').replace(/e/g, 'i').replace(/o/g, 'u').replace(/^ʔ/, '')).join(' '),
});
