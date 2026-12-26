/** Parent code: four digits and a recovery word. Only salted hashes are kept. Owner: APP. */
import { plain } from './text';

const ROUNDS = 60_000;
export const MAX_TRIES = 5;
export const WAIT_MS = 30_000;
const hex = (b: ArrayBuffer | Uint8Array): string => Array.from(b instanceof Uint8Array ? b : new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');

async function hashOf(text: string, salt: string): Promise<string> {
  const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(plain(text)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ROUNDS }, key, 256));
}
/** "salt.hash" */
export async function lock(text: string): Promise<string> { const salt = hex(crypto.getRandomValues(new Uint8Array(12))); return `${salt}.${await hashOf(text, salt)}`; }
export async function fits(text: string, stored: string | null): Promise<boolean> {
  const [salt, hash] = (stored ?? '').split('.'); if (!salt || !hash || !plain(text)) return false;
  return (await hashOf(text, salt)) === hash;
}
export const goodCode = (c: string): boolean => /^\d{4}$/.test(c);
export const goodWord = (w: string): boolean => plain(w).length >= 3;

export interface Tries { tries: number; waitUntil: number }
/** after five wrong codes a short wait, then five more tries */
export const afterTry = (t: Tries, right: boolean, now: number): Tries =>
  right ? { tries: 0, waitUntil: 0 } : t.tries + 1 >= MAX_TRIES ? { tries: 0, waitUntil: now + WAIT_MS } : { tries: t.tries + 1, waitUntil: 0 };
/** a clock that was set back must not lock the parent out for hours */
export const waitLeft = (t: Tries, now: number): number => { const left = t.waitUntil - now; return left > WAIT_MS ? 0 : Math.max(0, left); };
