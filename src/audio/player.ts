/** One player, one queue. Owner: VOICE. Plays only recorded files from audio/<lang>/<clip>.m4a; never the device voice. */
import type { Lang } from '../types';

export interface ClipInfo { /** seconds */ d: number }
type Manifest = Record<string, ClipInfo>;
type Listener = (s: { speaking: boolean; caption: string }) => void;

class Player {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private meter: AnalyserNode | null = null;
  private data = new Uint8Array(64);
  private cache = new Map<string, Promise<AudioBuffer | null>>();
  private manifest: Partial<Record<Lang, Manifest>> = {};
  private run = 0;
  private live: AudioBufferSourceNode | null = null;
  private subs = new Set<Listener>();
  private state = { speaking: false, caption: '' };
  /** clips that were asked for and do not exist, for the test report */
  missing = new Set<string>();
  /** personal clips (the child's recorded name) by id */
  private own = new Map<string, Blob>();
  base = './audio';
  rate = 1;

  on(f: Listener): () => void { this.subs.add(f); f(this.state); return () => this.subs.delete(f); }
  private set(speaking: boolean, caption = this.state.caption) { this.state = { speaking, caption }; this.subs.forEach((f) => f(this.state)); }
  get speaking() { return this.state.speaking; }

  /** call from the first touch */
  async unlock(): Promise<void> {
    if (typeof AudioContext === 'undefined') return;
    if (!this.ctx) {
      this.ctx = new AudioContext(); this.gain = this.ctx.createGain(); this.meter = this.ctx.createAnalyser(); this.meter.fftSize = 128;
      this.gain.connect(this.meter); this.meter.connect(this.ctx.destination);
      const nav = navigator as Navigator & { audioSession?: { type: string } }; if (nav.audioSession) nav.audioSession.type = 'playback';
    }
    if (this.ctx.state !== 'running') await this.ctx.resume().catch(() => undefined);
  }
  async load(lang: Lang): Promise<void> {
    if (this.manifest[lang]) return;
    try { const r = await fetch(`${this.base}/${lang}/manifest.json`); this.manifest[lang] = r.ok ? ((await r.json()) as Manifest) : {}; } catch { this.manifest[lang] = {}; }
  }
  addOwn(id: string, blob: Blob) { this.own.set(id, blob); this.cache.delete(`own/${id}`); }

  private fetchClip(lang: Lang, id: string): Promise<AudioBuffer | null> {
    const own = this.own.get(id); const key = own ? `own/${id}` : `${lang}/${id}`;
    let p = this.cache.get(key);
    if (!p) {
      p = (async () => {
        if (!this.ctx) return null;
        if (!own && !this.manifest[lang]?.[id]) { this.missing.add(key); return null; }
        try { const buf = own ? await own.arrayBuffer() : await (await fetch(`${this.base}/${key}.m4a`)).arrayBuffer(); return await this.ctx.decodeAudioData(buf); } catch { this.missing.add(key); return null; }
      })();
      this.cache.set(key, p); if (this.cache.size > 160) this.cache.delete(this.cache.keys().next().value!);
    }
    return p;
  }
  preload(lang: Lang, ids: string[]) { if (this.ctx) ids.forEach((i) => void this.fetchClip(lang, i)); }

  /** Plays whole sentences one after another. A new call stops the old one. Resolves true when it finished by itself. */
  async say(lang: Lang, clips: string[], caption: string): Promise<boolean> {
    this.stop(); const me = ++this.run; this.set(true, caption); await this.load(lang);
    for (const id of clips.length ? clips : ['']) {
      if (me !== this.run) return false;
      const buf = id ? await this.fetchClip(lang, id) : null;
      if (me !== this.run) return false;
      if (buf && this.ctx && this.gain) {
        const src = this.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = this.rate; src.connect(this.gain); this.live = src;
        await new Promise<void>((done) => { src.onended = () => done(); src.start(); });
      } else await new Promise((r) => setTimeout(r, Math.min(6000, 350 + (caption.length / Math.max(1, clips.length)) * 62)));
      await new Promise((r) => setTimeout(r, 90));
    }
    if (me !== this.run) return false;
    this.set(false); return true;
  }
  stop() { this.run++; try { this.live?.stop(); } catch { /* already ended */ } this.live = null; if (this.state.speaking) this.set(false); }

  /** 0..1 loudness now, for the mouth. Without a recording the mouth stays closed. */
  level(): number {
    if (!this.meter || !this.state.speaking || !this.live) return 0;
    this.meter.getByteTimeDomainData(this.data); let s = 0; for (const v of this.data) s += (v - 128) ** 2;
    return Math.min(1, Math.sqrt(s / this.data.length) / 34);
  }
  /** short effects drawn from code, quieter than speech */
  async effect(kind: 'tap' | 'right' | 'soft' | 'star' | 'whistle'): Promise<void> {
    if (!this.ctx || !this.gain) return; const t = this.ctx.currentTime;
    const notes = { tap: [[660, 0, 0.05]], right: [[660, 0, 0.1], [880, 0.09, 0.16]], soft: [[330, 0, 0.16]], star: [[784, 0, 0.1], [988, 0.09, 0.1], [1319, 0.18, 0.22]], whistle: [[740, 0, 0.18], [740, 0.24, 0.42]] }[kind] as [number, number, number][];
    for (const [f, at, len] of notes) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = kind === 'whistle' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(0.09, t + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + at + len); o.connect(g); g.connect(this.ctx.destination); o.start(t + at); o.stop(t + at + len + 0.02);
    }
  }
}
export const player = new Player();
