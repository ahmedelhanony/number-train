/** A child's recorded name: cut to the voice, made equally loud, saved as WAV because every phone can open it. Owner: APP. */
const RATE = 24_000;
/** longest name kept, in seconds */
const MAX = 3;

/** start and end of the voice in samples, with a little air; null when nothing was said */
export function voicePart(x: Float32Array, rate: number): [number, number] | null {
  const win = Math.round(rate * 0.02), loud: number[] = [];
  for (let i = 0; i + win <= x.length; i += win) { let s = 0; for (let j = i; j < i + win; j++) s += x[j]! ** 2; loud.push(Math.sqrt(s / win)); }
  const top = Math.max(0, ...loud); if (top < 0.012) return null;
  const line = Math.max(0.008, top * 0.12), first = loud.findIndex((v) => v > line), last = loud.findLastIndex((v) => v > line);
  if ((last - first + 1) * 0.02 < 0.12) return null;
  return [Math.max(0, (first - 3) * win), Math.min(x.length, (last + 7) * win)];
}
export function wavOf(x: Float32Array, rate: number): Blob {
  const v = new DataView(new ArrayBuffer(44 + x.length * 2)), text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, x.length * 2, true);
  x.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([v.buffer], { type: 'audio/wav' });
}
export class SoundError extends Error { constructor(readonly why: 'no-mic' | 'silent' | 'not-sound') { super(why); } }

/** any sound file or recording to a clean short WAV */
export async function cleanName(input: Blob): Promise<Blob> {
  let buf: AudioBuffer;
  try { buf = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await input.arrayBuffer()); } catch { throw new SoundError('not-sound'); }
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).forEach((s, i) => { mono[i]! += s / buf.numberOfChannels; });
  const part = voicePart(mono, buf.sampleRate); if (!part) throw new SoundError('silent');
  const cut = mono.slice(part[0], Math.min(part[1], part[0] + MAX * buf.sampleRate)), top = cut.reduce((m, s) => Math.max(m, Math.abs(s)), 0), fade = Math.min(cut.length / 2, buf.sampleRate * 0.015);
  return wavOf(cut.map((s, i) => (s * 0.85 / top) * Math.min(1, i / fade, (cut.length - 1 - i) / fade)), buf.sampleRate);
}

export const canRecord = (): boolean => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
/** records two seconds. Any trouble (no permission, the installed iPhone app that never answers) ends in SoundError "no-mic". */
export async function recordName(ms = 2000, started?: () => void): Promise<Blob> {
  if (!canRecord()) throw new SoundError('no-mic');
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession, was = session?.type;
  let stream: MediaStream | null = null;
  const late = (t: number) => new Promise<never>((_, no) => setTimeout(() => no(new SoundError('no-mic')), t));
  try {
    if (session) session.type = 'play-and-record';
    const asked = navigator.mediaDevices.getUserMedia({ audio: true });
    void asked.then((s) => { if (!stream) { stream = s; } }).catch(() => undefined);
    stream = await Promise.race([asked, late(20_000)]);
    const type = ['audio/mp4', 'audio/webm;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined), parts: Blob[] = [];
    const done = new Promise<Blob>((ok, no) => { rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); }; rec.onerror = () => no(new SoundError('no-mic')); rec.onstop = () => (parts.length ? ok(new Blob(parts, { type: rec.mimeType })) : no(new SoundError('no-mic'))); });
    rec.start(); started?.(); setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, ms);
    return await cleanName(await Promise.race([done, late(ms + 2500)]));
  } catch (e) { throw e instanceof SoundError ? e : new SoundError('no-mic'); } finally {
    (stream as MediaStream | null)?.getTracks().forEach((t) => t.stop()); if (session && was) session.type = was;
  }
}
