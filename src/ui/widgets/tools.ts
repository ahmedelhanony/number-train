/** What a widget or a game may ask from the shell around it. Owner: LESSON. */
import { createContext, useContext } from 'react';
import type { Attempt, Lang, Line } from '../../types';
import { clipFor } from '../../speech/clips';
import { player } from '../../audio/player';

export interface RaceView {
  /** 0..1 of the round is over; show it as a train that nears the station, never as a counter */
  way: number;
  /** right answers so far, and how many the child's best run had at this moment (null on the first run) */
  right: number; shadow: number | null;
}
export interface StageTools {
  /** says a line now, for counting aloud or for a choice that speaks */
  say(line: Line): void;
  /** Fennok says the question again */
  replay(): void;
  /** Written sums: call it just before onAnswer with a wrong answer. `step` for the record, `errorType` when known, `slips` = mistakes on this one cell: the help ladder then follows the cell, not the whole sum. */
  failedAt(step: Attempt['step'], errorType?: string, slips?: number): void;
  /** null outside the race */
  race: RaceView | null;
}
export const speak = (line: Line, lang: Lang): Promise<boolean> => player.say(lang, line.clips.map((c) => clipFor(c, lang)), line[lang]);
export const StageToolsContext = createContext<StageTools | null>(null);
/** Works outside the shell too: then it only speaks. */
export function useTools(lang: Lang, ask?: Line): StageTools {
  const shell = useContext(StageToolsContext);
  return shell ?? { say: (l) => void speak(l, lang), replay: () => { if (ask) void speak(ask, lang); }, failedAt: () => undefined, race: null };
}
