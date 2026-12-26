/** 2. Who's playing: every child looks out of a window of the train. One touch, he hears his name and is in his world. */
import './first.css';
import type { CSSProperties } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { goHome } from '../../app/session';
import { speak } from '../../app/sound';
import { useApp } from '../../app/store';
import { nameOf } from '../../app/words';
import { t } from '../../i18n';
import { backupIsDue } from '../../profiles/backup';
import { callLine, loadOwnName } from '../../profiles/names';
import { MAX_CHILDREN } from '../../profiles/register';
import { player } from '../../audio/player';
import { Button, Face, Fit, Icon, T } from '../kit';
import { AR, Both } from './start';

export default function Who(_: { params: Routes['who'] }) {
  const { order, children, settings, go, openParent } = useApp(), kids = order.map((id) => children[id]!), room = kids.length < MAX_CHILDREN;
  // an even number of children fills the rows, so the free seat gets a low row of its own
  const even = room && (kids.length % 2 === 0 || kids.length === 1), rows = kids.length === 1 ? 1 : Math.ceil((kids.length + Number(room && !even)) / 2);
  const enter = async (id: string) => {
    openParent(false); const p = children[id]!.profile;
    // the call must be ready before the screen changes, but a slow phone never waits for it
    await Promise.race([player.unlock().then(() => loadOwnName(p)), new Promise((r) => setTimeout(r, 250))]).catch(() => undefined);
    void speak(p, callLine(p)); goHome(id);
  };
  return (
    <main className="screen who" data-screen="who">
      <header className="bar"><h1 className="bar-title"><Both k="app.who.title" /></h1><Button kind="quiet" onClick={() => go('parent', {})}><Icon name="lock" size={24} />{t({ ...AR, lang: settings.parentLang }, 'app.who.parent')}</Button></header>
      <div className="body">
        <div className={`car ${even ? 'even' : ''} ${kids.length === 1 ? 'one' : ''}`} style={{ '--rows': rows } as CSSProperties}>
          {kids.map(({ profile: p }) => (
            <button key={p.id} type="button" className="window" aria-label={t({ lang: p.lang, digits: p.digits, gender: p.gender }, 'app.who.play', { name: nameOf(p) })} onClick={() => void enter(p.id)}>
              <span className="glass"><Face kind={p.avatar} size={96} /></span><span className="plate" lang={p.lang} dir="auto"><Fit max={26}>{nameOf(p)}</Fit></span>
            </button>
          ))}
          {room && <button type="button" className="window new" onClick={() => go('start', {})}><span className="glass"><Icon name="plus" size={48} /></span><span className="plate"><T who={{ ...AR, lang: settings.parentLang }} k="app.who.new" /></span></button>}
        </div>
        <div className="wheels" aria-hidden="true"><i /><i /><i /><i /></div>
        {backupIsDue(kids, settings.lastBackupAt, clock.now()) && <button type="button" className="notice" onClick={() => go('settings', {})}><Icon name="save" />{t({ ...AR, lang: settings.parentLang }, 'app.who.backup')}</button>}
      </div>
    </main>
  );
}
