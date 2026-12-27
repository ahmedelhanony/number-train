/** 23. A picture the child can keep: his name, the place, the date, in his language and digits. */
import './extra.css';
import { useEffect, useMemo, useRef } from 'react';
import { clock } from '../../app/clock';
import { give } from '../../app/give';
import type { Routes } from '../../app/routes';
import { goHome } from '../../app/session';
import { sayLine } from '../../app/sound';
import { tongue, useChild } from '../../app/store';
import { nameOf } from '../../app/words';
import { t } from '../../i18n';
import { player } from '../../audio/player';
import { Ask, Button, Icon, Screen, useOnOpen } from '../kit';
import { drawCertificate, PAPER } from './certificate-draw';

export default function Certificate({ params: { childId, stage } }: { params: Routes['certificate'] }) {
  const s = useChild(childId), who = tongue(s.profile), paper = useRef<HTMLCanvasElement>(null), got = s.certificates.find((c) => c.stage === stage), name = nameOf(s.profile), canShare = useMemo(() => 'share' in navigator && 'canShare' in navigator, []);
  useEffect(() => { const g = paper.current?.getContext('2d'); if (g && got) drawCertificate(g, { who, name, stage, at: got.at || clock.now() }); }, [stage, name, who.lang, who.digits, got]);
  useOnOpen(() => { if (got) { void player.effect('star'); void sayLine(who, stage === 'aswan' ? 'app.cert.aswan' : 'app.cert'); } });
  const file = (): Promise<File> => new Promise((ok, no) => paper.current!.toBlob((b) => (b ? ok(new File([b], `number-train-${stage}.png`, { type: 'image/png' })) : no(new Error('no picture'))), 'image/png'));
  if (!got) return <Screen name="certificate" who={who} onBack={() => goHome(childId)}><Ask pose="think">{t(who, 'app.cert.none')}</Ask></Screen>;
  return (
    <Screen name="certificate" who={who} className="cert" title={t(who, 'app.cert.title')} onBack={() => goHome(childId)}
      foot={<>{canShare && <Button onClick={() => void file().then((f) => give(f, 'share'))}><Icon name="share" />{t(who, 'app.cert.share')}</Button>}<Button kind={canShare ? 'quiet' : 'action'} onClick={() => void file().then((f) => give(f, 'save'))}><Icon name="save" />{t(who, 'app.cert.save')}</Button></>}>
      <canvas ref={paper} width={PAPER.w} height={PAPER.h} role="img" aria-label={`${t(who, 'app.cert.title')}، ${name}`} />
    </Screen>
  );
}
