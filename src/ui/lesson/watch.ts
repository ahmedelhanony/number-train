/** Stopwatch of one question. Rules: 11-parent.md "قواعد القياس الدقيق". Pure: every call brings its own time in ms. Owner: LESSON. */
export const IDLE = 30_000;
export class Watch {
  private shownAt = 0; private heardAt: number | null = null; private first: number | null = null; private last = 0; private ok = true; private ear = false;
  /** a new question is coming; `ear`: it can only be known by listening */
  open(at: number, ear = false) { this.shownAt = at; this.last = at; this.heardAt = null; this.first = null; this.ok = true; this.ear = ear; }
  /** it stands on the screen completely */
  shown(at: number) { if (this.first === null) { this.shownAt = at; this.last = at; } }
  /** its reading ended by itself */
  heard(at: number) { if (this.first === null) { this.heardAt = at; this.last = at; } }
  touch(at: number) { if (at - this.last > IDLE) this.ok = false; if (this.first === null) { this.first = at; if (this.ear && this.heardAt === null) this.ok = false; } this.last = at; }
  /** the app was left, or the game was stopped */
  spoil() { this.ok = false; }
  /** time to the first touch and to the finished answer */
  read(at: number): { firstTapMs: number; submitMs: number; timeValid: boolean } {
    const from = this.heardAt ?? this.shownAt, first = this.first ?? at;
    return { firstTapMs: Math.max(0, Math.round(first - from)), submitMs: Math.max(0, Math.round(at - from)), timeValid: this.ok && at - this.last <= IDLE };
  }
}
