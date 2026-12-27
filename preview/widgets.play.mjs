/** A child on a phone: every question type by real touches and pulls, to a right and to a wrong answer; the recorded attempt is compared. Owner: LESSON.
 *  tools/browser.sh node preview/widgets.play.mjs [variant=ar-arab] [from] [to] [set=samples] */
import { build } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BASE, phone } from '../tools/browser.mjs';
const [variant = 'ar-arab', from = '0', to = '99', set = 'samples'] = process.argv.slice(2), out = '/tmp/lesson/play'; mkdirSync(out, { recursive: true });
await build({ configFile: false, logLevel: 'error', build: { ssr: 'preview/play.ts', outDir: out, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'play.mjs' } } } });
const { solveByTouch } = await import(pathToFileURL(`${out}/play.mjs`).href);
const rows = []; let bad = 0;
await phone(async (page, _shot, ctx) => {
  page.setDefaultTimeout(6000); const cdp = await ctx.newCDPSession(page);
  const spot = (sel) => page.evaluate((s) => { const list = [...document.querySelectorAll(s)].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && getComputedStyle(x).visibility !== 'hidden'; }), r = list[0]?.getBoundingClientRect(); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2, l: r.x, t: r.y, w: r.width, h: r.height } : null; }, sel);
  const finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
  const pull = async (pts) => { await finger('touchStart', pts[0]); for (const p of pts.slice(1)) await finger('touchMove', p); await finger('touchEnd'); };
  const between = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
  const hands = {
    async tap(sel) { await page.waitForFunction((s) => [...document.querySelectorAll(s)].some((x) => getComputedStyle(x).visibility !== 'hidden'), sel); const p = await spot(sel); await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(25); },
    async key(k, sel) {
      if (sel) { await page.focus(sel); await page.keyboard.press(k); return; }
      const pad = await page.evaluate(() => !!document.querySelector('.pad')); if (!pad) { await hands.tap(`[data-key="${k}"]`); return; }
      const i = k === 'Enter' ? 12 : k === 'r' ? 13 : k === '0' ? 11 : Number(k); await hands.tap(`.pad button:nth-of-type(${i})`);
    },
    wait: (ms) => page.waitForTimeout(ms), has: async (sel) => !!(await spot(sel)),
  };
  /** the widgets that are pulled get a real pull */
  async function play(q, right) {
    const w = q.widget;
    if (w.w === 'line') { const b = await spot('.q-line'), v = Number(q.answer) + (right ? 0 : w.step), x = (n) => b.l + 26 + ((n - w.from) / (w.to - w.from)) * (b.w - 52); await pull(between({ x: x(w.from), y: b.t + 110 }, { x: x(v), y: b.t + 120 }, 12)); for (let i = 0; i < 6; i++) { const at = Number(await page.getAttribute('.q-line', 'data-at')); if (at === v) break; await hands.tap(`.q-steppers button:${at > v ? 'first' : 'last'}-child`); } return hands.tap('[data-done]'); }
    if (w.w === 'cells') { const b = await spot('.q-cells'), [r, c] = q.answer.split('x').map(Number), at = (y, x) => ({ x: b.l + ((x - 0.5) * b.w) / w.cols, y: b.t + ((y - 0.5) * b.h) / w.rows }); await pull(between(at(1, 1), at(r + (right ? 0 : 1), c))); return hands.tap('[data-done]'); }
    if (w.w === 'trace') { const b = await spot('.q-trace > svg'), paths = await page.$$eval('.q-road', (l) => l.map((e) => { const n = e.getTotalLength(); return Array.from({ length: 41 }, (_, i) => { const p = e.getPointAtLength((n * i) / 40); return [p.x, p.y]; }); })); for (const p of paths) await pull(p.map(([x, y]) => ({ x: b.l + ((x + 4) * b.w) / 130, y: b.t + ((y - 3) * b.h) / 160 }))); return; }
    if (q.type === 'drag-number' || w.w === 'order' && !q.type.endsWith('steps') || w.w === 'bar' || w.w === 'sort' || w.w === 'place') {
      const carry = async (a, b) => { const x = await spot(a), y = await spot(b); await pull(between(x, y)); await page.waitForTimeout(60); };
      if (q.type === 'drag-number') return carry(`[data-choice="${right ? q.answer : q.choices.find((c) => c.value !== q.answer).value}"]`, '[data-drop="slot:0"]');
      if (w.w === 'place') { const n = Number(q.answer) - (right ? 0 : 1); for (let i = 0; i < n; i++) await carry('.q-carry', '[data-drop="bed"]'); return hands.tap('[data-done]'); }
      const list = q.answer.split(','); if (!right && w.w !== 'sort') [list[0], list[1]] = [list[1], list[0]];
      for (let i = 0; i < list.length; i++) await (w.w === 'sort' ? carry(`[data-item="${i}"]`, `[data-bin="${right || i ? list[i] : 1 - Number(list[i])}"]`) : carry(`[data-item="${list[i]}"]`, `[data-drop="at:${i}"]`));
      return hands.tap('[data-done]');
    }
    return solveByTouch(q, right, hands);
  }
  const total = set === 'samples' ? 52 : 20;
  for (let n = Number(from); n < Math.min(total, Number(to)); n++) for (const right of [true, false]) {
    await page.goto(`${BASE}/preview/widgets.html?${set === 'samples' ? 'q' : 'more'}=${n}&variant=${variant}`); await page.waitForFunction(() => document.querySelector('[data-phase="open"] .q-stage, [data-phase="open"] .qs')); await page.waitForTimeout(380);
    const q = await page.evaluate(() => window.__question), only = q.type === 'trace-digit' || (q.type === 'written' && q.level === 1); if (!right && only) continue;
    const t0 = Date.now(); let a = null, why = '';
    try { await play(q, right); await page.waitForFunction(() => window.__attempts.length > 0); a = (await page.evaluate(() => window.__attempts))[0]; } catch (e) { why = String(e).split('\n')[0].slice(0, 120); }
    const took = Date.now() - t0, named = !right && q.choices.find((c) => c.value === a?.answer)?.errorType;
    if (a) why = [a.correct === right ? '' : `correct=${a.correct}`, a.firstTry ? '' : 'firstTry', right && a.answer !== q.answer ? `answer ${a.answer}` : '', named && a.errorType !== named ? `errorType ${a.errorType}` : '', a.support === q.level && a.cardId === q.cardId && a.lessonId === q.lessonId && a.mode === 'learn' ? '' : 'record', a.firstTapMs >= 0 && a.firstTapMs <= a.submitMs && a.submitMs <= took + 900 ? '' : `time ${a.firstTapMs}/${a.submitMs}/${took}`].filter(Boolean).join(' ');
    if (why) bad++; rows.push(`${why ? 'FAIL' : 'ok  '} ${variant} ${q.type} L${q.level} ${q.prompt} ${right ? 'right' : 'wrong'} -> ${a?.answer ?? '-'} ${a ? `${a.firstTapMs}/${a.submitMs} ms ${a.errorType ?? ''}${a.step ? ` step ${a.step}` : ''}` : ''} ${why}`);
  }
}, { w: 375, h: 667, scale: 1 });
mkdirSync('evidence/lesson', { recursive: true }); writeFileSync(`evidence/lesson/play-${set}-${variant}.txt`, rows.join('\n') + '\n');
console.log(rows.filter((r) => r.startsWith('FAIL')).join('\n')); console.log(`${rows.length - bad} of ${rows.length} right`); if (bad) process.exitCode = 1;
