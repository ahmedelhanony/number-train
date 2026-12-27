/** 27. The parent's settings: one child at a time, then this phone. */
import './extra.css';
import { useEffect, useRef, useState } from 'react';
import { clock } from '../../app/clock';
import { give } from '../../app/give';
import { applyUpdate, downloadStage, DownloadError, removeStage, stagePack, stageState, storageUse, updateReady, type Pack } from '../../app/offline';
import type { Routes } from '../../app/routes';
import { useApp } from '../../app/store';
import { counted, nameOf, parentTongue } from '../../app/words';
import { getStage, lessonsOf, stageTitle } from '../../content';
import { currentStage, formatNumber } from '../../engine';
import { t, type Tongue } from '../../i18n';
import { backupIsDue, makeBackup } from '../../profiles/backup';
import { toCsv } from '../../profiles/csv';
import { MINUTES } from '../../profiles/register';
import type { ChildState } from '../../types';
import { Button, Dialog, digitsOf, Face, Icon, Pick, Screen, Switch, toast, Txt } from '../kit';
import { Restore } from './restore';

const mega = (bytes: number): number => Math.max(1, Math.round(bytes / 1_048_576));
export default function Settings(_: { params: Routes['settings'] }) {
  const { children, order, settings, set, back, go, parentOpen } = useApp(), who = parentTongue(settings.parentLang), kids = order.map((id) => children[id]!), [at, setAt] = useState(order[0] ?? null), s = at ? children[at] : undefined;
  const [use, setUse] = useState<{ used: number; all: number; safe: boolean } | null>(null);
  useEffect(() => { void storageUse().then(setUse); }, [order.length]);
  useEffect(() => { if (!s && order.length) setAt(order[0]!); }, [s, order]);
  if (!parentOpen) return null;
  return (
    <Screen name="settings" who={who} scroll title={t(who, 'app.set.title')} onBack={back}>
      {updateReady() && <div className="card"><h2>{t(who, 'app.set.update')}</h2><Button wide onClick={applyUpdate}><Icon name="redo" />{t(who, 'app.set.updateGo')}</Button></div>}
      {backupIsDue(kids, settings.lastBackupAt, clock.now()) && <p className="notice"><Icon name="save" /><span>{t(who, 'app.who.backup')}</span></p>}
      {kids.length > 0 && <div className="kids" role="group" aria-label={t(who, 'app.set.children')}>{kids.map((k) => <button key={k.profile.id} type="button" aria-pressed={k.profile.id === at} onClick={() => setAt(k.profile.id)}><Face kind={k.profile.avatar} size={60} />{nameOf(k.profile)}</button>)}</div>}
      {s && <ChildCard key={s.profile.id} s={s} who={who} />}
      <section className="card">
        <h2>{t(who, 'app.set.phone')}</h2>
        <Switch label={t(who, 'app.set.captions')} on={settings.captions} onChange={(captions) => set({ captions })} />
        <div className="field"><span className="field-name">{t(who, 'app.set.lang')}</span><Pick label={t(who, 'app.set.lang')} cols={2} value={settings.parentLang} onPick={(parentLang) => set({ parentLang })} items={[{ value: 'ar', label: 'عربي' }, { value: 'en', label: 'English' }]} /></div>
        <div className="rows"><Button kind="quiet" wide onClick={() => { set({ code: null }); go('parent-code', { next: 'settings' }); }}><Icon name="lock" />{t(who, 'app.set.newCode')}</Button><Restore who={who} />{kids.length < 8 && <Button kind="quiet" wide onClick={() => go('child', {})}><Icon name="plus" />{t(who, 'app.child.new')}</Button>}</div>
        {use && use.all > 0 && <div className="field"><span className="field-name">{t(who, 'app.set.storage')}</span><div className="meter"><i style={{ width: `${Math.max(1, Math.min(100, (use.used / use.all) * 100))}%` }} /></div><small><Txt>{t(who, 'app.set.used', { used: formatNumber(mega(use.used), who.digits), all: formatNumber(mega(use.all), who.digits) })}</Txt></small><small>{t(who, use.safe ? 'app.set.kept' : 'app.set.notKept')}</small></div>}
      </section>
    </Screen>
  );
}

