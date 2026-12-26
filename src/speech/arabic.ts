/** Arabic letters and vowel marks, for matching names and words. Owner: VOICE. */
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
/** without vowel marks */
export const bare = (s: string): string => s.normalize('NFC').replace(MARKS, '');
/** the same word in spite of hamza, ة / ه and ى / ي */
export const loose = (s: string): string => bare(s).replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** each letter with its marks */
function letters(s: string): [letter: string, marks: Set<string>][] {
  const out: [string, Set<string>][] = [];
  for (const c of s.normalize('NFC').replace(/\u0640/g, '')) { if (bare(c)) out.push([c, new Set()]); else out.at(-1)?.[1].add(c); }
  return out;
}
export const sameLength = (a: string, b: string): boolean => bare(a).length === bare(b).length;
/** every mark that was typed is also in `full`: عُمر agrees with عُمَر and not with عَمْر */
export function agrees(typed: string, full: string): boolean {
  const a = letters(typed), b = letters(full);
  return a.length === b.length && a.every(([, marks], i) => [...marks].every((m) => m === '\u0652' || b[i]![1].has(m)));
}
