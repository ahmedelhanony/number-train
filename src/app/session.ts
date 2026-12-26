/**
 * Walks through today's session. Owner: APP.
 * Home screens call `startSession`; a screen that is finished calls `finishStep(childId)` and the next screen opens.
 * `currentStep(childId)` tells a shared screen (review, practice, free) what this step wants: see `stepRef` in the engine.
 */
import type { ChildState, FreePractice, SessionStep } from '../types';
import { buildSession, nextUp, startDay, stepRef } from '../engine';
import { clock, dayKey } from './clock';
import { suggestPractice } from './practice';
import type { Route } from './routes';
import { useApp, type DaySession } from './store';

/** the child who is walking through the session now; nothing when a lesson was opened from the map */
let walking: string | null = null;
/** work of today that must not come twice when the session is made again */
const ONCE: SessionStep['kind'][] = ['count-warmup', 'review', 'gap', 'homework'];

/** garden or train map: where the child's current stage is; first the placement game */
export function homeRoute(s: ChildState): Route {
  const childId = s.profile.id;
  if (!s.placement && !s.openStages.length) return { name: 'placement', params: { childId } };
  const n = nextUp(s), garden = n.kind === 'lesson' || n.kind === 'stage-test' ? n.stage.startsWith('g-') : n.kind === 'world-test' && n.world === 'garden';
  return { name: garden ? 'garden' : 'train', params: { childId } };
}
export function goHome(childId: string): void {
  walking = null;
  const s = useApp.getState().children[childId], r: Route = s ? homeRoute(s) : { name: 'who', params: {} };
  useApp.setState({ route: r, history: [{ name: 'who', params: {} }] });
}

/** the screen of a step; null = the home screen plays it itself (morning count, reward) */
export function routeOf(step: SessionStep, s: ChildState): Route | null {
  const r = stepRef(step), childId = s.profile.id;
  switch (r.what) {
    case 'count': case 'reward': return null;
    case 'cards': case 'gap': return { name: 'review', params: { childId } };
    case 'test': return { name: 'test', params: { childId, kind: r.kind, ref: r.ref } };
    case 'strengthen': return { name: 'practice', params: { childId, lessonId: r.lessonId } };
    case 'free': return { name: 'free', params: { childId, preset: practiceOf(step, s) } };
    case 'lesson': return { name: step.kind === 'understand' ? 'lesson' : 'practice', params: { childId, lessonId: r.lessonId } };
  }
}
const practiceOf = (step: SessionStep, s: ChildState): FreePractice => (step.kind === 'homework' && s.homework ? s.homework : suggestPractice(s, 10));

const sessionOf = (childId: string): DaySession | null => { const d = useApp.getState().sessions[childId]; return d && d.day === dayKey(clock.now()) ? d : null; };
export const sessionToday = (d: DaySession | undefined): DaySession | null => (d && d.day === dayKey(clock.now()) ? d : null);
/** the step on screen, or null outside a session */
export const currentStep = (childId: string): SessionStep | null => (walking === childId ? sessionOf(childId)?.steps[sessionOf(childId)!.at] ?? null : null);
export const isWalking = (childId: string): boolean => walking === childId;

/** a lesson step that was finished some other way (from the map) is not asked again */
const stale = (step: SessionStep | undefined, s: ChildState): boolean => { if (!step || (step.kind !== 'understand' && step.kind !== 'practice')) return false; const r = stepRef(step); return r.what === 'lesson' && s.doneLessons.includes(r.lessonId); };

function open(childId: string): void {
  const app = useApp.getState(), s = app.children[childId], step = currentStep(childId); if (!s) return;
  const r = step && routeOf(step, s);
  if (r) useApp.setState({ route: r, history: [homeRoute(s)] });
  else useApp.setState({ route: homeRoute(s), history: [{ name: 'who', params: {} }] });
}
/** starts today's session, or goes on with it at the same step */
export function startSession(childId: string): void {
  const app = useApp.getState(), now = clock.now(); if (!app.children[childId]) return;
  walking = childId;
  const old = sessionOf(childId), s0 = app.children[childId]!;
  if (!old || old.at >= old.steps.length || stale(old.steps[old.at], s0)) {
    app.update(childId, (s) => startDay(s, now));
    const s = useApp.getState().children[childId]!, seen = old ? old.steps.slice(0, old.at).map((x) => x.kind) : [];
    const steps = buildSession(s, now).filter((x) => !(ONCE.includes(x.kind) && seen.includes(x.kind)));
    app.setSession(childId, { day: dayKey(now), steps, at: 0, had: { tickets: s.tickets, done: s.doneLessons } });
  }
  open(childId);
}
/** call once when the current step is finished; opens the next one, or home when nothing is left */
export function finishStep(childId: string): void {
  const d = sessionOf(childId);
  if (walking !== childId || !d) return goHome(childId);
  const app = useApp.getState(), s = app.children[childId]!; let at = d.at + 1;
  while (at < d.steps.length && stale(d.steps[at], s)) at++;
  app.setSession(childId, { ...d, at });
  if (at >= d.steps.length) return goHome(childId);
  open(childId);
}
