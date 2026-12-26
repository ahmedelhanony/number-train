/** Spoken lines. Owner: lead. Every area has its own file next to this one and is listed in index.ts. */

/** Arabic: Egyptian, numbers as words, a boy form and a girl form when the wording changes. */
export interface VoiceLine { ar: string | { m: string; f: string }; en: string }
export type VoiceLines = Record<string, VoiceLine>;
