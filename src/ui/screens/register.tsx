/** 4. The child registers alone: one question on each screen, asked aloud. Until a language is chosen, every question comes in both. */
import './first.css';
import { useEffect, useRef, useState } from 'react';
import type { Routes } from '../../app/routes';
import { setPage } from '../../app/App';
import { clock } from '../../app/clock';
import { hush, sayBoth, sayLine, speak } from '../../app/sound';
import { useApp } from '../../app/store';
import { t, type Tongue } from '../../i18n';
import { player } from '../../audio/player';
import { numLine } from '../../speech/clips';
import { AGE, freeAvatars, MAX_CHILDREN, newDraft, newId, profileOf, readyForPlacement, saidByPicture, stepDone, stepsFor, type Draft } from '../../profiles/register';
import { clipOfName, NAMES, namesLike, readingsOf, saveOwnName, type KnownName } from '../../profiles/names';
import { AVATARS } from '../../art';
import { Ask, Button, Dialog, digitsOf, Face, Icon, Pick, Screen, Txt } from '../kit';
import { BookPage, Cake, LastPicture } from './register-parts';
import { Recorder } from './recorder';
import { EN } from './start';

const hearName = (n: KnownName) => void player.say('ar', [clipOfName(n.id)], n.ar);

export default function Register(_: { params: Routes['register'] }) {
  const { children, settings, order, add, update, back } = useApp();
  const [id] = useState(newId), [d, setD] = useState<Draft>(newDraft), [at, setAt] = useState(0), own = useRef<Blob | null>(null), making = useRef(false);
  const steps = stepsFor(d), step = steps[Math.min(at, steps.length - 1)]!, both = steps.indexOf('lang') >= at;
  const who: Tongue = { lang: both ? 'ar' : d.lang!, digits: d.lang === 'en' ? 'latn' : (d.digits ?? 'arab'), gender: d.gender ?? 'm' };
  const change = (c: Partial<Draft>) => setD((o) => ({ ...o, ...c })), key = `app.ask.${step}`, full = order.length >= MAX_CHILDREN;
  const ask = () => (both ? sayBoth(key, who.gender) : sayLine(who, key));
  /** hearing a choice before taking it: in both languages while none is chosen */
  const hear = (line: string) => void (both ? sayBoth(line, who.gender) : sayLine(who, line));
  useEffect(() => { setPage(who.lang, 'train'); }, [who.lang]);
  useEffect(() => { if (!full) void ask(); return hush; }, [step]);

  const finish = async () => {
    if (making.current) return; making.current = true;
    const now = clock.now(); if (own.current) await saveOwnName(id, own.current).catch(() => undefined);
    add(profileOf(d, 'child', id, now)); update(id, (s) => readyForPlacement(s, saidByPicture(d.last), now)); void navigator.storage?.persist?.();
    void sayLine(who, 'app.ready'); useApp.setState({ route: { name: 'placement', params: { childId: id } }, history: [{ name: 'who', params: {} }] });
  };
  const next = () => { if (!stepDone(d, step)) return; if (at < steps.length - 1) setAt(at + 1); else void finish(); };
  if (full) return <Screen name="register" who={who} onBack={back}><Ask pose="think"><Txt>{t(who, 'app.full', { n: MAX_CHILDREN })}</Txt></Ask></Screen>;
  return (
    <Screen name="register" who={who} className={`register step-${step}`} onBack={() => (at ? setAt(at - 1) : back())}
      end={<div className="line-way" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1}>{steps.map((s, i) => <i key={s} className={i < at ? 'past' : i === at ? 'here' : ''}>{i === at && <Icon name="wagon" size={26} />}</i>)}</div>}
      foot={<Button wide ticket className="tall" disabled={!stepDone(d, step)} onClick={next}>{t(who, step === 'avatar' ? 'app.play' : 'app.next')}<Icon name="next" size={32} /></Button>}>
      <Ask pose={step === 'name' ? 'listen' : 'talk'} size={96} onHear={() => void ask()} hearLabel={t(who, 'app.hear')} second={both ? t({ ...EN, gender: who.gender }, key) : undefined}>{t(who, key)}</Ask>
      {step === 'name' && <NameStep d={d} who={who} id={id} change={change} onNext={next} onSound={(b) => { own.current = b; }} mayPickFile={settings.code !== null} />}
      {step === 'gender' && <Pick className="big-two" label={t(who, key)} cols={2} value={d.gender} onPick={(gender) => { change({ gender }); hear(gender === 'm' ? 'app.boy' : 'app.girl'); }}
        items={(['m', 'f'] as const).map((g) => ({ value: g, label: t(who, g === 'm' ? 'app.boy' : 'app.girl'), face: <><Kid girl={g === 'f'} /><span>{t(who, g === 'm' ? 'app.boy' : 'app.girl')}</span><small lang="en" dir="ltr">{t(EN, g === 'm' ? 'app.boy' : 'app.girl')}</small></> }))} />}
      {step === 'age' && <AgeStep age={d.age} who={who} onAge={(age) => { change({ age }); void speak({ lang: 'ar' }, numLine(age)); }} />}
      {step === 'lang' && <Pick className="big-two" label={t(who, key)} cols={2} value={d.lang} onPick={(lang) => { change({ lang }); void sayLine({ lang, gender: who.gender }, 'app.ask.lang'); }}
        items={[{ value: 'ar', label: 'عربي', face: <span className="tongue-ar" lang="ar">عربي</span> }, { value: 'en', label: 'English', face: <span className="tongue-en" lang="en">English</span> }]} />}
      {step === 'digits' && <Pick className="pages" label={t(who, key)} value={d.digits} onPick={(digits) => change({ digits })} items={(['arab', 'latn'] as const).map((x) => ({ value: x, label: digitsOf('123', x), face: <BookPage digits={x} size={54} /> }))} />}
      {step === 'last' && <Pick className="lasts" label={t(who, key)} cols={2} value={d.last} onPick={(last) => { change({ last }); hear(`app.last.${last}`); }}
        items={[1, 2, 3, 4, 5, 6, 0].map((n) => ({ value: n, label: t(who, `app.last.${n}`), face: <>{n > 0 && <LastPicture n={n} digits={who.digits} w={112} />}<span>{t(who, `app.last.${n}`)}</span></> }))} />}
      {step === 'avatar' && <Pick className="faces" label={t(who, key)} cols={3} value={d.avatar} onPick={(avatar) => { change({ avatar }); hear(`app.avatar.${avatar}`); }}
        items={AVATARS.map((a) => ({ value: a, label: a, disabled: !freeAvatars(Object.values(children)).includes(a), face: <Face kind={a} size={66} /> }))} />}
    </Screen>
  );
}

