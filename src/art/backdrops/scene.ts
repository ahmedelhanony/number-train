/** A scene is a sky and three layers that move at different speeds. */
import type { Prim } from '../../shapes/prims';
import type { Layer, View } from './kit';

export interface Scene {
  sky: string;
  /** paler band above the horizon */
  low: string;
  /** x and y as parts of the width and of the sky, then the radius */
  sun?: [x: number, y: number, r: number];
  clouds?: [x: number, y: number, s: number][];
  far(v: View, l: Layer): Prim[];
  mid(v: View, l: Layer): Prim[];
  near(v: View, l: Layer): Prim[];
}
