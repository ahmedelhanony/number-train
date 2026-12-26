/** All forms of an Egyptian verb. Present, future and imperative from the "we" form: نِكَمِّل -> بنكمّل، هيكمّلوا، كمّلي، نكمّلها، يكمّلش …
 *  Past from the "he" form: كَمِّل -> كمّلت، كمّلتي، كمّلنا، كمّلوا، كمّلتها … Owner: VOICE. */
const A = '\u064E', U = '\u064F', I = '\u0650', SH = '\u0651', SK = '\u0652';
const END = `([^${A}${U}${I}${SH}${SK}])`;
export interface VerbForm { key: string; say: string; imperative: boolean }
type Pair = [key: string, say: string];

/** "ياخُد" + vowel -> "ياخْد": a light last syllable loses its vowel before a vowel */
const light = new RegExp(`([${A}${U}${I}اوي]${END})[${U}${I}]${END}$`);
const beforeVowel = (s: string): string => s.replace(light, `$1${SK}$3`);

function suffixed([k, s]: Pair): Pair[] {
  if (s.endsWith(`${U}وا`)) { const [kk, ss] = [k.slice(0, -1), s.slice(0, -1)]; return [[`${kk}ه`, `${ss}ه`], [`${kk}ها`, `${ss}هَا`], [`${kk}هم`, `${ss}هُم`], [`${kk}ش`, `${ss}ش`]]; }
  if (/[اىي]$/.test(s)) { const [kk, ss] = [k.replace(/ى$/, 'ا'), s.replace(/ى$/, 'ا')]; return [[`${kk}ه`, `${ss}ه`], [`${kk}ها`, `${ss}هَا`], [`${kk}هم`, `${ss}هُم`], [`${kk}ش`, `${ss}ش`]]; }
  const two = s.endsWith(SH);
  return [[`${k}ه`, `${beforeVowel(s)}${U}ه`], [`${k}ها`, `${s}${two ? A : SK}هَا`], [`${k}هم`, `${s}${two ? U : SK}هُم`], [`${k}ني`, `${s}${two ? I : SK}نِي`], [`${k}ش`, `${s}${two ? I : SK}ش`]];
}
const plural = ([k, s]: Pair): Pair => (/[اىي]$/.test(s) ? [`${k.slice(0, -1)}وا`, `${s.slice(0, -2)}${U}وا`] : [`${k}وا`, `${beforeVowel(s)}${U}وا`]);
const feminine = ([k, s]: Pair): Pair => (/ي$/.test(s) ? [k, s] : /[اى]$/.test(s) ? [`${k.slice(0, -1)}ي`, `${s.slice(0, -2)}${I}ي`] : [`${k}ي`, `${beforeVowel(s)}${I}ي`]);

export function verbForms(key: string, say: string): VerbForm[] {
  const K = key.slice(1), v = say[1]!, rest = say.slice(2), long = rest[0] === 'ا', open = !long && rest[1] !== SK && rest[1] !== SH;
  const inner = open ? SK : v, out: VerbForm[] = [];
  const add = (p: Pair, imperative = false) => { for (const [k, s] of [p, ...suffixed(p)]) out.push({ key: k, say: s, imperative }); };
  for (const c of ['ن', 'ي', 'ت']) for (const p of [[c + K, c + v + rest], [`ب${c}${K}`, `بِ${c}${inner}${rest}`], [`ه${c}${K}`, `هَ${c}${inner}${rest}`]] as Pair[]) { add(p); if (c !== 'ن') add(plural(p)); if (c === 'ت') add(feminine(p)); }
  for (const p of [[long ? `آ${K.slice(1)}` : `أ${K}`, long ? `آ${rest.slice(1)}` : `أَ${rest}`], [`ب${K}`, `بَ${rest}`], [`ه${K}`, `هَ${rest}`]] as Pair[]) add(p);
  if (!long) { const p: Pair = open ? [K, rest] : [`ا${K}`, `ا${rest.includes(U) && !rest.includes(I) ? U : I}${rest}`]; add(p, true); add(plural(p), true); add(feminine(p), true); }
  return out;
}

/** `short` is the stem of شُفْت for شَاف */
export function pastForms(key: string, say: string, short?: string): VerbForm[] {
  const out: VerbForm[] = [], add = (k: string, s: string) => out.push({ key: k, say: s, imperative: false });
  const weakA = /[اى]$/.test(say), weakI = say.endsWith(`${I}ي`), cut = say.slice(0, -2), k0 = key.slice(0, -1);
  const [k12, s12] = short ? [key.replace(/ا(?=.$)/, ''), `${short}${SK}`] : say.endsWith(SH) ? [`${key}ي`, `${say}${I}ي`] : weakA ? [`${k0}ي`, `${cut}${I}ي`] : weakI ? [key, say] : [key, `${say}${SK}`];
  const [k3, s3] = weakA ? [k0, cut] : weakI ? [key, `${cut.slice(0, -1)}${cut.at(-1)}${SK}ي`] : [key, beforeVowel(say)];
  const you = () => { add(`${k12}ت`, `${s12}ت`); for (const [a, b] of [['ه', `${U}ه`], ['ها', `${A}هَا`], ['هم', `${U}هُم`], ['ش', `${I}ش`]]) add(`${k12}ت${a}`, `${s12}ت${b}`); };
  const she = () => { add(`${k3}ت`, `${s3}${I}ت`); for (const [a, b] of [['ه', `${U}ه`], ['ها', `${SK}هَا`], ['هم', `${SK}هُم`], ['ش', `${SK}ش`]]) add(`${k3}ت${a}`, `${s3}${I}ت${b}`); };
  for (const [k, x] of [[key, say], ...suffixed([key, say])] as Pair[]) add(k, x);
  if (/^ا[تن]/.test(key)) { she(); you(); } else { you(); she(); }
  for (const [a, b] of [['تي', 'تِي'], ['نا', 'نَا'], ['توا', 'تُوا']] as Pair[]) { const p: Pair = [`${k12}${a}`, `${s12}${b}`]; for (const [k, x] of [p, ...suffixed(p)]) add(k, x); }
  const they: Pair = [`${k3}وا`, `${s3}${U}وا`]; for (const [k, x] of [they, ...suffixed(they)]) add(k, x);
  return out;
}
