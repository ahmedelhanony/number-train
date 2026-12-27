import type { FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Versus } from '../_shared-garden/versus';

/** two groups stand one to one, and the ones without a partner show who has more */
const Stage: FC<GameStageProps> = (p) => <Versus p={p} id="who-has-more" harvest="star" />;
export default { id: 'who-has-more', Stage, instruction: 'game.who-has-more', demo: ['.gg-row-item', '[data-choice="left"]'] } satisfies GameDef;
