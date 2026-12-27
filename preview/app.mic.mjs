/** Records a name with a made-up microphone, then with none; and a phone lying on its side. tools/browser.sh node preview/app.mic.mjs */
import { chromium } from '@playwright/test';
const BASE = process.env.BASE ?? 'http://localhost:5173', exe = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'; let bad = 0;
const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'NO '} ${name} ${ok ? '' : more}`); };
for (const mic of [true, false]) {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', ...(mic ? ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] : ['--deny-permission-prompts'])] }), ctx = await b.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, ...(mic ? { permissions: ['microphone'] } : {}) }), page = await ctx.newPage();
  await page.goto(`${BASE}/preview/app.html?screen=name-audio&state=early`); await page.waitForSelector('.mic'); await page.click('.mic');
  if (mic) {
    await page.waitForSelector('.recorder .btn:not(.quiet)', { timeout: 9000 }).catch(() => undefined); check('two seconds are recorded and can be heard', (await page.locator('.recorder .btn').count()) === 3); await page.screenshot({ path: 'evidence/app/name-heard.png' }); await page.click('.recorder .btn:not(.quiet)'); await page.waitForTimeout(500);
    const got = await page.evaluate(() => new Promise((done) => { const q = indexedDB.open('number-train'); q.onsuccess = () => { const tx = q.result.transaction(['files', 'children']), f = tx.objectStore('files').get('name/c0'), c = tx.objectStore('children').get('c0'); tx.oncomplete = () => done({ type: f.result?.type, size: f.result?.size, kind: c.result?.profile.nameAudio.kind }); }; }));
    check('the name is kept as a short WAV', got.type === 'audio/wav' && got.size > 4000 && got.size < 300_000 && got.kind === 'recorded', JSON.stringify(got));
  } else { await page.waitForSelector('.recorder .notice', { timeout: 26_000 }).catch(() => undefined); check('without a microphone "choose a sound file" is the main button at once', (await page.locator('.recorder .btn:not(.quiet)').count()) === 1 && (await page.locator('.recorder .notice').count()) === 1); }
  if (!mic) { await page.setViewportSize({ width: 740, height: 360 }); await page.waitForTimeout(400); check('a phone on its side is asked to turn', (await page.locator('.over .turn').count()) === 1); await page.screenshot({ path: 'evidence/app/turn.png' }); await page.setViewportSize({ width: 375, height: 667 }); await page.waitForTimeout(300); check('and goes on where it was', (await page.locator('.over').count()) === 0 && (await page.locator('.recorder').count()) === 1); }
  await b.close();
}
process.exitCode = bad ? 1 : 0;
