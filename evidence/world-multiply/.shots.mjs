import { BASE, phone } from '/home/claude/number-train/tools/browser.mjs';
const P = {
 'm-1': ['compare','match-picture','fix-mistake','number-line','color-array','next-step','choose-number','build-bar'],
 'm-2': ['match-picture','color-array','next-step','flash','fix-mistake','word-problem'],
 'm-3': ['next-step','color-array','match-pairs','fix-mistake','next-step','fill-box','fastest-way'],
 'm-4': ['match-picture','next-step','fill-box','fill-box','next-step','fill-box','fastest-way'],
 'm-5': ['fact-family','flash','word-problem','choose-number','make-question','type-answer','next-step','word-problem'],
 'm-6': ['build-number','build-number','next-step','fill-box','fill-box','order-steps','fastest-way','round'],
 'm-7': ['written','written','fix-mistake','fix-mistake','written','word-problem'],
 'm-8': ['next-step','fill-box','written','written','fix-mistake','written','written','fastest-way'],
};
const only = process.argv[2];
const groups = [['m-1','m-2'],['m-3','m-4'],['m-5','m-6'],['m-7','m-8']];
await phone(async (page) => {
  page.setDefaultTimeout(60000);
  for (const [i, g] of groups.entries()) {
    if (only && only !== String(i)) continue;
    const shots = [];
    for (const st of g) for (const [k, t] of P[st].entries()) {
      const id = `${st}-${k + 1}`;
      await page.goto(`${BASE}/preview/widgets.html?lesson=${id}&type=${t}&level=${/build|written|fill|order|fix|make|flash|family/.test(t) ? 2 : 3}&seed=5&variant=ar-arab`);
      try { await page.waitForSelector('#root *', { timeout: 20000 }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(900); } catch {}
      shots.push([`${id} ${t}`, (await page.screenshot()).toString('base64')]);
    }
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(5,236px);gap:4px;background:#333;font:13px sans-serif">${shots.map(([n, b]) => `<div style="color:#fff">${n}<br><img width=236 src="data:image/png;base64,${b}"></div>`).join('')}</body>`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `/home/claude/number-train/evidence/world-multiply/sheet-${i + 1}.png`, fullPage: true });
    await page.setViewportSize({ width: 375, height: 667 });
  }
}, { w: 375, h: 667, scale: 1, touch: false });
