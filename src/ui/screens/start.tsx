/** 1. First screen: a parent or a child, in both languages, before anything is known. */
import './first.css';
import { Fragment } from 'react';
import type { Routes } from '../../app/routes';
import { useApp } from '../../app/store';
import { sayBoth } from '../../app/sound';
import { t } from '../../i18n';
import { engine, wagonBody } from '../../art';
import { FennokView, Icon, IconButton, Pic, Scene } from '../kit';
import { Restore } from './restore';

export const AR = { lang: 'ar', digits: 'arab', gender: 'm' } as const, EN = { lang: 'en', digits: 'latn', gender: 'm' } as const;
/** the same words in both languages, Arabic first */
export const Both = ({ k }: { k: string }) => <Fragment><span lang="ar" dir="rtl">{t(AR, k)}</span><small lang="en" dir="ltr">{t(EN, k)}</small></Fragment>;

export default function Start(_: { params: Routes['start'] }) {
  const { go, back, order, history } = useApp(), car = wagonBody(4);
  return (
    <main className="screen start" data-screen="start">
      <div className="start-view">
        <Scene id="a-1" />
        <h1 className="sign"><Both k="app.name" /></h1>
        <div className="start-train" aria-hidden="true"><Pic items={engine()} box={[-4, -108, 98, 112]} w={98} /><Pic items={car.items} box={[-4, -108, car.w + 8, 112]} w={car.w + 8} /></div>
        <div className="start-guide"><FennokView pose="wave" size={150} /><IconButton label={t(AR, 'app.hear')} onClick={() => void sayBoth('app.hello')}><Icon name="sound" /></IconButton></div>
        {order.length > 0 && history.length > 0 && <IconButton className="start-back" label={t(AR, 'app.back')} onClick={back}><Icon name="back" /></IconButton>}
      </div>
      <div className="doors">
        <button type="button" className="btn ticket door" onClick={() => go('register', {})}><span className="stub"><Icon name="wagon" size={44} /></span><span><Both k="app.start.play" /></span></button>
        <button type="button" className="btn quiet door" onClick={() => go('child', {})}><Icon name="adult" size={34} /><span><Both k="app.start.parent" /></span></button>
        {order.length === 0 && <Restore who={AR} plain />}
      </div>
    </main>
  );
}
