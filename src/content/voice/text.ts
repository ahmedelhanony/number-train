/** The words behind any clip id. Owner: VOICE. Used by the voice maker, the tests and the captions. */
import type { Lang } from '../../types';
import { NOUNS, sayCount, sayEquation, sayNumber } from '../../speech/numbers';
import { countLine } from '../../speech/clips';
import { VOICE } from './index';

const OP = { p: '+', m: '-', x: '*', d: '/' } as const;
/** Arabic ids may end in .m or .f; English ids never do. Throws on an unknown id. */
export function clipText(id: string, lang: Lang): string {
  let m: RegExpMatchArray | null;
  if ((m = id.match(/^num-(\d+)$/))) return sayNumber(Number(m[1]), lang);
  if ((m = id.match(/^cnt-([a-z]+)-(\d+)$/)) && m[1]! in NOUNS) { const k = m[1] as keyof typeof NOUNS; return lang === 'ar' ? sayCount(Number(m[2]), NOUNS[k]) : countLine(Number(m[2]), k).en; }
  if ((m = id.match(/^(eqa?)-(\d+)([pmxd])(\d+)$/))) {
    const a = Number(m[2]), b = Number(m[4]), op = OP[m[3] as keyof typeof OP];
    const r = { '+': a + b, '-': a - b, '*': a * b, '/': a / b }[op];
    return sayEquation(m[1] === 'eqa' ? `${a}${op}${b}=${r}` : `${a}${op}${b}`, lang);
  }
  const plain = id.replace(/\.[mf]$/, ''), v = VOICE[plain];
  if (!v) throw new Error(`Unknown clip "${id}"`);
  if (lang === 'en') return v.en;
  if (typeof v.ar === 'string') { if (id !== plain) throw new Error(`"${plain}" has one Arabic form, but "${id}" was asked`); return v.ar; }
  const g = id.slice(-1); if (g !== 'm' && g !== 'f') throw new Error(`"${id}" needs .m or .f`);
  return v.ar[g];
}
