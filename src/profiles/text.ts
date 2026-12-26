/** Makes two spellings of the same word equal: no marks or spaces, one alef, "ة" as "ه", "ى" as "ي", ASCII digits, small letters. */
export const plain = (s: string): string => s.normalize('NFKC').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640\s\-_'’.]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
/** what the child or the parent typed, without spaces at the ends or doubled inside */
export const tidyName = (s: string): string => s.replace(/\s+/g, ' ').trim().slice(0, 40);
