/** 5. How the name sounds: hear it, choose the right reading, or record it. */
import './first.css';
import { useState } from 'react';
import type { Routes } from '../../app/routes';
import type { ChildProfile } from '../../types';
import { player } from '../../audio/player';
import { useApp, useChild } from '../../app/store';
import { parentTongue } from '../../app/words';
import { t } from '../../i18n';
import { clipOfName, readingsOf, saveOwnName } from '../../profiles/names';
import { Button, Face, Fit, Icon, Pick, Screen, useOnOpen } from '../kit';
import { Recorder } from './recorder';

export default function NameAudio({ params: { childId } }: { params: Routes['name-audio'] }) {
  const s = useChild(childId), { settings, update, go, back } = useApp(), who = parentTongue(settings.parentLang, s.profile.gender), found = readingsOf(s.profile.name);
  const [record, setRecord] = useState(!found.length), [ref, setRef] = useState(s.profile.nameAudio.kind === 'library' && found.some((n) => n.id === s.profile.nameAudio.ref) ? s.profile.nameAudio.ref : (found[0]?.id ?? null));
  const hear = (id: string | null) => { if (id) void player.say('ar', [clipOfName(id)], found.find((n) => n.id === id)?.ar ?? ''); };
  useOnOpen(() => { if (!record) hear(ref); });
  const keep = (nameAudio: ChildProfile['nameAudio']) => { update(childId, (x) => ({ ...x, profile: { ...x.profile, nameAudio } })); if (s.placement || s.placementDraft) back(); else go('start-point', { childId }, { replace: true }); };
  return (
    <Screen name="name-audio" who={who} scroll title={t(who, 'app.say.title')} onBack={back} foot={<Button kind="quiet" wide onClick={() => keep({ kind: 'generic', ref: null })}>{t(who, 'app.say.skip')}</Button>}>
      <div className="name-card"><Face kind={s.profile.avatar} size={84} /><Fit max={34}>{s.profile.name}</Fit></div>
      <p>{t(who, record ? 'app.say.unknown' : found.length > 1 ? 'app.say.two' : 'app.say.known')}</p>
      {record ? <Recorder who={who} byChild={false} mayPickFile onKeep={(b) => void saveOwnName(childId, b).then(() => keep({ kind: 'recorded', ref: `name/${childId}` }))} /> : <>
        <Pick className="readings" label={t(who, 'app.say.title')} value={ref} onPick={(id) => { setRef(id); hear(id); }} items={found.map((n) => ({ value: n.id, label: n.ar, face: <span className="reading"><Icon name="sound" />{n.ar}</span> }))} />
        <Button wide onClick={() => ref && keep({ kind: 'library', ref })}><Icon name="check" />{t(who, 'app.say.right')}</Button>
        <Button kind="quiet" wide onClick={() => setRecord(true)}><Icon name="mic" />{t(who, 'app.say.other')}</Button>
      </>}
    </Screen>
  );
}
