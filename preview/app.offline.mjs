/**
 * The installed app without a connection, on a production build in its own folder and on its own port (never 5173).
 *   npx vite build --outDir /tmp/nt-dist --emptyOutDir && tools/browser.sh node preview/app.offline.mjs /tmp/nt-dist
 */
import { createServer } from 'node:http';
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { phone } from '../tools/browser.mjs';
const from = process.argv[2] ?? '/tmp/nt-dist', dir = '/tmp/nt-site', PORT = 5199, URL0 = `http://localhost:${PORT}/app/`; let bad = 0;
const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'NO '} ${name} ${ok ? '' : more}`); };
rmSync(dir, { recursive: true, force: true }); cpSync(from, dir, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
let up = true; const asked = [];
const server = createServer((q, r) => { const path = decodeURIComponent(q.url.split('?')[0]).replace(/^\/app\//, '') || 'index.html'; asked.push(path); try { if (!up) { q.socket.destroy(); return; } const body = readFileSync(join(dir, path)); r.writeHead(200, { 'content-type': TYPE[extname(path)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(body); } catch { r.writeHead(404); r.end('no'); } }).listen(PORT);
/** the same app as a new version: every script has another name, as after a real build */
function newVersion() {
  const list = readdirSync(join(dir, 'assets')).filter((f) => f.endsWith('.js')), name = (f) => f.replace(/-([\w-]{8})\.js$/, (_, x) => `-${[...x].reverse().join('').replace(/^-/, 'z')}.js`), texts = ['index.html', ...readdirSync(join(dir, 'assets')).filter((f) => /\.(js|css)$/.test(f)).map((f) => `assets/${f}`)];
  for (const p of texts) writeFileSync(join(dir, p), list.reduce((t, f) => t.replaceAll(f, `\u0001${name(f)}`), readFileSync(join(dir, p), 'utf8')).replaceAll('\u0001', ''));
  for (const f of list) renameSync(join(dir, 'assets', f), join(dir, 'assets', name(f)));
  return /index-([\w-]+)\.js/.exec(readFileSync(join(dir, 'index.html'), 'utf8'))[1];
}

await phone(async (page, _s, ctx) => {
  await page.goto(URL0); await page.waitForSelector('[data-screen]'); await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20000 }).catch(() => undefined);
  const kept = await page.evaluate(async () => { const names = (await caches.keys()).filter((k) => k.startsWith('nt-app-')); return { names, files: (await (await caches.open(names[0])).keys()).map((r) => new URL(r.url).pathname.split('/').pop()) }; });
  const want = readdirSync(join(dir, 'assets')).filter((f) => /\.(js|css|woff2)$/.test(f)), miss = want.filter((f) => !kept.files.includes(f)); check(`the whole app is kept (${want.length} files)`, kept.names.length === 1 && !miss.length, miss.slice(0, 6).join(' '));
  check('and the page, the manifest and the icons', ['index.html', 'manifest.webmanifest', 'icon-192.png', 'maskable-512.png'].every((f) => kept.files.includes(f)));
  up = false; await ctx.setOffline(true); await page.reload(); await page.waitForSelector('[data-screen]', { timeout: 15000 }); check('it opens without a connection', (await page.locator('[data-screen=start]').count()) === 1);
  await page.click('.door:nth-child(1)'); await page.waitForSelector('[data-screen=register]'); await page.fill('.input', 'طفل'); check('screens that were never opened work too', (await page.locator('.line-way').count()) === 1);
  const letters = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 24px "Baloo Bhaijaan 2"', 'أ٣') && document.fonts.check('600 20px Cairo', 'أ'); }); check('with the right letters', letters);
  await ctx.setOffline(false); up = true;
  // a kept film is answered in parts
  const ranges = await page.evaluate(async () => { const url = './media/video/ar-arab/a-1-1.mp4', c = await caches.open('nt-media'); await c.put(url, new Response(new Uint8Array(1000).map((_, i) => i % 251), { headers: { 'content-type': 'video/mp4' } })); const get = async (range) => { const r = await fetch(url, { headers: { Range: range } }), b = new Uint8Array(await r.arrayBuffer()); return [r.status, r.headers.get('content-range'), b.length, b[0]]; }; return [await get('bytes=0-1'), await get('bytes=900-'), await get('bytes=-10'), (await get('bytes=5000-')).slice(0, 2)]; });
  check('film parts: 206 with the right bytes', JSON.stringify(ranges) === JSON.stringify([[206, 'bytes 0-1/1000', 2, 0], [206, 'bytes 900-999/1000', 100, 900 % 251], [206, 'bytes 990-999/1000', 10, 990 % 251], [416, 'bytes */1000']]), JSON.stringify(ranges));

  // a new version arrives while a child is registering: nothing is cut
  await page.goto(URL0); await page.waitForSelector('[data-screen]'); await page.click('.door:nth-child(1)'); await page.waitForSelector('[data-screen=register]'); await page.fill('.input', 'طفل'); const fresh = newVersion();
  await page.evaluate(async (v) => { const reg = await navigator.serviceWorker.register(`./sw.js?v=${v}`); await new Promise((ok) => { const see = () => (reg.waiting ? ok(0) : setTimeout(see, 100)); see(); }); }, fresh); await page.waitForTimeout(1500);
  check('a new version waits while a child is busy', (await page.inputValue('.input')) === 'طفل' && (await page.locator('[data-screen=register]').count()) === 1);
  await page.reload(); await page.waitForSelector('[data-screen=start]'); await page.waitForFunction((v) => document.querySelector('script[src*="index-"]')?.src.includes(v), fresh, { timeout: 15000 }).catch(() => undefined);
  check('and starts on a calm screen', await page.evaluate((v) => document.querySelector('script[src*="index-"]').src.includes(v), fresh)); await page.waitForTimeout(600); check('the old one is cleaned away', JSON.stringify(await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('nt-app-')))) === `["nt-app-${fresh}"]`);
  const strange = asked.filter((x) => /^https?:/.test(x)); check('no request to another site', strange.length === 0);
}, { w: 390, h: 844, scale: 1 }).catch((e) => { bad++; console.log('NO ', String(e).slice(0, 400)); });
server.close(); console.log(bad ? `${bad} checks failed` : 'all checks passed'); process.exit(bad ? 1 : 0);
