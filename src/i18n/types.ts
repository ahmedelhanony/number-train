/** Words on the screen. Owner: lead. Arabic: Egyptian, short; m/f forms when the wording speaks to the child. {x} is filled at run time. */
export interface UiText { ar: string | { m: string; f: string }; en: string }
export type UiTexts = Record<string, UiText>;
