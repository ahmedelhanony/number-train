/** 22. Tickets from lessons decorate the train or the garden. What is bought stays, and can be put away and back. */
import './extra.css';
import { useState } from 'react';
import type { Routes } from '../../app/routes';
import { buy, flip, isOn, owns, PRICE, type DecorId } from '../../app/decor';
import { goHome, homeRoute } from '../../app/session';
import { sayLine } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { counted } from '../../app/words';
import { decor } from '../../art';
import { t } from '../../i18n';
import { digitsOf, Icon, Pic, PrimCanvas, Screen, toast, useOnOpen, useSize } from '../kit';
import { backdrop } from '../../art';
import { currentStage } from '../../engine';
import type { Prim } from '../../shapes/prims';
import { INK, TINT } from './train-map/draw';
import { isFinished, myTrain } from './train-map/my-train';

/** a piece of track for the train to stand on */
const rail = (w: number): Prim[] => [{ k: 'rect', x: 0, y: 0, w, h: 30, fill: TINT.gravel }, { k: 'path', d: Array.from({ length: Math.ceil(w / 14) }, (_, i) => `M${i * 14 + 5} 3V22`).join(''), stroke: TINT.wood, sw: 6, cap: 'butt' }, { k: 'path', d: `M0 7H${w}M0 18H${w}`, stroke: INK, sw: 3 }];
const SHOP: Record<'train' | 'garden', DecorId[]> = { train: ['flag', 'bell', 'flowers', 'balloons', 'stars', 'lantern', 'paint-red', 'paint-green', 'paint-purple'], garden: ['flowers', 'balloons', 'stars', 'lantern', 'bench', 'fountain', 'bridge'] };
export default function Decor({ params: { childId } }: { params: Routes['decor'] }) {
  const s = useChild(childId), who = tongue(s.profile), { update } = useApp(), garden = homeRoute(s).name === 'garden', shop = garden ? 'garden' : 'train', [box, size] = useSize<HTMLDivElement>(), [last, setLast] = useState<DecorId | null>(null);
  useOnOpen(() => void sayLine(who, `app.decor.${shop}`));
  const touch = (id: DecorId) => {
    if (owns(s, id)) { update(childId, (x) => flip(x, id)); setLast(id); return; }
    if (s.tickets < PRICE[id]) { toast(t(who, 'app.decor.few', { tickets: counted(who, 'ticket', PRICE[id] - s.tickets) }), 'ticket'); void sayLine(who, 'app.decor.few'); return; }
    update(childId, (x) => buy(x, id)); setLast(id); void sayLine(who, 'app.decor.new');
  };
  const train = myTrain(s.decor.filter((d) => !d.endsWith('~')), false, isFinished(s)), here = currentStage(s) ?? 'aswan', wide = Math.min(size.w * 0.8, 340);
  return (
    <Screen name="decor" who={who} title={t(who, 'app.train.decor')} onBack={() => goHome(childId)} end={<span className="purse" role="img" aria-label={counted(who, 'ticket', s.tickets)}><Icon name="ticket" size={32} /><b className="num">{digitsOf(s.tickets, who.digits)}</b></span>}>
      <div className="show" ref={box} aria-hidden="true">
        {size.w > 0 && <PrimCanvas items={backdrop(here, size.w, size.h)} w={size.w} h={size.h} />}
        {!garden && size.w > 0 && <div className="show-rail"><PrimCanvas items={rail(size.w)} w={size.w} h={30} /></div>}
        {!garden && size.w > 0 && <div className="show-train"><Pic items={train.items} box={[-6, -156, train.w + 12, 160]} w={wide} /></div>}
        {garden && SHOP.garden.filter((id) => isOn(s, id)).map((id, i) => <div key={id} className={`show-thing ${id === last ? 'new' : ''}`} style={{ left: `${10 + i * 13.5}%`, bottom: id === 'balloons' || id === 'stars' ? '46%' : '6%' }}><Pic items={decor(id)} box={[-30, -30, 60, 60]} w={64} /></div>)}
      </div>
      <div className="shop">{SHOP[shop].map((id) => {
        const mine = owns(s, id), on = isOn(s, id), can = s.tickets >= PRICE[id], name = t(who, `app.decor.${id}`);
        return <button key={id} type="button" className={`tile ${on ? 'on' : mine ? 'mine' : can ? '' : 'far'}`} aria-pressed={mine ? on : undefined} aria-label={`${name}، ${mine ? t(who, on ? 'app.decor.on' : 'app.decor.off') : counted(who, 'ticket', PRICE[id])}`} onClick={() => touch(id)}>
          <Pic items={decor(id)} box={[-30, -30, 60, 60]} w={56} />{mine ? <span className="price"><Icon name={on ? 'check' : 'shut'} size={22} /></span> : <span className="price"><Icon name="ticket" size={24} /><b className="num">{digitsOf(PRICE[id], who.digits)}</b></span>}</button>;
      })}</div>
    </Screen>
  );
}
