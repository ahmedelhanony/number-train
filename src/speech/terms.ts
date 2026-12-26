/** Terms card: the school word in both languages, Fennok's word and a sentence that explains it. Owner: VOICE. */
import data from '../content/terms.json';
import type { BiText, Line } from '../types';

export interface Term {
  /** school word */
  ar: string; en: string;
  /** what Fennok calls it */
  fennok: string;
  explain: BiText;
  clips: { word: string; explain: string };
}
export const TERMS = data as Record<string, Term>;
export function term(id: string): Term { const t = TERMS[id]; if (!t) throw new Error(`No term "${id}"`); return t; }
export const termLine = (id: string): Line => { const t = term(id); return { ar: t.ar, en: t.en, clips: [t.clips.word] }; };
export const termExplainLine = (id: string): Line => { const t = term(id); return { ...t.explain, clips: [t.clips.explain] }; };
