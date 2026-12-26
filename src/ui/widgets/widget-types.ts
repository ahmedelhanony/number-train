import type { Widget } from '../../types';
/** one kind of widget out of the union */
export type Of<K extends Widget['w']> = Extract<Widget, { w: K }>;
