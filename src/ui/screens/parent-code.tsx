/** 25. The parent's four digits: made once with a recovery word, then asked for every time the app comes back from the background. */
import './first.css';
import { useEffect, useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { useApp } from '../../app/store';
import { parentTongue } from '../../app/words';
import { t } from '../../i18n';
import { afterTry, fits, goodCode, goodWord, lock, waitLeft } from '../../profiles/code';
import { Button, Field, Icon, NumPad, Screen, Txt } from '../kit';

type Stage = 'make' | 'repeat' | 'word' | 'enter' | 'forgot';
export default function ParentCode({ params: { next } }: { params: Routes['parent-code'] }) {
  const { settings, set, openParent, back, route, go, order } = useApp(), who = parentTongue(settings.parentLang);
  const [stage, setStage] = useState<Stage>(settings.code ? 'enter' : 'make'), [value, setValue] = useState(''), [first, setFirst] = useState(''), [word, setWord] = useState(''), [note, setNote] = useState<string | null>(null), [busy, setBusy] = useState(false), [wait, setWait] = useState(() => waitLeft(settings, clock.now()));
  useEffect(() => { if (!wait) return; const id = setTimeout(() => { setWait(0); setNote(null); }, wait); return () => clearTimeout(id); }, [wait]);
  const enter = () => { openParent(true); if (route.name === 'parent-code') go(next ?? 'parent', {}, { replace: true }); };
  const tried = (right: boolean, wrongKey: string) => { const now = clock.now(), after = afterTry(settings, right, now); set(after); setWait(waitLeft(after, now)); setValue(''); setNote(right ? null : waitLeft(after, now) ? 'app.code.wait' : wrongKey); };
  const digits = async (code: string) => {
    setValue(code); if (!goodCode(code) || busy) return;
    if (stage === 'make') { setFirst(code); setValue(''); setNote(null); setStage('repeat'); return; }
    if (stage === 'repeat') {
      setValue(''); if (code !== first) { setNote('app.code.differ'); setStage('make'); return; }
      setNote(null); if (!settings.word) { setStage('word'); return; }
      setBusy(true); set({ code: await lock(first) }); setBusy(false); enter(); return;
    }
    setBusy(true); const right = await fits(code, settings.code); setBusy(false); tried(right, 'app.code.no'); if (right) enter();
  };
  const useWord = async () => {
    if (!goodWord(word) || busy) return; setBusy(true);
    if (stage === 'word') { set({ code: await lock(first), word: await lock(word) }); setBusy(false); enter(); return; }
    const right = await fits(word, settings.word); setBusy(false); tried(right, 'app.code.wordNo'); if (right) { setWord(''); setStage('make'); }
  };
  const byWord = stage === 'word' || stage === 'forgot', title = { make: 'app.code.new', repeat: 'app.code.repeat', word: 'app.code.word', enter: 'app.code.enter', forgot: 'app.code.wordAsk' }[stage];
  const other = settings.parentLang === 'ar' ? 'en' : 'ar';
  return (
    <Screen name="parent-code" who={who} className="code" onBack={() => { if (stage === 'forgot') { setStage('enter'); setNote(null); } else if (route.name === 'parent-code' || useApp.getState().history.length) back(); else go(order.length ? 'who' : 'start', {}, { replace: true }); }} end={<Button kind="quiet" lang={other} onClick={() => set({ parentLang: other })}>{other === 'en' ? 'English' : 'عربي'}</Button>}
      foot={byWord ? <Button wide disabled={!goodWord(word) || busy || wait > 0} onClick={() => void useWord()}>{t(who, busy ? 'app.code.saving' : 'app.done')}<Icon name="check" /></Button> : undefined}>
      <div className="code-top"><Icon name="lock" size={44} /><h1>{t(who, title)}</h1>{stage === 'make' && !note && <p className="hint"><Txt>{t(who, 'app.code.newHint')}</Txt></p>}</div>
      {note && <p className="notice" role="alert"><Icon name="help" /><span>{t(who, note)}</span></p>}
      {byWord ? <Field label={t(who, 'app.code.word')} hint={stage === 'word' ? t(who, 'app.code.wordHint') : undefined}>{(id) => <input id={id} className="input" dir="auto" autoFocus autoComplete="off" autoCorrect="off" value={word} onChange={(e) => setWord(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void useWord(); }} />}</Field> : <>
        <div className="dots" role="img" aria-label={t(who, 'app.code.filled', { n: value.length })} dir="ltr">{[0, 1, 2, 3].map((i) => <i key={i} className={i < value.length ? 'in' : ''} />)}</div>
        <NumPad digits={who.digits} value={value} maxLen={4} disabled={busy || wait > 0} onChange={(v) => void digits(v)} onDone={() => void digits(value)} labels={{ erase: t(who, 'app.code.erase'), done: t(who, 'app.done'), remainder: t(who, 'app.code.remainder') }} />
        {stage === 'enter' && <button type="button" className="text-btn" onClick={() => { setStage('forgot'); setNote(null); setValue(''); }}>{t(who, 'app.code.forgot')}</button>}
      </>}
    </Screen>
  );
}
