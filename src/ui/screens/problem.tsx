/** 28. Something is missing: no net, no room, wiped storage, an error, or the phone lies on its side. Always one clear way out. */
import './first.css';
import type { Routes } from '../../app/routes';
import { useApp } from '../../app/store';
import { hush, sayLine, wasTouched } from '../../app/sound';
import { goHome } from '../../app/session';
import { t, type Tongue } from '../../i18n';
import { Button, FennokView, Icon, Screen, T, useOnOpen } from '../kit';
import { Restore } from './restore';

const kid = (): string | null => { const { route, order, children } = useApp.getState(), id = (route.params as { childId?: string }).childId; return id && children[id] ? id : order.length === 1 ? order[0]! : null; };
export default function Problem({ params: { kind } }: { params: Routes['problem'] }) {
  const { children, settings, go, set } = useApp(), id = kid(), p = id ? children[id]!.profile : null;
  const who: Tongue = p ? { lang: p.lang, digits: p.digits, gender: p.gender } : { lang: settings.parentLang, digits: settings.parentLang === 'ar' ? 'arab' : 'latn', gender: 'm' };
  const wiped = kind === 'storage' && !Object.keys(children).length, key = kind === 'storage' && !wiped ? 'room' : kind;
  useOnOpen(() => { if (wasTouched() && kind === 'error') void sayLine(who, 'app.oops'); if (wasTouched() && kind === 'rotate') { hush(); void sayLine(who, 'app.turn'); } });
  const home = () => { if (id) goHome(id); else go('who', {}, { replace: true }); };
  if (kind === 'rotate') return <div className="turn" dir={who.lang === 'ar' ? 'rtl' : 'ltr'}><Icon name="turn" size={72} /><h1><T who={who} k="app.problem.rotate" /></h1></div>;
  return (
    <Screen name="problem" who={who} className="problem">
      <FennokView pose={kind === 'error' ? 'surprised' : 'think'} size={170} />
      <h1>{t(who, `app.problem.${key}`)}</h1><p>{t(who, `app.problem.${key}What`)}</p>
      {wiped && <Restore who={who} kind="action" />}
      {kind === 'offline' && <Button wide onClick={() => location.reload()}><Icon name="redo" />{t(who, 'app.problem.again')}</Button>}
      {wiped ? <Button kind="quiet" wide onClick={() => { set({}); go('start', {}, { replace: true }); }}>{t(who, 'app.problem.fresh')}</Button>
        : <Button kind={kind === 'offline' ? 'quiet' : 'action'} wide onClick={home}><Icon name="home" />{t(who, 'app.home')}</Button>}
    </Screen>
  );
}
