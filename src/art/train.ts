/** The train: an engine that looks to the left and open wagons with two rows of seats. */
import type { Prim } from '../shapes/prims';
import { COLOR } from '../shapes/prims';
import { box, disc, flat, group, INK, inked, line, n } from './draw';

const SW = 2.5;
const PAINT = { body: COLOR.nile, light: '#2F82B0', roof: '#FFF3DF', room: '#EAF6FA', seat: '#FFE08A', cushion: COLOR.sun, cloth: '#FFFFFF', steel: '#5E7688', glass: '#CFEAF5', stripe: COLOR.sun, front: COLOR.sunset } as const;

const wheel = (x: number, r: number, turn = 0): Prim[] => [
  disc(x, -r - 1.3, r, PAINT.steel, SW), group(x, -r - 1.3, [line(`M0 ${n(-r * 0.62)}L0 ${n(r * 0.62)}M${n(-r * 0.62)} 0L${n(r * 0.62)} 0`, 1.8)], turn), disc(x, -r - 1.3, r * 0.32, PAINT.stripe, 1.5),
];

function seat(x: number, y: number): Prim[] {
  return [box(x - 10.5, y - 22, 21, 21, 6, PAINT.seat, 1.5), box(x - 6, y - 22, 12, 6, 2, PAINT.cloth, 1.2), box(x - 12, y - 4.4, 24, 5.6, 2.8, PAINT.cushion, 1.5)];
}

export function drawWagon(seats: number): { w: number; h: number; items: Prim[]; seat: (i: number) => { x: number; y: number } } {
  const cols = Math.ceil(seats / 2), w = cols * 30 + 16;
  const place = (i: number) => ({ x: 8 + 15 + (i % cols) * 30, y: i < cols ? -56 : -16 });
  const wheels = w >= 106 ? [25, 44, w - 44, w - 25] : w >= 76 ? [20, w - 20] : [13, w - 13];
  const items: Prim[] = [
    box(1.2, -13.5, w - 2.4, 5, 2, INK), ...wheels.flatMap((x) => wheel(x, 7.2)),
    inked(`M9 -95C9 -101 13 -102.6 20 -102.6L${w - 20} -102.6C${w - 13} -102.6 ${w - 9} -101 ${w - 9} -95Z`, PAINT.roof, SW),
    box(3, -97, w - 6, 85.5, 9, PAINT.body, SW),
    box(7.5, -92.5, w - 15, 38.5, 6, PAINT.room, 1.5), box(7.5, -52, w - 15, 37.8, 6, PAINT.room, 1.5),
    line(`M11 -95L${w - 11} -95`, 1.6, PAINT.light),
    ...Array.from({ length: seats }, (_, i) => { const p = place(i); return seat(p.x, p.y); }).flat(),
  ];
  return { w, h: 104, items, seat: place };
}

export function drawEngine(t: number): Prim[] {
  const turn = -((t * 0.18) % 360), bob = n(Math.sin(t / 170) * 0.5);
  const body = 'M86 -13L86 -84C86 -90 82 -93.5 76 -93.5L50 -93.5C43 -93.5 39 -90 37 -84L32 -67C16 -66 5 -58 4 -44L4 -22C4 -16 7 -13 13 -13Z';
  return [
    box(10, -13.5, 79, 5, 2, INK), ...[24, 45, 68].flatMap((x) => wheel(x, x === 24 ? 7.2 : 9, turn)),
    group(0, bob, [
      inked('M42 -92C42 -98.5 46 -101 52 -101L80 -101C85 -101 88.6 -98.5 88.6 -92Z', PAINT.roof, SW),
      box(17, -76, 8, 11, 3, PAINT.stripe, SW), box(14.5, -78.5, 13, 5, 2.5, PAINT.front, SW),
      flat(body, PAINT.body), flat('M4.6 -38C24 -44 56 -45 86 -38L86 -27C56 -34 24 -33 4.2 -27Z', PAINT.stripe), line('M4.6 -38C24 -44 56 -45 86 -38M86 -27C56 -34 24 -33 4.2 -27', 1.5),
      line(body, SW), line('M13 -57C18 -61.5 24 -63 31 -63', 2, PAINT.light),
      inked('M46 -83.5L56 -83.5C57.4 -83.5 58 -82.6 58 -81.5L58 -58C58 -56.4 57 -55.5 55.6 -55.5L41.5 -55.5C39.6 -55.5 38.8 -57 39.4 -58.8L44 -81.6C44.3 -82.8 45 -83.5 46 -83.5Z', PAINT.glass, 2),
      box(63, -83.5, 17, 28, 4, PAINT.glass, 2), line('M44 -62L50 -77M67.5 -61L73 -76', 2, COLOR.white),
      disc(11, -49, 6.4, COLOR.white, SW), disc(11, -49, 2.6, PAINT.stripe),
      line('M27 -53L27 -47M32 -53.4L32 -47.4M37 -53.6L37 -47.6', 2), line('M66 -24L78 -24M66 -19L78 -19', 2),
      inked('M4 -21L16 -21L16 -8.6L3.4 -8.6C1.6 -8.6 1 -10.4 1.4 -12Z', PAINT.front, SW), line('M8 -18L7 -11.6M12 -18L11.6 -11.6', 1.8),
    ]),
  ];
}
