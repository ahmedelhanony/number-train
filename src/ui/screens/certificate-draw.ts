/** Draws the certificate as one picture, 1080 x 1440, in the child's language and digits. The letters are the page's own fonts. */
import { backdrop, fennok } from '../../art';
import { getStage, stageTitle } from '../../content';
import { t, type Tongue } from '../../i18n';
import { paint, type Ctx2D } from '../../shapes/canvas';
import type { Prim } from '../../shapes/prims';
import type { StageId } from '../../types';
import { INK, TINT } from './train-map/draw';

export const PAPER = { w: 1080, h: 1440 } as const;
const MONTHS = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
export const dateText = (at: number, who: Tongue): string => { const d = new Date(at), day = who.digits === 'arab' ? String(d.getDate()).replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]!) : String(d.getDate()), year = who.digits === 'arab' ? String(d.getFullYear()).replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]!) : String(d.getFullYear()); return who.lang === 'ar' ? `${day} ${MONTHS.ar[d.getMonth()]} ${year}` : `${MONTHS.en[d.getMonth()]} ${day}, ${year}`; };

export function drawCertificate(g: CanvasRenderingContext2D, c: { who: Tongue; name: string; stage: StageId; at: number }): void {
  const { w, h } = PAPER, garden = c.stage.startsWith('g-'), aswan = c.stage === 'aswan', main = garden ? '#1F7A50' : TINT.nile, title = c.who.lang === 'ar' ? '"Baloo Bhaijaan 2"' : '"Baloo 2"', body = c.who.lang === 'ar' ? 'Cairo' : 'Nunito';
  const put = (items: Prim[]) => paint(g as unknown as Ctx2D, items, (d) => new Path2D(d));
  const words = (s: string, y: number, size: number, font: string, fill = INK) => { g.font = font.replace('$', String(size)); g.fillStyle = fill; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = c.who.lang === 'ar' ? 'rtl' : 'ltr'; g.fillText(s, w / 2, y); };
  const shrink = (s: string, size: number, room: number, font: string): number => { for (;;) { g.font = font.replace('$', String(size)); if (g.measureText(s).width <= room || size <= 32) return size; size -= 2; } };
  g.save(); g.fillStyle = main; g.fillRect(0, 0, w, h);
  // the place itself, seen from the train window
  g.save(); g.beginPath(); g.roundRect(54, 54, w - 108, 600, 44); g.clip(); g.translate(54, 54); const k = (w - 108) / 420; g.scale(k, k); put(backdrop(c.stage, 420, 600 / k)); g.restore();
  put([{ k: 'rect', x: 54, y: 54, w: w - 108, h: 600, rx: 44, stroke: INK, sw: 9 }]);
  // a paper cut like a ticket
  put([{ k: 'rect', x: 54, y: 612, w: w - 108, h: h - 666, rx: 44, fill: '#FFFFFF', stroke: INK, sw: 9 }, { k: 'circle', cx: 54, cy: 860, r: 34, fill: main, stroke: INK, sw: 9 }, { k: 'circle', cx: w - 54, cy: 860, r: 34, fill: main, stroke: INK, sw: 9 }, { k: 'rect', x: 0, y: 815, w: 49, h: 90, fill: main }, { k: 'rect', x: w - 49, y: 815, w: 49, h: 90, fill: main }, { k: 'path', d: `M112 860H${w - 112}`, stroke: '#9DB7C4', sw: 6, dash: [2, 20] }]);
  // Fennok, in front of the picture
  put([{ k: 'g', x: 74, y: 262, s: 1.86, items: fennok({ pose: aswan ? 'cheer' : 'happy', mouth: 0.5, blink: 0, time: 0 }).items }]);
  const T = `700 $px ${title}`, B = `600 $px ${body}`, place = aswan ? null : stageTitle(getStage(c.stage), c.who.lang);
  g.save(); const head = t(c.who, 'app.cert.title'); g.font = `700 74px ${title}`; const pw = g.measureText(head).width + 110; put([{ k: 'rect', x: w - 90 - pw, y: 96, w: pw, h: 118, rx: 18, fill: TINT.sun, stroke: INK, sw: 9 }]); g.font = `700 74px ${title}`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(head, w - 90 - pw / 2, 160); g.restore();
  words(t(c.who, 'app.cert.to'), 698, 44, B); words(c.name, 786, shrink(c.name, 104, w - 260, T), T, main);
  words(t(c.who, aswan ? 'app.cert.aswanDid' : 'app.cert.did'), 930, shrink(t(c.who, aswan ? 'app.cert.aswanDid' : 'app.cert.did'), 46, w - 200, B), B);
  const line1 = aswan ? t(c.who, 'app.cert.aswan') : place!.place, line2 = aswan ? '' : t(c.who, 'app.cert.topic', { topic: place!.topic || place!.place });
  words(line1, 1036, shrink(line1, 100, w - 220, T), T); if (line2) words(line2, 1128, shrink(line2, 48, w - 200, B), B);
  words(dateText(c.at, c.who), 1246, 42, B); words(t(c.who, 'app.cert.sign'), 1318, 42, T, main); g.restore();
}
