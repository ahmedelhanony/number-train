/** Curriculum access. Owner: lead. Lesson files are src/content/lessons/<lesson-id>.json, merged per world by `npm run content`. */
import type { BiText, GameId, Lesson, LessonId, StageId, World } from '../types';
import { stageOf, worldOf } from '../types';
import data from './curriculum.json';
import index from './lesson-index.json';

export interface StageInfo {
  id: StageId; code: string; world: Exclude<World, 'secret'>; nameAr: string; nameEn: string; age: string; goal: string; idea: string; numbers: string;
  gate: string[]; mistakes: { wrong: string; cure: string }[];
}
export interface LessonInfo { id: LessonId; stage: StageId; title: BiText; idea: string; game: GameId; minutes: number }
export interface SecretInfo { id: LessonId; code: string; title: BiText; idea: string; after: string; minutes: number }

export const stages = data.stages as StageInfo[];
export const secrets = data.secrets as SecretInfo[];
export const games = data.games as { id: GameId; ar: string; en: string }[];
export const lessonList = index as LessonInfo[];
const byStage = new Map<StageId, LessonInfo[]>(stages.map((s) => [s.id, lessonList.filter((l) => l.stage === s.id)]));
export const getStage = (id: StageId): StageInfo => { const s = stages.find((x) => x.id === id); if (!s) throw new Error(`No stage ${id}`); return s; };
export const lessonsOf = (id: StageId): LessonInfo[] => byStage.get(id) ?? [];
export const lessonInfo = (id: LessonId): LessonInfo => { const l = lessonList.find((x) => x.id === id); if (!l) throw new Error(`No lesson ${id}`); return l; };
/** "الإسكندرية" and "طلاقة لحد ١٠" out of "الإسكندرية: طلاقة لحد ١٠" */
export const stageTitle = (s: StageInfo, lang: 'ar' | 'en'): { place: string; topic: string } => { const [place, ...rest] = (lang === 'ar' ? s.nameAr : s.nameEn).split(':'); return { place: place!.trim(), topic: rest.join(':').trim() }; };

const loaded = new Map<LessonId, Lesson>();
const LOAD: Record<World, () => Promise<{ default: unknown }>> = {
  garden: () => import('./world-garden.json'), 'add-subtract': () => import('./world-add-subtract.json'), multiply: () => import('./world-multiply.json'),
  divide: () => import('./world-divide.json'), secret: () => import('./world-secret.json'),
};
export async function loadWorld(world: World): Promise<void> { const m = await LOAD[world](); for (const l of m.default as Lesson[]) loaded.set(l.id, l); }
export async function loadLesson(id: LessonId): Promise<Lesson> { if (!loaded.has(id)) await loadWorld(worldOf(id)); return lesson(id); }
/** throws when its world is not loaded yet */
export function lesson(id: LessonId): Lesson { const l = loaded.get(id); if (!l) throw new Error(`Lesson ${id} is not loaded (stage ${stageOf(id)})`); return l; }
/** for tests and tools */
export const register = (list: Lesson[]): void => list.forEach((l) => loaded.set(l.id, l));
