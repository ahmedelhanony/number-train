/**
 * Plays the real app by touch: a child registers alone, a parent makes a code and adds a child with the same name, reload, wrong codes,
 * backup on one phone and restore on another, erase. Prints one line per check.   tools/browser.sh node preview/app.flow.mjs
 */
import { mkdtempSync } from 'node:fs';
import { phone, BASE } from '../tools/browser.mjs';
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'NO '} ${name} ${ok ? '' : more}`); };
const at = (page) => page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-screen'));
const data = (page) => page.evaluate(() => new Promise((done) => { const q = indexedDB.open('number-train'); q.onsuccess = () => { const r = q.result.transaction(['children', 'app']), a = r.objectStore('children').getAll(), b = r.objectStore('app').get('order'), c = r.objectStore('app').get('settings'); r.oncomplete = () => done({ kids: a.result, order: b.result, settings: c.result }); }; }));
const next = async (page) => { await page.click('.foot .btn'); await page.waitForTimeout(260); };
const code = async (page, digits) => { for (const d of digits) { await page.click(`.pad button:nth-child(${d})`); await page.waitForTimeout(60); } await page.waitForTimeout(500); };
const go = (page, sel) => page.click(sel).then(() => page.waitForTimeout(450));
let file;

await phone(async (page, _shot, ctx) => {
  await page.goto(BASE + '/'); await page.waitForSelector('[data-screen]'); check('opens on the first screen', (await at(page)) === 'start');
  await go(page, '.door:nth-child(1)'); check('the child registers', (await at(page)) === 'register');
  await page.fill('.input', 'يوسف'); await next(page); await go(page, '.pick button:nth-child(1)'); await next(page);
  for (let i = 0; i < 4; i++) await go(page, '.age-row .round:last-child'); await next(page); await go(page, '.pick button:nth-child(1)'); await next(page); await go(page, '.pick button:nth-child(1)'); await next(page);
  await go(page, '.pick button:nth-child(2)'); await next(page); await go(page, '.pick button:nth-child(6)'); await next(page); await page.waitForTimeout(500);
  let d = await data(page); const p = d.kids[0]?.profile; check('and goes to the placement game', (await at(page)) === 'placement', await at(page));
  check('his file is right', p?.name === 'يوسف' && p.age === 7 && p.digits === 'arab' && p.registeredBy === 'child' && p.nameAudio.kind === 'library' && d.kids[0].placementDraft?.state.start === 8, JSON.stringify(p));
  await page.reload(); await page.waitForSelector('.window'); check('after a reload: who is playing', (await at(page)) === 'who');

  await go(page, '.who .btn'); check('the parent has to make a code first', (await at(page)) === 'parent-code'); await code(page, '1234'); await code(page, '1235'); check('two different codes start again', (await page.locator('.notice').count()) === 1);
  await code(page, '1234'); await code(page, '1234'); await page.fill('.input', 'شجرة المانجو'); await next(page); await page.waitForTimeout(700); d = await data(page);
  check('the code is kept only as a hash', d.settings.code && !d.settings.code.includes('1234') && !JSON.stringify(d.settings).includes('المانجو')); check('the child who registered alone is still there', d.kids.length === 1 && d.kids[0].profile.registeredBy === 'child');
  await page.reload(); await page.waitForSelector('.window'); await go(page, '.window.new'); await go(page, '.door:nth-child(2)'); check('the code is asked again after a reload', (await at(page)) === 'parent-code');
  for (let i = 0; i < 5; i++) await code(page, '9999'); check('five wrong codes: a short wait', (await page.locator('.pad button:disabled').count()) >= 11); await page.reload(); await page.waitForSelector('.window'); await go(page, '.window.new'); await go(page, '.door:nth-child(2)'); check('a reload does not skip the wait', (await page.locator('.pad button:disabled').count()) >= 11);
  await page.evaluate(() => window.__clock.move(31_000)); await page.reload(); await page.waitForSelector('.window'); await page.evaluate(() => window.__clock.move(31_000)); await go(page, '.window.new'); await go(page, '.door:nth-child(2)');
  await go(page, '.text-btn'); await page.fill('.input', 'شجره المانجو'); await next(page); await page.waitForTimeout(600); check('the recovery word opens a new code', (await page.locator('.dots').count()) === 1); await code(page, '2468'); await code(page, '2468'); await page.waitForTimeout(600);
  check('then the new child form opens', (await at(page)) === 'child', await at(page)); await page.fill('.input', 'يوسف'); check('the same name is noticed', (await page.locator('.field small').first().innerText()).includes('الصورة'));
  await go(page, '.field:nth-child(2) button:nth-child(1)'); await go(page, '.field:nth-child(3) button:nth-child(6)'); await go(page, '.field:nth-child(4) button:nth-child(2)'); await next(page); await page.waitForTimeout(300); check('then the sound of the name', (await at(page)) === 'name-audio'); await go(page, '.body > .btn:not(.quiet)');
  check('then the starting point', (await at(page)) === 'start-point'); await go(page, '.answers button:nth-child(8)'); await next(page); await go(page, '.btn.ticket'); d = await data(page); const two = d.kids.map((k) => k.profile);
  check('two children, same name, different pictures', two.length === 2 && two[0].avatar !== two[1].avatar && two.every((x) => x.name === 'يوسف')); const second = d.kids.find((k) => k.profile.registeredBy === 'parent'); check('English gets 123 and the parent’s answer sets the first gate', second.profile.lang === 'en' && second.profile.digits === 'latn' && second.placementDraft.state.start === 19, JSON.stringify(second.profile));

  await page.reload(); await page.waitForSelector('.window'); await go(page, '.who .btn'); await code(page, '2468'); await page.evaluate(() => 0); check('the parent page is behind the code', (await at(page)) === 'parent', await at(page));
  await page.goto(BASE + '/'); await page.waitForSelector('.window'); const dir = mkdtempSync('/tmp/nt-'); await page.evaluate(() => { delete Navigator.prototype.canShare; });
  // settings by the reminder on "who": three days played, long ago
  await page.evaluate(() => new Promise((done) => { const q = indexedDB.open('number-train'); q.onsuccess = () => { const tx = q.result.transaction('children', 'readwrite'), st = tx.objectStore('children'), g = st.getAll(); g.onsuccess = () => { for (const k of g.result) if (k.profile.registeredBy === 'child') st.put({ ...k, daysPlayed: ['a', 'b', 'c'], tickets: 7, profile: { ...k.profile, createdAt: Date.now() - 20 * 86400000 } }, k.profile.id); }; tx.oncomplete = () => done(0); }; }));
  await page.reload(); await page.waitForSelector('.window'); check('the backup reminder shows after two weeks', (await page.locator('.who .notice').count()) === 1); await go(page, '.who .notice'); await code(page, '2468'); await page.waitForTimeout(300); check('and leads to the settings', (await at(page)) === 'settings', await at(page));
  await page.evaluate(() => { delete Navigator.prototype.canShare; }); const [got] = await Promise.all([page.waitForEvent('download'), page.click('.card .rows .btn:has-text("احفظ نسخة")')]); file = `${dir}/${got.suggestedFilename()}`; await got.saveAs(file); check('a backup file comes out', /^number-train-.+\.json$/.test(got.suggestedFilename()), got.suggestedFilename());
  await page.click('.card .rows .btn:has-text("امسح ملف")'); await page.waitForTimeout(300); await page.click('.dialog .danger'); await page.waitForTimeout(300); check('erasing asks twice', (await page.locator('.dialog .danger').count()) === 1 && (await data(page)).kids.length === 2); await page.click('.dialog .danger'); await page.waitForTimeout(500); d = await data(page); check('then the child is gone and the other stays', d.kids.length === 1 && d.kids[0].profile.registeredBy === 'parent' && d.order.length === 1, JSON.stringify(d.order));
  const hidden = await ctx.newPage(); await hidden.goto('about:blank'); await hidden.bringToFront(); await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(300); check('in the background the parent pages close', (await at(page)) === 'parent-code', await at(page)); await hidden.close();
}, { w: 390, h: 844, scale: 1 });

await phone(async (page) => {
  await page.goto(BASE + '/'); await page.waitForSelector('[data-screen]'); await page.setInputFiles('input[type=file]', file); await page.waitForTimeout(700); const d = await data(page), k = d.kids[0];
  check('on a new phone the backup brings the child back', (await at(page)) === 'who' && d.kids.length === 1 && k.tickets === 7 && k.placementDraft?.state.start === 8, JSON.stringify(k?.profile ?? null));
  await page.evaluate(() => new Promise((done) => { const q = indexedDB.open('number-train'); q.onsuccess = () => { const tx = q.result.transaction(['children'], 'readwrite'); tx.objectStore('children').clear(); tx.oncomplete = () => done(0); }; }));
  await page.reload(); await page.waitForSelector('[data-screen]'); check('a wiped storage opens the restore screen', (await at(page)) === 'problem' && (await page.locator('input[type=file]').count()) === 1); await page.setInputFiles('input[type=file]', file); await page.waitForTimeout(700); check('and the file repairs it', (await at(page)) === 'who');
}, { w: 375, h: 667, scale: 1 });
console.log(bad ? `${bad} checks failed` : 'all checks passed'); process.exitCode ||= bad ? 1 : 0;
