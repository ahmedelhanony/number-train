/** The app around the lesson screens with one made-up child. Owner: LESSON.
 *  ?screen=lesson|together|practice|lesson-result|test|review &lesson=a-3-3 &variant=ar-arab &age=8 &gender=f &kind=stage&ref=a-3  &fresh=1 forgets everything first.
 *  &fast=1 does not wait for the sound (the captions stay).
 *  The film screen belongs to FILM: here it ends at once. */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { App } from '../src/app/App';
import { useApp } from '../src/app/store';
import { register } from '../src/content';
import { newCard } from '../src/engine';
import { stageOf, type Digits, type Lang, type Lesson } from '../src/types';
import { afterFilm } from '../src/ui/lesson';
import { player } from '../src/audio/player';

const P = new URLSearchParams(location.search), g = (k: string, d = '') => P.get(k) ?? d, [lang, digits] = g('variant', 'ar-arab').split('-') as [Lang, Digits], lessonId = g('lesson', 'a-3-3'), id = 'child-1';
const drafts = import.meta.glob<{ default: Lesson[] }>('../src/content/lessons/*.ts');
async function start() {
  if (P.has('fast')) { const say = player.say.bind(player); player.say = async (...a) => { void say(...a); await new Promise((r) => setTimeout(r, 90)); return true; }; }
  if (P.has('fresh')) { localStorage.clear(); await new Promise((r) => { const x = indexedDB.deleteDatabase('number-train'); x.onsuccess = x.onerror = x.onblocked = r; }); }
  for (const [path, load] of Object.entries(drafts)) if (!path.endsWith('draft.ts')) try { const m = await load(); if (Array.isArray(m.default)) register(m.default); } catch (e) { console.warn(path, e); }
  createRoot(document.getElementById('root')!).render(<App />);
  await new Promise<void>((r) => { const t = setInterval(() => { if (useApp.getState().ready) { clearInterval(t); r(); } }, 30); });
  const app = useApp.getState();
  if (!app.children[id]) {
    app.add({ id, name: 'child-1', gender: g('gender', 'm') as 'm', age: Number(g('age', '8')), lang, digits, avatar: 'fox', nameAudio: { kind: 'generic', ref: null }, registeredBy: 'parent', sessionMinutes: 18, speedEnabled: Number(g('age', '8')) >= 6, youtubeEnabled: false, startStage: stageOf(lessonId), createdAt: Date.now() });
    app.update(id, (s) => ({ ...s, openStages: [stageOf(lessonId)], reactionMs: 400, cards: ['add:5+8', 'add:4+9', 'sub:13-5', 'num:7'].filter((c) => (c.startsWith('num') ? lessonId.startsWith('g') : !lessonId.startsWith('g'))).map((c) => ({ ...newCard(c, id, Date.now() - 9e7), lastAt: Date.now() - 2e8 })) }));
  }
  // the lessons before this one count as done, so that it is open
  const n = Number(lessonId.split('-')[2]); app.update(id, (s) => ({ ...s, doneLessons: [...new Set([...s.doneLessons, ...Array.from({ length: n - 1 }, (_, i) => `${stageOf(lessonId)}-${i + 1}`)])] }));
  useApp.subscribe((s) => { if (s.route.name === 'film') setTimeout(() => { if (useApp.getState().route.name === 'film') afterFilm(id, lessonId); }, 50); });
  const screen = g('screen', 'lesson');
  if (screen === 'test') app.go('test', { childId: id, kind: g('kind', 'stage') as 'stage', ref: g('ref', stageOf(lessonId)) }); else if (screen === 'review') app.go('review', { childId: id }); else app.go(screen as 'lesson', { childId: id, lessonId });
  (window as unknown as { __app: typeof useApp }).__app = useApp;
}
void start();
