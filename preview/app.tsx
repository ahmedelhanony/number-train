/** Any screen of the app with an invented child: app.html?screen=train&v=ar-arab&state=mid&p={"stage":"a-3"} */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import type { ChildProfile, ChildState, Gender, StageId } from '../src/types';
import { STAGE_IDS } from '../src/types';
import { App } from '../src/app/App';
import { newChild, useApp } from '../src/app/store';
import { clock } from '../src/app/clock';
import { AVATARS } from '../src/art';
import { addStars, applyPlacement, finishLesson, lessonIds, passStage } from '../src/engine';
import type { RouteName, Routes } from '../src/app/routes';

const q = new URLSearchParams(location.search), v = q.get('v') ?? 'ar-arab', state = q.get('state') ?? 'mid', screen = (q.get('screen') ?? 'who') as RouteName;
const now = clock.now(), DAY = 86_400_000;
const profile = (n: number, change: Partial<ChildProfile> = {}): ChildProfile => ({
  id: `c${n}`, name: v === 'en-latn' ? ['Child One', 'Kid Two', 'Child Three With A Long Name'][n % 3]! : ['الطفل الأول', 'طفلة', 'عبد الرحمن محمد إبراهيم'][n % 3]!, gender: (n % 2 ? 'f' : 'm') as Gender, age: 7, lang: v === 'en-latn' ? 'en' : 'ar', digits: v === 'ar-arab' ? 'arab' : 'latn',
  avatar: AVATARS[n % 12]!, nameAudio: { kind: 'generic', ref: null }, registeredBy: 'parent', sessionMinutes: 20, speedEnabled: true, youtubeEnabled: true, startStage: 'a-1', createdAt: now - 40 * DAY, ...change,
});
/** a child who started at `start`, finished everything before `at`, and `n` lessons of it */
function played(id: number, start: StageId, at: StageId, n: number, change: Partial<ChildState> = {}, p: Partial<ChildProfile> = {}): ChildState {
  let s = applyPlacement(newChild(profile(id, { startStage: start, ...p })), { startStage: start, frontier: start, reason: 'frontier', slowGroup: null, passed: STAGE_IDS.slice(0, STAGE_IDS.indexOf(start)), toCheck: [], speed: { to10: null, add20: null, sub20: null, key: null, mid: null, hard: null, div: null }, questions: 9 }, now - 30 * DAY);
  const all = STAGE_IDS.slice(STAGE_IDS.indexOf(start), STAGE_IDS.indexOf(at));
  for (const st of all) { for (const l of lessonIds(st)) s = addStars(finishLesson(s, l, now - 5 * DAY), l, 1 + (l.length + l.charCodeAt(l.length - 1)) % 3); s = passStage(s, st, now - 4 * DAY); }
  s = { ...s, openStages: [...new Set([...s.openStages, at])] };
  for (const l of lessonIds(at).slice(0, n)) s = addStars(finishLesson(s, l, now - 2 * DAY), l, 1 + (l.charCodeAt(l.length - 1) % 3));
  return { ...s, daysPlayed: ['a', 'b', 'c'], ...change };
}
const STATES: Record<string, () => ChildState[]> = {
  fresh: () => [],
  mid: () => [played(0, 'a-3', 'a-7', 5, { decor: ['flag', 'paint-red', 'lantern'], returnStages: [] }), played(1, 'g-2', 'g-4', 3, {}, { age: 5 })],
  early: () => [played(0, 'a-1', 'a-1', 0, { tickets: 2 })],
  back: () => [played(0, 'm-2', 'm-4', 3, { returnStages: ['a-11'], tickets: 9 })],
  late: () => [played(0, 'd-1', 'd-5', 8, { tickets: 40, certificates: [{ stage: 'd-4', at: now }] })],
  end: () => [played(0, 'd-6', 'd-7', 8, { tickets: 40, certificates: [{ stage: 'aswan', at: now }], passedStages: [...STAGE_IDS] })],
  garden: () => [played(0, 'g-1', 'g-3', 2, { tickets: 3 }, { age: 4, startStage: 'g-1' })],
  gardenlate: () => [played(0, 'g-5', 'g-9', 4, { tickets: 9, decor: ['balloons', 'fountain'] }, { age: 6, startStage: 'g-5' })],
  eight: () => Array.from({ length: 8 }, (_, i) => played(i, 'a-1', 'a-2', 1)),
};
await useApp.getState().load(); for (const id of useApp.getState().order) useApp.getState().remove(id);
const kids = STATES[state]!(); kids.forEach((s) => useApp.getState().replaceChild(s));
useApp.getState().set({ parentLang: v === 'en-latn' ? 'en' : 'ar', code: q.has('nocode') ? null : 'x.y', word: 'x.y', lastBackupAt: q.has('due') ? 0 : now });
useApp.setState({ parentOpen: !q.has('locked'), history: [{ name: 'who', params: {} }] });
const child = kids[0]?.profile.id, extra = JSON.parse(q.get('p') ?? '{}') as object;
useApp.getState().go(screen, { ...(child && !['start', 'who', 'register', 'child', 'settings', 'parent-code', 'problem'].includes(screen) ? { childId: child } : {}), ...extra } as Routes[typeof screen], { replace: true });
createRoot(document.getElementById('root')!).render(<App />);
