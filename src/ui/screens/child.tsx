/** 3. A parent adds a child or changes his details. Progress is never touched by a change here. */
import './first.css';
import { useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { useApp } from '../../app/store';
import { parentTongue } from '../../app/words';
import { t } from '../../i18n';
import type { AvatarKind } from '../../art';
import { AVATARS } from '../../art';
import { AGE, freeAvatars, MAX_CHILDREN, newDraft, newId, profileOf, sameName, stepDone, type Draft } from '../../profiles/register';
import { readingsOf } from '../../profiles/names';
import { tidyName } from '../../profiles/text';
import { Button, digitsOf, Face, Field, Icon, Pick, Screen, toast, Txt } from '../kit';
import { BookPage } from './register-parts';

export default function Child({ params: { id } }: { params: Routes['child'] }) {
  const { children, settings, order, add, update, back, go } = useApp(), old = id ? children[id]?.profile : undefined, all = Object.values(children), free = freeAvatars(all, id);
  const [d, setD] = useState<Draft>(() => (old ? { ...newDraft(), name: old.name, nameAudio: old.nameAudio, gender: old.gender, age: old.age, lang: old.lang, digits: old.digits, avatar: old.avatar as AvatarKind } : { ...newDraft(), age: 0, avatar: free[0] ?? null }));
  const who = parentTongue(settings.parentLang), change = (c: Partial<Draft>) => setD((o) => ({ ...o, ...c })), ready = (['name', 'gender', 'age', 'lang', 'digits', 'avatar'] as const).every((s) => stepDone(d, s));
  if (!old && order.length >= MAX_CHILDREN) return <Screen name="child" who={who} title={t(who, 'app.child.new')} onBack={back}><p className="notice"><Icon name="help" /><Txt>{t(who, 'app.full', { n: MAX_CHILDREN })}</Txt></p></Screen>;
  const save = () => {
    if (!ready) return;
    if (!old) { const p = profileOf(d, 'parent', newId(), clock.now()); add(p); void navigator.storage?.persist?.(); go('name-audio', { childId: p.id }, { replace: true }); return; }
    const renamed = tidyName(d.name) !== old.name;
    update(old.id, (s) => ({ ...s, profile: { ...s.profile, name: tidyName(d.name), gender: d.gender!, age: d.age, lang: d.lang!, digits: d.lang === 'en' ? 'latn' : d.digits!, avatar: d.avatar!, ...(renamed && old.nameAudio.kind !== 'recorded' ? { nameAudio: { kind: 'generic' as const, ref: null } } : {}) } }));
    toast(t(who, 'app.saved')); if (renamed && readingsOf(d.name).length) go('name-audio', { childId: old.id }, { replace: true }); else back();
  };
  return (
    <Screen name="child" who={who} scroll title={t(who, old ? 'app.child.edit' : 'app.child.new')} onBack={back} foot={<Button wide disabled={!ready} onClick={save}>{t(who, old ? 'app.save' : 'app.child.go')}<Icon name={old ? 'check' : 'next'} /></Button>}>
      <Field label={t(who, 'app.child.name')} hint={t(who, sameName(all, d.name, id) ? 'app.child.same' : 'app.child.nameHint')}>{(f) => <input id={f} className="input" dir="auto" value={d.name} maxLength={40} autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => change({ name: e.target.value })} />}</Field>
      <Group label={t(who, 'app.ask.gender')}><Pick label={t(who, 'app.ask.gender')} cols={2} value={d.gender} onPick={(gender) => change({ gender })} items={[{ value: 'm', label: t(who, 'app.boy') }, { value: 'f', label: t(who, 'app.girl') }]} /></Group>
      <Group label={t(who, 'app.child.age')}><Pick label={t(who, 'app.child.age')} cols={5} value={d.age} onPick={(age) => change({ age })} items={Array.from({ length: AGE.max - AGE.min + 1 }, (_, i) => ({ value: AGE.min + i, label: String(AGE.min + i), face: <span className="num">{digitsOf(AGE.min + i, who.digits)}</span> }))} /></Group>
      <Group label={t(who, 'app.child.lang')}><Pick label={t(who, 'app.child.lang')} cols={2} value={d.lang} onPick={(lang) => change({ lang, ...(lang === 'en' ? { digits: 'latn' } : d.lang === 'en' ? { digits: null } : {}) })} items={[{ value: 'ar', label: 'عربي' }, { value: 'en', label: 'English' }]} /></Group>
      {d.lang === 'en' ? <p className="hint"><Txt>{t(who, 'app.child.digitsEn')}</Txt></p>
        : <Group label={t(who, 'app.child.digits')}><Pick className="pages small" label={t(who, 'app.child.digits')} cols={2} value={d.digits} onPick={(digits) => change({ digits })} items={(['arab', 'latn'] as const).map((x) => ({ value: x, label: digitsOf('123', x), face: <BookPage digits={x} size={27} /> }))} /></Group>}
      <Group label={t(who, 'app.child.avatar')}><Pick className="faces" label={t(who, 'app.child.avatar')} cols={4} value={d.avatar} onPick={(avatar) => change({ avatar })} items={AVATARS.map((a) => ({ value: a, label: a, disabled: !free.includes(a), face: <Face kind={a} size={56} /> }))} /></Group>
    </Screen>
  );
}
const Group = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="field"><span className="field-name">{label}</span>{children}</div>;
