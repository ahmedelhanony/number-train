/** Writes .cache/voice/lines.<lang>.jsonl: one line per clip with its text, the text for the voice and a hash. The same hash is never recorded twice.
 *  npx tsx tools/voice/collect.ts [--lang en] [--kind test,number] [--out dir] */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { read } from '../../src/speech/speakable.ts';
import type { Lang } from '../../src/types.ts';
import { numberWords, spokenLines } from './lines.ts';

const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
const out = resolve(arg('out') ?? '.cache/voice'); mkdirSync(out, { recursive: true });
const voices = JSON.parse(readFileSync(new URL('./voices.json', import.meta.url), 'utf8')) as Record<Lang, { engine: string; voice: string; speed: number; garden: number; rev: number }>;
const kinds = arg('kind')?.split(',');
for (const lang of (arg('lang')?.split(',') ?? ['ar', 'en']) as Lang[]) {
  const v = voices[lang]; let unknown = 0;
  const rows = spokenLines(lang).filter((l) => !kinds || kinds.includes(l.kind)).map((l) => {
    const r = read(l.text, lang); if (r.unknown.length) unknown++;
    const speak = l.ipa ? `[${l.text}](/${l.ipa}/)` : r.speak, speed = l.garden ? v.garden : v.speed;
    const hash = createHash('sha256').update(JSON.stringify([v.engine, v.voice, v.rev, speed, speak])).digest('hex').slice(0, 16);
    return { id: l.id, kind: l.kind, text: l.text, speak, speed, hash };
  });
  writeFileSync(`${out}/lines.${lang}.jsonl`, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  writeFileSync(`${out}/numbers.${lang}.json`, JSON.stringify(numberWords(lang)));
  const by = [...new Set(rows.map((r) => r.kind))].map((k) => `${k} ${rows.filter((r) => r.kind === k).length}`).join(', ');
  console.log(`${lang}: ${rows.length} clips, ${new Set(rows.map((r) => r.hash)).size} recordings, ${rows.reduce((s, r) => s + r.text.length, 0)} letters (${by})${unknown ? `; ${unknown} clips have words without a decision, see tools/voice/lint.ts` : ''}`);
}
