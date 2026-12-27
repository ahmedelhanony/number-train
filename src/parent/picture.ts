/** The weekly report as one picture, to send to the family. */
export function drawWeek(g: CanvasRenderingContext2D, c: { lang: 'ar' | 'en'; title: string; name: string; date: string; lines: string[] }): void {
  const W = 1080, ar = c.lang === 'ar', title = ar ? '"Baloo Bhaijaan 2"' : '"Baloo 2"', body = ar ? 'Cairo, "Baloo Bhaijaan 2"' : 'Nunito', side = ar ? W - 110 : 110;
  g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#0B5C8A'; g.fillRect(0, 0, W, 1350);
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#12304A'; g.lineWidth = 8; g.beginPath(); g.roundRect(50, 50, W - 100, 1250, 40); g.fill(); g.stroke();
  g.fillStyle = '#FFC93C'; g.beginPath(); g.roundRect(54, 54, W - 108, 250, [36, 36, 0, 0]); g.fill();
  g.fillStyle = '#12304A'; g.font = `700 70px ${title}`; g.fillText(c.title, side, 160); g.font = `700 46px ${title}`; g.fillText(`${c.name} — ${c.date}`, side, 250);
  let y = 400;
  for (const line of c.lines) {
    g.font = `600 42px ${body}`;
    const rows: string[] = [''];
    for (const word of line.split(' ')) { const next = rows.at(-1) ? `${rows.at(-1)} ${word}` : word; if (rows.at(-1) && g.measureText(next).width > W - 220) rows.push(word); else rows[rows.length - 1] = next; }
    for (const row of rows) { g.fillText(row, side, y); y += 68; }
    y += 24; g.fillStyle = '#9DB7C4'; g.fillRect(110, y - 56, W - 220, 3); g.fillStyle = '#12304A'; y += 30;
  }
}
