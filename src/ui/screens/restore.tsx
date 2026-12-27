/** Opens a backup file and puts the child back. Used on the first screen, in the settings and after a wiped storage. */
import { useState } from 'react';
import { useApp } from '../../app/store';
import { nameOf } from '../../app/words';
import { t, type Tongue } from '../../i18n';
import { BackupError, readBackup, restoreBackup, type Backup } from '../../profiles/backup';
import { Button, Dialog, FileButton, toast, Txt } from '../kit';

export function Restore({ who, kind = 'quiet', plain }: { who: Tongue; kind?: 'action' | 'quiet'; plain?: boolean }) {
  const [ask, setAsk] = useState<Backup | null>(null), children = useApp((s) => s.children);
  const fail = (e: unknown) => toast(t(who, `app.set.${e instanceof BackupError ? e.why : 'broken'}`), 'help', 5000);
  const put = async (b: Backup) => {
    setAsk(null);
    try { const id = await restoreBackup(b), { children: now, route, go } = useApp.getState(); toast(t(who, 'app.set.restored', { name: nameOf(now[id]!.profile) })); if (route.name !== 'settings') go('who', {}, { replace: true }); } catch (e) { fail(e); }
  };
  const read = async (f: File) => { try { const b = readBackup(await f.text()); if (children[b.child.profile.id]) setAsk(b); else await put(b); } catch (e) { fail(e); } };
  return (
    <>
      <FileButton accept=".json,application/json" icon="file" kind={kind} wide plain={plain} onFile={(f) => void read(f)}>{t(who, plain ? 'app.start.restore' : 'app.set.restore')}</FileButton>
      {ask && <Dialog who={who} title={t(who, 'app.set.restore')} onClose={() => setAsk(null)} actions={<><Button onClick={() => void put(ask)}>{t(who, 'app.set.overYes')}</Button><Button kind="quiet" onClick={() => setAsk(null)}>{t(who, 'app.cancel')}</Button></>}>
        <p><Txt>{t(who, 'app.set.over', { name: nameOf(ask.child.profile) })}</Txt></p>
      </Dialog>}
    </>
  );
}
