/** Every screen, loaded when it opens. Owner: lead. */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { RouteName } from '../../app/routes';

type Screen = LazyExoticComponent<ComponentType<{ params: never }>>;
export const SCREENS = {
  start: lazy(() => import('./start')),
  who: lazy(() => import('./who')),
  child: lazy(() => import('./child')),
  register: lazy(() => import('./register')),
  'name-audio': lazy(() => import('./name-audio')),
  'start-point': lazy(() => import('./start-point')),
  placement: lazy(() => import('./placement')),
  'placement-result': lazy(() => import('./placement-result')),
  garden: lazy(() => import('./garden')),
  train: lazy(() => import('./train')),
  lesson: lazy(() => import('./lesson')),
  film: lazy(() => import('./film')),
  together: lazy(() => import('./together')),
  practice: lazy(() => import('./practice')),
  'lesson-result': lazy(() => import('./lesson-result')),
  test: lazy(() => import('./test')),
  review: lazy(() => import('./review')),
  free: lazy(() => import('./free')),
  secrets: lazy(() => import('./secrets')),
  decor: lazy(() => import('./decor')),
  certificate: lazy(() => import('./certificate')),
  watch: lazy(() => import('./watch')),
  'parent-code': lazy(() => import('./parent-code')),
  parent: lazy(() => import('./parent')),
  settings: lazy(() => import('./settings')),
  problem: lazy(() => import('./problem')),
} as unknown as Record<RouteName, Screen>;
