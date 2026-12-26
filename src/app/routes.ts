/** Every screen of the app and what it needs. Owner: lead. The numbers are the 28 screens of docs/spec/11-parent.md */
import type { FreePractice, LessonId, StageId } from '../types';

export interface Routes {
  start: Record<string, never>;                                  // 1
  who: Record<string, never>;                                    // 2
  child: { id?: string };                                        // 3 parent adds or edits a child
  register: Record<string, never>;                               // 4 child registers alone
  'name-audio': { childId: string };                             // 5
  'start-point': { childId: string };                            // 6
  placement: { childId: string };                                // 7
  'placement-result': { childId: string };                       // 8
  garden: { childId: string };                                   // 9
  train: { childId: string };                                    // 10
  lesson: { childId: string; lessonId: LessonId };               // 11 lesson start, terms card, language button
  film: { childId: string; lessonId: LessonId; review?: boolean };   // 12
  together: { childId: string; lessonId: LessonId };             // 13 with Fennok; 14 question, 15 written grid and 16 game are drawn inside
  practice: { childId: string; lessonId: LessonId };             // 14-16 alone, race, apply, exit test, how did you solve it
  'lesson-result': { childId: string; lessonId: LessonId };      // 17
  test: { childId: string; kind: 'stage' | 'skip' | 'world' | 'week' | 'month' | 'aswan'; ref: StageId | string };   // 18
  review: { childId: string };                                   // 19
  free: { childId: string; preset?: FreePractice };              // 20
  secrets: { childId: string };                                  // 21
  decor: { childId: string };                                    // 22
  certificate: { childId: string; stage: StageId };              // 23
  watch: { childId: string; lessonId: LessonId };                // 24 YouTube helpers
  'parent-code': { next?: 'parent' | 'settings' | 'child' };     // 25
  parent: { childId?: string };                                  // 26
  settings: Record<string, never>;                               // 27
  problem: { kind: 'offline' | 'storage' | 'error' | 'rotate' };  // 28
}
export type RouteName = keyof Routes;
export type Route = { [K in RouteName]: { name: K; params: Routes[K] } }[RouteName];
