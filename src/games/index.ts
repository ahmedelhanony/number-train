/** The 36 games, loaded when they open. Owner: lead. Each folder has a default export of type GameDef. */
import type { GameId } from '../types';
import type { GameDef } from './types';

const LOAD = import.meta.glob<{ default: GameDef }>('./*/index.tsx');
export async function loadGame(id: GameId): Promise<GameDef> { const f = LOAD[`./${id}/index.tsx`]; if (!f) throw new Error(`No game "${id}"`); return (await f()).default; }
export const readyGames = (): GameId[] => Object.keys(LOAD).map((k) => k.split('/')[1] as GameId);
