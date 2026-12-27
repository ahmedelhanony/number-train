/** Hands a file to the phone: the share sheet when it takes files, otherwise a normal download. Owner: APP. */
import { expectAway } from './phone';

export async function give(f: File, how: 'share' | 'save'): Promise<'shared' | 'saved' | 'closed'> {
  if (how === 'share' && navigator.canShare?.({ files: [f] })) {
    expectAway();
    try { await navigator.share({ files: [f] }); return 'shared'; } catch (e) { if ((e as Error).name === 'AbortError') return 'closed'; }
  }
  const url = URL.createObjectURL(f), a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30_000); return 'saved';
}
