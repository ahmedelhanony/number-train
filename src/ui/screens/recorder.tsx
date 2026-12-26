/** Records a name in two seconds, plays it back, keeps it. When the microphone fails, the parent gets "choose a sound file" at once. */
import './first.css';
import { useEffect, useRef, useState } from 'react';
import { player } from '../../audio/player';
import { hush, sayLine } from '../../app/sound';
import { t, type Tongue } from '../../i18n';
import { cleanName, recordName, SoundError } from '../../profiles/sound';
import { Button, FileButton, Icon } from '../kit';

const TRY = 'own-try';
export function Recorder({ who, byChild, mayPickFile, onKeep }: { who: Tongue; byChild: boolean; mayPickFile: boolean; onKeep(b: Blob): void }) {
  const [state, set] = useState<'idle' | 'wait' | 'on' | 'heard'>('idle'), [why, setWhy] = useState<SoundError['why'] | null>(null), blob = useRef<Blob | null>(null), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const play = () => { if (blob.current) { player.addOwn(TRY, blob.current); void player.say(who.lang, [TRY], ''); } };
  const take = async (get: () => Promise<Blob>) => {
    setWhy(null); set('wait');
    try { const b = await get(); if (!alive.current) return; blob.current = b; set('heard'); play(); } catch (e) { if (!alive.current) return; setWhy(e instanceof SoundError ? e.why : 'no-mic'); set('idle'); }
  };
  const record = () => void take(async () => { if (byChild) await sayLine(who, 'app.name.say'); hush(); return recordName(2000, () => { if (alive.current) set('on'); }); });
  const words = why === 'no-mic' && byChild && !mayPickFile ? 'app.say.no-mic-child' : why && `app.say.${why}`;
  return (
    <div className="recorder">
      {state !== 'heard' && <button type="button" className={`mic ${state}`} disabled={state !== 'idle'} onClick={record}>
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" /><circle className="run" cx="60" cy="60" r="55" pathLength="100" /></svg><Icon name="mic" size={56} />
      </button>}
      {state !== 'heard' && <p aria-live="polite">{t(who, state === 'on' ? 'app.say.now' : 'app.say.record')}</p>}
      {state === 'heard' && <><Button kind="quiet" wide onClick={play}><Icon name="sound" />{t(who, 'app.say.listen')}</Button><Button wide onClick={() => blob.current && onKeep(blob.current)}><Icon name="check" />{t(who, 'app.say.right')}</Button><Button kind="quiet" wide onClick={record}><Icon name="redo" />{t(who, 'app.say.again')}</Button></>}
      {words && <div className="notice" role="alert"><Icon name="help" /><span>{t(who, words)}</span></div>}
      {mayPickFile && (!byChild || why === 'no-mic') && state !== 'heard' && state !== 'on' && <FileButton accept="audio/*" icon="file" kind={why === 'no-mic' ? 'action' : 'quiet'} wide onFile={(f) => void take(() => cleanName(f))}>{t(who, 'app.say.file')}</FileButton>}
    </div>
  );
}
