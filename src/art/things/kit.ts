/** Colours and strokes of the small objects, 30 x 30 around the centre. */
import type { Prim } from '../../shapes/prims';
import { flat, inked, line } from '../draw';

export const SW = 1.5;
export const T = {
  red: '#E4483A', redDark: '#BC3429', orange: '#F7932F', orangeDark: '#DB7318', yellow: '#FFC93C', gold: '#F4B22A', goldDark: '#C78312', green: '#55AE6C', greenDark: '#3A8C53', blue: '#2F82B0', nile: '#0B5C8A', sky: '#8CCBE8', pale: '#DDF0F8',
  teal: '#3BA7A0', tealDark: '#2B827D', purple: '#9A6BB5', purpleDark: '#774A94', pink: '#FF8FB3', pinkDark: '#D9577A', brown: '#8A5433', wood: '#C98A52', woodDark: '#A56C3A', tan: '#E6B071', cream: '#FFF3DF', white: '#FFFFFF', steel: '#CBD8E0', steelDark: '#9FB2BE', soft: '#9DB7C4',
} as const;
/** shape with a darker side and one ink line around */
export const solid = (d: string, fill: string, side?: string, sideFill = ''): Prim[] => (side ? [flat(d, fill), flat(side, sideFill), line(d, SW)] : [inked(d, fill, SW)]);
export const shine = (d: string, w = 1.8): Prim => line(d, w, T.white);
