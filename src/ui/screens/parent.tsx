/** 26. The parent page: one child at a time, never side by side. The App asks for the code before it opens. */
import './first.css';
import './placement.css';
import '../../parent/parent.css';
import type { Routes } from '../../app/routes';
import { useApp } from '../../app/store';
import { nameOf, parentTongue } from '../../app/words';
import { t } from '../../i18n';
import { Page } from '../../parent/Page';
import { Button, Face, Screen, Txt } from '../kit';

export default function Parent({ params: { childId } }: { params: Routes['parent'] }) {
  const { children, order, settings, set, back, go, parentOpen } = useApp();
  const id = childId && children[childId] ? childId : order.length === 1 ? order[0] : undefined, s = id ? children[id] : undefined, who = parentTongue(settings.parentLang, s?.profile.gender);
  if (!parentOpen) return null;
  const lang = <Button kind="quiet" data-lang="" lang={who.lang === 'ar' ? 'en' : 'ar'} onClick={() => set({ parentLang: who.lang === 'ar' ? 'en' : 'ar' })}>{t(who, 'parent.other')}</Button>;
  return (
    <Screen name="parent" who={who} scroll className="pa" title={s ? <span className="pa-name"><Face kind={s.profile.avatar} size={44} /><Txt>{nameOf(s.profile)}</Txt></span> : t(who, 'parent.title')} onBack={back} end={lang}>
      {s ? <Page key={s.profile.id} who={who} child={s} />
        : order.length === 0 ? <p>{t(who, 'parent.noData')}</p>
          : <><h2>{t(who, 'parent.pick')}</h2>{order.map((k) => <Button key={k} kind="quiet" wide data-pick={k} onClick={() => go('parent', { childId: k })}><Face kind={children[k]!.profile.avatar} size={48} />{nameOf(children[k]!.profile)}</Button>)}</>}
    </Screen>
  );
}