function ChildCard({ s, who: base }: { s: ChildState; who: Tongue }) {
  const { update, go, set, remove } = useApp(), id = s.profile.id, who = { ...base, gender: s.profile.gender }, name = nameOf(s.profile), [erase, setErase] = useState<0 | 1 | 2>(0), change = (c: Partial<ChildState['profile']>) => update(id, (x) => ({ ...x, profile: { ...x.profile, ...c } }));
  const backup = async () => { const f = await makeBackup(id, clock.now()), how = await give(f, 'share'); if (how !== 'closed') { set({ lastBackupAt: clock.now() }); toast(t(who, 'app.saved')); } };
  const csv = () => void give(new File([toCsv(s, who.lang)], `number-train-${s.profile.avatar}.csv`, { type: 'text/csv' }), 'share');
  const gone = () => { setErase(0); remove(id); toast(t(who, 'app.set.erased'), 'trash'); };
  return (
    <section className="card">
      <h2>{name}</h2>
      <div className="rows"><Button kind="primary" wide onClick={() => go('parent', { childId: id })}><Icon name="list" />{t(who, 'app.set.report')}</Button><Button kind="quiet" wide onClick={() => go('child', { id })}><Icon name="pencil" />{t(who, 'app.set.edit')}</Button><Button kind="quiet" wide onClick={() => go('name-audio', { childId: id })}><Icon name="sound" />{t(who, 'app.set.sound')}</Button></div>
      <div className="field set-minutes"><span className="field-name">{t(who, 'app.set.minutes')}</span><Pick label={t(who, 'app.set.minutes')} cols={4} value={s.profile.sessionMinutes} onPick={(sessionMinutes) => change({ sessionMinutes })} items={MINUTES.map((m) => ({ value: m, label: String(m), face: <span className="num">{digitsOf(m, who.digits)}</span> }))} /></div>
      <Switch label={t(who, 'app.set.race')} hint={<Txt>{t(who, 'app.set.raceHint')}</Txt>} on={s.profile.speedEnabled} onChange={(speedEnabled) => change({ speedEnabled })} />
      <Switch label={t(who, 'app.set.youtube')} hint={t(who, 'app.set.youtubeHint')} on={s.profile.youtubeEnabled} onChange={(youtubeEnabled) => change({ youtubeEnabled })} />
      <Button kind="quiet" wide onClick={() => go('watch', { childId: id, lessonId: lessonsOf(currentStage(s) ?? 'd-7')[0]!.id })}><Icon name="film" />{t(who, 'app.set.videos')}</Button>
      <hr /><StageFiles s={s} who={who} /><hr />
      <div className="rows"><Button wide onClick={() => void backup()}><Icon name="save" />{t(who, 'app.set.backup')}</Button><p className="hint">{t(who, 'app.set.backupHint')}</p><Button kind="quiet" wide onClick={csv}><Icon name="file" />{t(who, 'app.set.csv')}</Button><Button kind="quiet" wide onClick={() => setErase(1)}><Icon name="trash" />{t(who, 'app.set.erase')}</Button></div>
      {erase > 0 && <Dialog key={erase} who={who} title={t(who, erase === 1 ? 'app.set.erase1' : 'app.set.erase2', erase === 1 ? { name } : {})} onClose={() => setErase(0)} actions={<><Button kind="quiet" onClick={() => setErase(0)}>{t(who, 'app.cancel')}</Button><Button kind="danger" onClick={() => (erase === 1 ? setErase(2) : gone())}><Icon name="trash" />{t(who, erase === 1 ? 'app.set.eraseYes' : 'app.set.eraseNow')}</Button></>}>
        <p><Txt>{erase === 1 ? t(who, 'app.set.erase1what', { lessons: counted(who, 'lesson', s.doneLessons.length) }) : t(who, 'app.set.erase2what')}</Txt></p>
      </Dialog>}
    </section>
  );
}
/** the films and sounds of the child's stage on this phone */
function StageFiles({ s, who }: { s: ChildState; who: Tongue }) {
  const stage = currentStage(s) ?? 'd-7', place = stageTitle(getStage(stage), who.lang).place, [pack, setPack] = useState<Pack | null>(null), [part, setPart] = useState<number | null>(null), [note, setNote] = useState<string | null>(null), stop = useRef<AbortController | null>(null);
  useEffect(() => { void stagePack(s.profile, stage).then(setPack); return () => stop.current?.abort(); }, [stage, s.profile.lang, s.profile.digits]);
  if (!pack) return null;
  if (!pack.urls.length) return <p className="hint">{t(who, 'app.set.stageNone')}</p>;
  const have = stageState(pack.key);
  const get = async () => { stop.current = new AbortController(); setNote(null); setPart(0); try { await downloadStage(s.profile, stage, setPart, stop.current.signal); } catch (e) { if (!(e instanceof DownloadError) || e.why !== 'stopped') setNote(e instanceof DownloadError && e.why === 'full' ? 'app.set.stageFull' : 'app.set.stageNet'); } setPart(null); };
  return (
    <div className="rows">
      <p className="hint"><Txt>{have === 'whole' ? t(who, 'app.set.stageOn', { place }) : t(who, 'app.set.stageSize', { n: formatNumber(mega(pack.bytes), who.digits) })}</Txt></p>
      {part !== null ? <><div className="meter"><i style={{ width: `${part * 100}%` }} /></div><Button kind="quiet" wide onClick={() => stop.current?.abort()}><Icon name="close" /><Txt>{`${t(who, 'app.set.stageGo', { n: Math.round(part * 100) })}، ${t(who, 'app.set.stageStop')}`}</Txt></Button></>
        : have === 'whole' ? <Button kind="quiet" wide onClick={() => void removeStage(s.profile, stage).then(() => setPack({ ...pack }))}><Icon name="trash" />{t(who, 'app.set.stageOut')}</Button> : <Button kind="quiet" wide onClick={() => void get()}><Icon name="save" />{t(who, 'app.set.stage', { place })}</Button>}
      {note && <p className="notice" role="alert"><Icon name="help" /><span>{t(who, note)}</span></p>}
    </div>
  );
}
