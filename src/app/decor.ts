/** Decorations bought with tickets. `ChildState.decor` holds the ids the child owns; "id~" = owned but put away. Owner: APP. */
import type { ChildState } from '../types';
import { DECOR } from '../art';

export type DecorId = (typeof DECOR)[number];
export const PRICE: Record<DecorId, number> = { flag: 3, bell: 3, flowers: 4, balloons: 4, stars: 6, lantern: 6, 'paint-red': 8, 'paint-green': 8, 'paint-purple': 8, bench: 10, fountain: 15, bridge: 15 };
const isPaint = (id: string): boolean => id.startsWith('paint-');
export const owns = (s: ChildState, id: DecorId): boolean => s.decor.includes(id) || s.decor.includes(`${id}~`);
export const isOn = (s: ChildState, id: DecorId): boolean => s.decor.includes(id);
/** one colour of paint at a time */
const putAway = (list: string[], id: DecorId): string[] => (isPaint(id) ? list.map((x) => (isPaint(x) && x !== id && !x.endsWith('~') ? `${x}~` : x)) : list);
export function buy(s: ChildState, id: DecorId): ChildState {
  if (owns(s, id) || s.tickets < PRICE[id]) return s;
  return { ...s, tickets: s.tickets - PRICE[id], decor: [...putAway(s.decor, id), id] };
}
export function flip(s: ChildState, id: DecorId): ChildState {
  if (!owns(s, id)) return s;
  const on = isOn(s, id), decor = s.decor.map((x) => (x === id || x === `${id}~` ? (on ? `${id}~` : id) : x));
  return { ...s, decor: on ? decor : putAway(decor, id) };
}
