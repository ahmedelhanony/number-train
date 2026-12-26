/** Screen words of all games. */
import type { UiTexts } from './types';
import { gamesGarden } from './games-garden';
import { gamesA } from './games-a';
import { gamesB } from './games-b';

export const games: UiTexts = { ...gamesGarden, ...gamesA, ...gamesB };