/** two children of the journey, told apart by hair and clothes */
function Kid({ girl }: { girl: boolean }) {
  return (
    <svg viewBox="0 0 100 110" width="104" height="114" aria-hidden="true" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {girl && <path d="M24 48C14 60 16 78 24 82C32 80 32 66 32 58M76 48C86 60 84 78 76 82C68 80 68 66 68 58" fill="#5A3A26" />}
      <path d={girl ? 'M30 108C30 86 38 78 50 78S70 86 70 108Z' : 'M28 108C28 88 36 80 50 80S72 88 72 108Z'} fill={girl ? 'var(--petal)' : 'var(--nile)'} />
      <circle cx="50" cy="50" r="27" fill="#E3A979" />
      <path d={girl ? 'M22 50C20 20 80 20 78 50C70 44 64 38 58 32C48 42 34 46 22 50Z' : 'M23 46C22 18 78 18 77 46C72 40 68 38 64 34C54 40 40 38 34 34C30 38 26 42 23 46Z'} fill="#5A3A26" />
      <circle cx="41" cy="54" r="2.6" fill="var(--ink)" stroke="none" /><circle cx="59" cy="54" r="2.6" fill="var(--ink)" stroke="none" /><path d="M43 64C47 68 53 68 57 64" fill="none" />
    </svg>
  );
}
function AgeStep({ age, who, onAge }: { age: number; who: Tongue; onAge(n: number): void }) {
  const set = (n: number) => { const x = Math.max(AGE.min, Math.min(AGE.max, n)); onAge(x); };
  return (
    <div className="age">
      <button type="button" className="cake" aria-label={t(who, 'app.age.more')} onClick={() => set(age + 1)}><Cake n={age} /></button>
      <div className="age-row"><button type="button" className="round" aria-label={t(who, 'app.age.less')} disabled={age <= AGE.min} onClick={() => set(age - 1)}><Icon name="minus" size={40} /></button>
        <output className="num" aria-live="polite"><span>{digitsOf(age, 'arab')}</span><span>{age}</span></output>
        <button type="button" className="round" aria-label={t(who, 'app.age.more')} disabled={age >= AGE.max} onClick={() => set(age + 1)}><Icon name="plus" size={40} /></button></div>
    </div>
  );
}
function NameStep({ d, who, id, change, onNext, onSound, mayPickFile }: { d: Draft; who: Tongue; id: string; change(c: Partial<Draft>): void; onNext(): void; onSound(b: Blob | null): void; mayPickFile: boolean }) {
  const [open, setOpen] = useState<'say' | 'list' | null>(null), found = readingsOf(d.name);
  const type = (name: string) => { const one = readingsOf(name)[0]; onSound(null); change({ name, nameAudio: one ? { kind: 'library', ref: one.id } : null }); };
  const take = (n: KnownName) => { change({ nameAudio: { kind: 'library', ref: n.id } }); hearName(n); };
  return (
    <div className="name-step">
      <input className="input" dir="auto" aria-label={t(who, 'app.name.type')} placeholder={t(who, 'app.name.type')} value={d.name} maxLength={40} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="next" onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur(); onNext(); } }} />
      {found.length > 0 && d.nameAudio?.kind === 'library' && <Pick className="readings" label={t(who, 'app.name.which')} cols={Math.min(3, found.length)} value={d.nameAudio.ref} onPick={(ref) => take(found.find((n) => n.id === ref)!)} items={found.slice(0, 3).map((n) => ({ value: n.id, label: n.ar, face: <span className="reading"><Icon name="sound" />{n.ar}</span> }))} />}
      <div className="two"><button type="button" className="tile" onClick={() => setOpen('say')}><Icon name={d.nameAudio?.kind === 'recorded' ? 'check' : 'mic'} size={40} />{t(who, 'app.name.say')}</button>
        {NAMES.length > 0 && <button type="button" className="tile" onClick={() => { setOpen('list'); void sayLine(who, 'app.name.list'); }}><Icon name="list" size={40} />{t(who, 'app.name.list')}</button>}</div>
      {open === 'say' && <Dialog who={who} title={t(who, 'app.name.say')} onClose={() => setOpen(null)}><Recorder who={who} byChild mayPickFile={mayPickFile} onKeep={(b) => { onSound(b); change({ nameAudio: { kind: 'recorded', ref: `name/${id}` } }); setOpen(null); }} /></Dialog>}
      {open === 'list' && <NameList who={who} typed={d.name} onClose={() => setOpen(null)} onTake={(n) => { onSound(null); change({ name: n.ar.replace(/[\u064B-\u0652]/g, ''), nameAudio: { kind: 'library', ref: n.id } }); setOpen(null); }} />}
    </div>
  );
}
/** every name can be heard before it is taken */
function NameList({ who, typed, onTake, onClose }: { who: Tongue; typed: string; onTake(n: KnownName): void; onClose(): void }) {
  const [now, setNow] = useState<KnownName | null>(null), [part, setPart] = useState(typed), list = namesLike(part);
  return (
    <Dialog who={who} className="names" title={t(who, 'app.ask.name')} onClose={onClose} actions={<Button wide disabled={!now} onClick={() => now && onTake(now)}>{now ? now.ar : t(who, 'app.name.which')}<Icon name="check" /></Button>}>
      <input className="input" dir="auto" aria-label={t(who, 'app.name.type')} placeholder={t(who, 'app.name.type')} value={part} autoComplete="off" onChange={(e) => setPart(e.target.value)} />
      <ul>{list.map((n) => <li key={n.id}><button type="button" className="tile" aria-pressed={now?.id === n.id} onClick={() => { setNow(n); hearName(n); }}><Icon name="sound" /><span>{n.ar}</span></button></li>)}</ul>
      {!list.length && <p>{t(who, 'app.name.none')}</p>}
    </Dialog>
  );
}
