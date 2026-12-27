/** One child plays a whole lesson on a phone by touch, leaves in the middle and comes back. Owner: LESSON.
 *  tools/browser.sh node preview/lesson.play.mjs [lesson=a-3-3] [variant=ar-arab] [shots-dir] [WxH] [slips=0] [screen=lesson] [extra query] */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { build } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BASE, phone } from '../tools/browser.mjs';
import { audit } from './audit.mjs';
const [lesson = 'a-3-3', variant = 'ar-arab', dir = '/tmp/lesson/journey', size = '375x667', slips = '0', screen = 'lesson', extra = ''] = process.argv.slice(2), [w, h] = size.split('x').map(Number), out = `/tmp/lesson/play-${process.pid}`;
mkdirSync(dir, { recursive: true }); await build({ configFile: false, logLevel: 'error', build: { ssr: 'preview/play.ts', outDir: out, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'play.mjs' } } } });
const { solveByTouch } = await import(pathToFileURL(`${out}/play.mjs`).href), shots = [], notes = new Set(), url = `${BASE}/preview/lesson.html?screen=${screen}&lesson=${lesson}&variant=${variant}${extra}`;
let report = '';
const t0 = Date.now(), budget = 255_000, note = (x) => { report += `${((Date.now() - t0) / 1000).toFixed(0)}s ${x}\n`; };
await phone(async (page) => { try {
  page.setDefaultTimeout(4000);
  const tapAt = async (sel) => { await page.waitForFunction((s) => [...document.querySelectorAll(s)].some((x) => getComputedStyle(x).visibility !== 'hidden' && !x.disabled), sel); const p = await page.evaluate((s) => { const x = [...document.querySelectorAll(s)].find((e) => getComputedStyle(e).visibility !== 'hidden' && !e.disabled), r = x.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel); await page.touchscreen.tap(...p); await page.waitForTimeout(20); };
  const hands = { tap: tapAt, wait: (ms) => page.waitForTimeout(ms), has: (s) => page.evaluate((x) => !!document.querySelector(x), s), async key(k, sel) { if (sel) { await page.focus(sel); await page.keyboard.press(k); return; } if (!(await hands.has('.pad'))) return tapAt(`[data-key="${k}"]`); await tapAt(`.pad button:nth-of-type(${k === 'Enter' ? 12 : k === 'r' ? 13 : k === '0' ? 11 : k})`); } };
  const snap = async (name) => { if (shots.some((s) => s[0] === name)) return; shots.push([name, await page.screenshot({ type: 'png' })]); for (const x of await audit(page, { digits: variant.endsWith('arab') ? 'arab' : 'latn' })) notes.add(`${name}: ${x}`); };
  const state = () => page.evaluate(() => { const st = document.querySelector('.q-shell'), id = st?.dataset.question, app = window.__app?.getState(); let q = null; if (id) for (let i = 0; i < localStorage.length; i++) { const x = JSON.parse(localStorage.getItem(localStorage.key(i)) ?? 'null')?.value; if (x?.q?.id === id && x.todo) q = x.q; } const c = app?.children['child-1'];
    return { route: app?.route.name, phase: st?.dataset.phase, id, q, solve: !!document.querySelector('[data-solved]:not([disabled])'), page: document.querySelector('[data-stop]') ? document.querySelector('[data-screen]')?.dataset.screen : document.querySelector('[data-go]') ? 'cover' : null, how: document.querySelector('[data-how]')?.dataset.how ?? null, race: !!document.querySelector('.q-shell') && !!document.querySelector('[data-pause]') && !q && !!id, text: document.querySelector('.q-sum')?.innerText, modes: c && Object.entries(Object.groupBy(c.attempts, (a) => a.mode)).map(([m, l]) => `${m} ${l.length}`).join(', '), done: c?.doneLessons.at(-1), stars: c?.stars, best: c?.best, half: c?.halfLesson, cards: c?.cards.length, tickets: c?.tickets }; });
  await page.goto(`${url}&fresh=1`); await page.waitForFunction(() => window.__app?.getState().route.name !== 'who'); await page.waitForTimeout(700);
  let left = false, wrongs = Number(slips), last = '', still = 0, home = 0;
  let tries = 0, on = '';
  for (let i = 0; i < 900; i++) {
    if (Date.now() - t0 > budget) { note('out of time'); await snap('out of time'); break; }
    const s = await state(), sig = JSON.stringify([s.route, s.phase, s.id, s.how, s.page]); still = sig === last ? still + 1 : 0; last = sig; if (still > 40) { note(`STUCK ${sig}`); await snap('stuck'); break; }
    if (s.route === 'garden' || s.route === 'train' || s.route === 'certificate') { if (home++ === 0 && s.done !== lesson && screen === 'lesson') { await page.goto(url); await page.waitForTimeout(900); continue; } break; }
    if (s.solve) { await snap('solution'); await tapAt('[data-solved]'); continue; }
    if (s.phase === 'open' && s.q) {
      if (i > 8 && !left && s.route === 'practice') { left = true; const before = s.id; await tapAt('[data-pause]'); await page.waitForTimeout(150); await snap('pause'); await page.goto(url); await page.waitForTimeout(900); await snap('come back'); await tapAt('[data-go]'); await page.waitForSelector('[data-phase="open"]'); const now = await state(); note(`came back to the same question: ${now.id === before}`); continue; }
      tries = on === s.id ? tries + 1 : 0; on = s.id; if (tries > 2) { note(`does not go on: ${s.q.type} L${s.q.level} ${s.q.prompt} ${s.q.answer}`); await snap(`stuck ${s.q.type}`); for (let k = 0; k < 3; k++) await tapAt('[data-help]').catch(() => {}); await page.waitForSelector('[data-solved]:not([disabled])', { timeout: 20000 }).catch(() => {}); if (tries > 4) break; continue; }
      await page.waitForTimeout(300); if (tries === 0) note(`${s.route} ${s.q.type} L${s.q.level} ${s.q.prompt}`); await snap(`${s.route} ${s.q.type} L${s.q.level}`); const wrong = wrongs > 0 && (s.route === 'practice' || s.route === 'test') && s.q.type !== 'trace-digit'; if (wrong) wrongs--;
      try { await solveByTouch(s.q, !wrong, hands); } catch (e) { note(`cannot play ${s.q.type} L${s.q.level} ${s.q.prompt}: ${String(e).split('\n')[0]}`); await snap(`fail ${s.q.type}`); }
      await page.waitForFunction((id) => document.querySelector('.q-shell')?.dataset.question !== id || document.querySelector('.q-shell')?.dataset.phase !== 'open', s.id, { timeout: 4000 }).catch(() => {}); continue;
    }
    if (s.phase === 'open' && s.race && s.text) { await snap('race'); const n = s.text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s/g, '').replace('−', '-').replace('×', '*').replace('÷', '/'), m = n.match(/^(\d*)([+\-*/])(\d*)=(\d*)$/); if (m) { const [, a, op, b, c] = m; const f = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y }; const v = c === '' ? f[op](+a, +b) : b === '' ? (op === '+' ? +c - +a : op === '-' ? +a - +c : op === '*' ? +c / +a : +a / +c) : op === '+' ? +c - +b : op === '-' ? +c + +b : op === '*' ? +c / +b : +c * +b; try { for (const d of String(v)) await hands.key(d); await hands.key('Enter'); } catch { /* the minute was over while typing */ } } await page.waitForTimeout(300); continue; }
    if (s.how === '') { await snap('how'); await tapAt('[data-way="count"], [data-way="own"], [data-way]'); await page.waitForTimeout(300); await snap('how chosen'); continue; }
    if (s.page) { await page.waitForTimeout(1000); await snap(`${s.page}${s.route === 'practice' || s.route === 'test' ? ` ${await page.evaluate(() => document.querySelector('.q-stop-line')?.innerText.slice(0, 12) ?? '')}` : ''}`); await tapAt('[data-go]').catch(() => {}); await page.waitForTimeout(120); continue; }
    await page.waitForTimeout(200);
  }
  const s = await state(); note(`${lesson} ${variant}: route ${s.route}, done ${s.done}, stars ${JSON.stringify(s.stars)}, best ${JSON.stringify(s.best)}, tickets ${s.tickets}, cards ${s.cards}, attempts ${s.modes}`);
} catch (e) { note(`stopped: ${String(e).split('\n').slice(0, 3).join(' ')}`); } }, { w, h, scale: 1 });
const each = 236, k = each / w, rows = Math.ceil(shots.length / 5), H = Math.round(h * k) + 22, c = createCanvas(5 * (each + 4), rows * H), g = c.getContext('2d'); g.fillStyle = '#23323d'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.font = '13px sans-serif';
for (const [i, [name, png]] of shots.entries()) { const x = (i % 5) * (each + 4), y = Math.floor(i / 5) * H; g.fillText(name, x + 4, y + 15); g.drawImage(await loadImage(png), x, y + 20, each, h * k); }
const single = `/tmp/lesson/shots/${screen}-${lesson}-${variant}`; mkdirSync(single, { recursive: true }); for (const [name, png] of shots) writeFileSync(`${single}/${name.replace(/[^\w-]+/g, '_')}.png`, png);
writeFileSync(`${dir}/${screen}-${lesson}-${variant}.png`, c.toBuffer('image/png')); writeFileSync(`${dir}/${screen}-${lesson}-${variant}.txt`, report + [...notes].join('\n') + '\n'); console.log(report + ([...notes].slice(0, 24).join('\n') || 'audit clean'));
