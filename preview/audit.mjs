/**
 * Checks what a child sees: small or crowded buttons, cut text, things outside the screen, buttons under something else, weak contrast, wrong digits.
 *   import { audit } from './audit.mjs';  const list = await audit(page, { digits: 'arab' });   // [] when all is well
 *   tools/browser.sh node preview/audit.mjs "/preview/app.html?screen=train" 375x667 390x844
 * The smallest button is 56px, or 80px inside [data-world="garden"]. `data-audit="skip"` on an element leaves it and its children out.
 */
import { pathToFileURL } from 'node:url';
import { phone, BASE } from '../tools/browser.mjs';

export async function audit(page, { min, digits, scroll = false } = {}) {
  return page.evaluate(({ min, digits, scroll }) => {
    const out = [], W = innerWidth, H = innerHeight, seen = new Set();
    const say = (kind, e, more = '') => { const t = (e.getAttribute?.('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40), line = `${kind}: <${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/)[0]}` : ''}> "${t}" ${more}`.trim(); if (!seen.has(line)) { seen.add(line); out.push(line); } };
    const modal = document.querySelector('dialog[open]'), root = modal ?? document.body;
    const skip = (e) => e.closest('[data-audit="skip"], .sr, [hidden]');
    const visible = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
    /** the nearest box that cuts this element, and whether it scrolls */
    const cutter = (e, axis) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), o = axis === 'y' ? s.overflowY : s.overflowX; if (o !== 'visible') return { box: p.getBoundingClientRect(), scrolls: o === 'auto' || o === 'scroll', e: p }; } return null; };
    const inScroll = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p; } return null; };

    const touch = [...root.querySelectorAll('button, a[href], input:not([type=file]), select, textarea, [role=button], [role=radio], [role=switch], [data-hit]')].filter((e) => visible(e) && !skip(e));
    const boxes = touch.map((e) => ({ e, r: e.getBoundingClientRect(), off: e.disabled }));
    for (const { e, r, off } of boxes) {
      const garden = e.closest('[data-world]')?.dataset.world === 'garden', need = min ?? (garden ? 80 : 56);
      if (!off && (r.width < need - 0.6 || r.height < need - 0.6)) say('small', e, `${Math.round(r.width)}x${Math.round(r.height)} < ${need}`);
      const box = inScroll(e)?.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const there = x > 0 && y > 0 && x < W && y < H && (!box || (y > box.top + 4 && y < box.bottom - 4 && x > box.left && x < box.right));
      if (there) { const top = document.elementFromPoint(x, y); if (top && !e.contains(top) && !top.contains(e)) say('covered', e, `by <${top.tagName.toLowerCase()}.${typeof top.className === 'string' ? top.className : ''}>`); }
      if (!box && !inScroll(e) && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1)) say('outside', e, `${Math.round(r.left)},${Math.round(r.top)} – ${Math.round(r.right)},${Math.round(r.bottom)}`);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]; if (a.e.contains(b.e) || b.e.contains(a.e) || inScroll(a.e) !== inScroll(b.e)) continue;
      const dx = Math.max(a.r.left - b.r.right, b.r.left - a.r.right), dy = Math.max(a.r.top - b.r.bottom, b.r.top - a.r.bottom);
      if (dx < 11.4 && dy < 11.4) say(dx < -1 && dy < -1 ? 'overlap' : 'close', a.e, `and "${(b.e.getAttribute('aria-label') || b.e.textContent).trim().slice(0, 24)}" ${Math.round(Math.max(dx, dy))}px`);
    }

    const rgb = (s) => { const m = s.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { c: m.slice(0, 3), a: m[3] ?? 1 }; };
    const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const e = n.parentElement, text = n.textContent.trim(); if (!text || !e || skip(e) || !visible(e) || ['SCRIPT', 'STYLE'].includes(e.tagName)) continue;
      const s = getComputedStyle(e), size = parseFloat(s.fontSize), svg = e instanceof SVGElement, range = document.createRange(); range.selectNodeContents(n);
      const r = svg ? e.getBoundingClientRect() : range.getBoundingClientRect(); if (r.width < 1) continue;
      const k = svg ? r.height / Math.max(1, e.getBBox?.().height || r.height) : 1;
      if (size * k < 19.4) say('small text', e, `${(size * k).toFixed(1)}px`);
      if (!inScroll(e) && (r.left < -1 || r.right > W + 1 || r.top < -2 || r.bottom > H + 2)) say('text outside', e, `${Math.round(r.left)} – ${Math.round(r.right)}`);
      for (const axis of ['x', 'y']) { const c = cutter(e, axis); if (!c || (c.scrolls && axis === 'y')) continue; const pad = axis === 'x' ? 1.5 : size * 0.22; if (axis === 'x' ? r.left < c.box.left - pad || r.right > c.box.right + pad : r.top + pad < c.box.top || r.bottom - pad > c.box.bottom) say('cut text', e, axis); }
      const btn = e.closest('button, [role=radio]'); if (btn && !svg) { const b = btn.getBoundingClientRect(); if (r.left < b.left - 0.6 || r.right > b.right + 0.6) say('text past its button', e, `${Math.round(r.width)} in ${Math.round(b.width)}`); if (r.top < b.top - 1 || r.bottom > b.bottom + size * 0.2) say('text past its button', e, `${Math.round(r.height)} high in ${Math.round(b.height)}`); }
      if (!svg && !inScroll(e)) for (const at of [0.06, 0.5, 0.94]) { const x = r.left + r.width * at, y = r.top + Math.min(r.height / 2, size * 0.7), top = x > 0 && y > 0 && x < W && y < H ? document.elementFromPoint(x, y) : null; if (top && getComputedStyle(e).pointerEvents !== 'none' && !e.contains(top) && !top.contains(e)) { say('covered text', e, `by <${top.tagName.toLowerCase()}.${typeof top.className === 'string' ? top.className.split(' ')[0] : ''}>`); break; } }
      if (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) say('cut text', e, 'ellipsis');
      if (!svg) { for (let p = e, back = null; p; p = p.parentElement) { const b = getComputedStyle(p), c = rgb(b.backgroundColor); if (b.backgroundImage !== 'none' || p.tagName === 'CANVAS') break; if (c.a > 0.9) { back = c.c; const a = lum(rgb(s.color).c), z = lum(back), ratio = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05); if (ratio < 4.5 && !e.closest(':disabled')) say('contrast', e, ratio.toFixed(1)); break; } } }
      if (/[\u06F0-\u06F9]/.test(text)) say('persian digits', e);
      if (digits === 'arab' && /[0-9]/.test(text) && !e.closest('[lang=en]')) say('digits 123', e, text.slice(0, 20));
      if (digits === 'latn' && /[٠-٩]/.test(text)) say('digits ١٢٣', e, text.slice(0, 20));
    }
    if (document.documentElement.scrollWidth > W + 1 || document.body.scrollHeight > H + 1) out.push(`page scrolls: ${document.documentElement.scrollWidth}x${document.body.scrollHeight}`);
    if (!scroll) for (const e of root.querySelectorAll('.screen .body, main')) if (!skip(e) && !e.matches('.scroll > .body') && getComputedStyle(e).overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 2) say('does not fit', e, `${e.scrollHeight} > ${e.clientHeight}`);
    return out;
  }, { min, digits, scroll });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [url, ...sizes] = process.argv.slice(2); let bad = 0;
  for (const size of sizes.length ? sizes : ['375x667', '390x844', '360x800', '820x1180']) {
    const [w, h] = size.split('x').map(Number);
    await phone(async (page) => { await page.goto(BASE + url); await page.waitForTimeout(1200); const list = await audit(page); bad += list.length; console.log(`${size}: ${list.length ? `\n  ${list.join('\n  ')}` : 'clean'}`); }, { w, h, scale: 1 });
  }
  process.exitCode = bad ? 1 : 0;
}
