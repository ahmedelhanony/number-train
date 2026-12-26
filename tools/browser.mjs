/**
 * Phone browser for previews and checks. Run through tools/browser.sh so that no more than two browsers are open at once.
 *   import { phone } from '../tools/browser.mjs';
 *   await phone(async (page, shot) => { await page.goto(BASE + '/preview/shapes.html'); await shot('out.png'); }, { w: 390, h: 844 });
 * Every console error and failed request is collected and printed; the script exits with 1 when there is any.
 */
import { chromium } from '@playwright/test';
export const BASE = process.env.BASE ?? 'http://localhost:5173';
export async function phone(run, { w = 390, h = 844, scale = 2, touch = true, reduced = false } = {}) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch, locale: 'ar-EG', reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location()?.url ?? '')) errors.push(`${m.text()} ${m.location()?.url ?? ''}`); });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText ?? '')) errors.push(`${r.url()} ${r.failure()?.errorText}`); });
    const shot = (path, opt = {}) => page.screenshot({ path, ...opt });
    await run(page, shot, ctx);
  } finally { await browser.close(); }
  if (errors.length) { console.error('PAGE ERRORS\n' + [...new Set(errors)].slice(0, 20).join('\n')); process.exitCode = 1; }
  return errors;
}
