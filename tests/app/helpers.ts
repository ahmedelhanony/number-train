import type { Attempt, ChildProfile, ChildState, StageId } from '../../src/types';
import { newChild } from '../../src/app/store';

export const NOW = new Date(2027, 0, 10, 10, 0).getTime();
export const DAY = 86_400_000;
export const profile = (id: string, change: Partial<ChildProfile> = {}): ChildProfile => ({
  id, name: 'child', gender: 'm', age: 7, lang: 'ar', digits: 'arab', avatar: 'fox', nameAudio: { kind: 'generic', ref: null }, registeredBy: 'parent', sessionMinutes: 20, speedEnabled: true, youtubeEnabled: false, startStage: 'a-3', createdAt: NOW, ...change,
});
export const child = (id: string, change: Partial<ChildState> = {}, p: Partial<ChildProfile> = {}): ChildState => ({ ...newChild(profile(id, p)), openStages: [p.startStage ?? 'a-3'], ...change });
export const attempt = (childId: string, n: number, change: Partial<Attempt> = {}): Attempt => ({
  id: `t${n}`, childId, lessonId: 'a-3-1', cardId: 'add:5+8', mode: 'learn', lang: 'ar', support: 6, hintUsed: false, firstTry: true, correct: true, answer: '13', errorType: null, step: null, firstTapMs: 2000, submitMs: 2500, timeValid: true, at: NOW + n * 1000, ...change,
});
export const placed = (startStage: StageId): Partial<ChildState> => ({ placement: { startStage, frontier: startStage, reason: 'frontier', slowGroup: null, passed: [], toCheck: [], speed: { to10: null, add20: null, sub20: null, key: null, mid: null, hard: null, div: null }, questions: 6 }, openStages: [startStage] });
