/** 10. The line on the map of Egypt, from Alexandria to Aswan. Only the pieces on screen are drawn. */
import './train.css';
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Routes } from '../../app/routes';
import { currentStep, goHome, sessionToday, startSession } from '../../app/session';
import { hush, sayLine, speak } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { counted } from '../../app/words';
import { getStage, lessonInfo, lessonsOf, stageTitle } from '../../content';
import { say } from '../../content/voice';
import { lessonStatus, nextUp, stageIsOpen, stagesOfWorld } from '../../engine';
import { t, type Tongue } from '../../i18n';
import type { Prim } from '../../shapes/prims';
import { worldOf, type ChildState, type LessonId, type StageId } from '../../types';
import { Button, Face, Fit, Icon, Pic, PrimCanvas, toast, Txt, useSize } from '../kit';
import { SessionEnd } from './session-end';
import { drawPiece, piece, ROW, STATIONS, WIDE, type Piece as Place } from './train-map/land';
import { isFinished, myTrain, paintOf } from './train-map/my-train';
import { Wagon } from './train-map/Wagon';

const IN_ROW = 4;
/** the station where the child's train stands */
function standsAt(s: ChildState): StageId {
  const n = nextUp(s);
  if (n.kind === 'lesson' || n.kind === 'stage-test') return n.stage.startsWith('g-') ? 'a-1' : n.stage;
  return n.kind === 'world-test' ? (n.world === 'garden' ? 'a-1' : stagesOfWorld(n.world).at(-1)!) : 'aswan';
}
const placeName = (id: StageId, who: Tongue): { place: string; topic: string } => (id === 'aswan' ? { place: who.lang === 'ar' ? 'أسوان' : 'Aswan', topic: t(who, 'app.train.aswan') } : stageTitle(getStage(id), who.lang));
interface Foot { label: string; icon: 'check' | 'flower' | 'medal' | 'star'; go(): void }

/** the wagons of a closed station as small as toys on its platform */
function toys(p: Place, s: ChildState, room: number, paint: string, rtl: boolean): Prim[] {
  const list = lessonsOf(p.id), w = Math.min(24, (room - 6) / list.length - 2.5), from = (p.platform[0] + p.platform[1]) / 2 - (list.length * (w + 2.5)) / 2;
  return list.map((l, i): Prim => {
    const st = lessonStatus(s, l.id), fill = { done: paint, tested: '#FFFFFF', open: '#F2703D', locked: '#DCE7EB' }[st];
    return { k: 'g', x: from + (rtl ? list.length - 1 - i : i) * (w + 2.5), y: p.rail, items: [{ k: 'rect', x: 0, y: -21, w, h: 15, rx: 3, fill, stroke: '#12304A', sw: 1.8 }, { k: 'circle', cx: w * 0.27, cy: -4.5, r: 3.2, fill: '#7C95A3', stroke: '#12304A', sw: 1.5 }, { k: 'circle', cx: w * 0.73, cy: -4.5, r: 3.2, fill: '#7C95A3', stroke: '#12304A', sw: 1.5 }] };
  });
}

interface PieceProps { p: Place; top: number; k: number; side: number; width: number; s: ChildState; here: boolean; who: Tongue; foot: Foot | null; onStation(id: StageId): void; onLesson(id: LessonId): void }
const Piece = memo(function Piece({ p, top, k, side, width, s, here, who, foot, onStation, onLesson }: PieceProps) {
  const finished = isFinished(s), paint = paintOf(s.decor, finished), open = p.yard !== null, back = s.returnStages.includes(p.id), passed = p.id === 'aswan' ? finished : s.passedStages.includes(p.id), reached = here || back || passed || (p.id !== 'aswan' && stageIsOpen(s, p.id));
  const { place, topic } = placeName(p.id, who), px = (x: number) => (x + side) * k, rtl = who.digits === 'arab';
  const train = useMemo(() => (here ? myTrain(s.decor.filter((d) => !d.endsWith('~')), p.right, finished) : null), [here, s.decor, p.right, finished]);
  const items = useMemo((): Prim[] => [{ k: 'g', x: side * k, s: k, items: [...drawPiece(p, side), ...(open || here || p.id === 'aswan' ? [] : toys(p, s, p.platform[1] - p.platform[0] - 30, paint, rtl))] }], [p, side, k, s.doneLessons, s.passedStages, s.openStages, s.returnStages, paint, here, open, rtl]);
  const lessons = open ? lessonsOf(p.id) : [], ys = p.yard, gap = ys ? (ys.x1 - ys.x0 - 14) / IN_ROW : 0;
  const state = passed ? 'tested' : reached ? 'open' : 'locked';
  return (
    <section className="piece" style={{ top, height: p.h * k, width }}>
      <PrimCanvas items={items} w={width} h={Math.ceil(p.h * k)} />
      <button type="button" className={`station ${state} ${here ? 'here' : ''}`} style={{ left: px(p.middle), top: (p.sign - 88) * k, height: (p.rail - p.sign + 96) * k, width: (p.i ? 210 : 170) * k }} aria-expanded={open} aria-label={`${place}، ${topic}، ${t(who, `app.state.${state}`)}${here ? `، ${t(who, 'app.train.here')}` : ''}`} onClick={() => onStation(p.id)}>
        <span className="plate-sign" style={{ top: 88 * k }}><b>{place}</b>{passed && <i><Icon name="check" size={18} /></i>}{open && topic && <small><Txt>{topic}</Txt></small>}</span>
        {back && <span className="return-tag" style={{ top: 88 * k - 34 }}><Icon name="redo" size={20} />{t(who, 'app.train.return')}</span>}
      </button>
      {train && <div className="my-train" style={{ left: px((p.platform[0] + p.platform[1]) / 2) - (train.w + 12) * 0.31 * k, top: (p.rail + 2 - 154 * 0.62) * k }}><Pic items={train.items} box={[-6, -150, train.w + 12, 154]} w={(train.w + 12) * 0.62 * k} /></div>}
      {ys && lessons.map((l, i) => {
        const row = Math.floor(i / IN_ROW), col = i % IN_ROW, at = rtl ? IN_ROW - 1 - col : col, status = lessonStatus(s, l.id), stars = s.stars[l.id] ?? 0, first = ys.x0 < 20 ? ys.x0 + 6 : ys.x0 + 12;
        return <div key={l.id} className="slot-w" style={{ left: px(first + at * gap), top: (ys.top + row * ROW) * k, width: (gap - 12 / k) * k, height: 88 * k }}><Wagon n={i + 1} status={status} stars={stars} digits={who.digits} paint={paint} label={`${l.title[who.lang]}، ${t(who, `app.state.${status}`, status === 'done' ? { stars: counted(who, 'star', stars) } : {})}`} onClick={() => onLesson(l.id)} /></div>;
      })}
      {ys && foot && <div className="yard-foot" style={{ top: (ys.top + ys.rows * ROW + 14) * k, left: px(ys.x0), width: (ys.x1 - ys.x0) * k }}><Button kind="quiet" onClick={foot.go}><Icon name={foot.icon} />{foot.label}</Button></div>}
    </section>
  );
});

export default function Train({ params: { childId } }: { params: Routes['train'] }) {
  const s = useChild(childId), who = tongue(s.profile), { go } = useApp(), day = sessionToday(useApp((x) => x.sessions[childId])), next = nextUp(s), here = standsAt(s);
  const [open, setOpen] = useState<StageId | null>(here), [box, size] = useSize<HTMLDivElement>(), [range, setRange] = useState<[number, number]>([0, 0]), hold = useRef<{ id: StageId; y: number } | null>(null);
  const k = Math.min(1.5, size.w / WIDE) || 1, side = size.w ? (size.w / k - WIDE) / 2 : 0;

  const footOf = (id: StageId): Foot | null => {
    const label = (key: string) => t(who, `app.train.${key}`), cert = s.certificates.some((c) => c.stage === id);
    if (id === 'aswan') return cert ? { label: label('cert'), icon: 'medal', go: () => go('certificate', { childId, stage: id }) } : next.kind === 'aswan' ? { label: label('aswan'), icon: 'star', go: () => go('test', { childId, kind: 'aswan', ref: 'aswan' }) } : null;
    if (next.kind === 'stage-test' && next.stage === id) return { label: label('round'), icon: 'star', go: () => go('test', { childId, kind: 'stage', ref: id }) };
    if (next.kind === 'world-test' && here === id) return { label: label('world'), icon: 'star', go: () => go('test', { childId, kind: 'world', ref: next.world }) };
    if (cert) return { label: label('cert'), icon: 'medal', go: () => go('certificate', { childId, stage: id }) };
    return !s.passedStages.includes(id) && stageIsOpen(s, id) ? { label: label('skip'), icon: 'check', go: () => go('test', { childId, kind: 'skip', ref: id }) } : null;
  };
  const { places, tops, total } = useMemo(() => {
    const places = STATIONS.map((id, i) => piece(i, id === here, open === id && id !== 'aswan' ? Math.ceil(lessonsOf(id).length / IN_ROW) : 0, open === id && footOf(id) !== null)), tops: number[] = []; let y = 0;
    for (const p of places) { tops.push(y); y += p.h * k; }
    return { places, tops, total: y };
  }, [here, open, k, s, who.lang]);

  const see = () => {
    const e = box.current; if (!e) return; const a = e.scrollTop - 200, b = e.scrollTop + e.clientHeight + 200;
    const from = Math.max(0, tops.findIndex((y, i) => y + places[i]!.h * k > a)), last = tops.findLastIndex((y) => y < b); setRange((r) => (r[0] === from && r[1] === last ? r : [from, last]));
  };
  // first look: the child's own station near the top; later: the touched station stays under the finger
  useLayoutEffect(() => {
    const e = box.current; if (!e || !size.w) return; const h = hold.current, i = STATIONS.indexOf(h?.id ?? here);
    e.scrollTop = h ? tops[i]! - h.y : i === 0 ? 0 : tops[i]! - 34; hold.current = null; see();
  }, [open, size.w, size.h]);

  const onStation = useMemo(() => (id: StageId) => {
    const e = box.current; if (!e) return; void sayLine(who, `app.station.${id}`);
    setOpen((now) => { hold.current = { id, y: tops[STATIONS.indexOf(id)]! - e.scrollTop }; return now === id && id !== here ? null : id; });
  }, [tops, here, who.lang]);
  const onLesson = useMemo(() => (id: LessonId) => {
    if (lessonStatus(useApp.getState().children[childId]!, id) === 'locked') { toast(t(who, 'app.train.locked'), 'lock'); void sayLine(who, 'app.train.locked'); return; }
    hush(); go('lesson', { childId, lessonId: id });
  }, [childId, who.lang]);

  const goes = day && day.at > 0 && day.at < day.steps.length, over = day && day.at >= day.steps.length, title = next.kind === 'lesson' ? lessonInfo(next.lessonId).title[who.lang] : '', soon = title && title.length <= 22 ? title : placeName(here, who).place;
  const step = currentStep(childId);
  return (
    <main className="screen train" data-screen="train">
      <header className="train-top">
        <button type="button" className="face-btn" aria-label={t(who, 'app.who.change')} onClick={() => go('who', {}, { replace: true })}><Face kind={s.profile.avatar} size={56} /></button>
        <Button ticket className="today" onClick={() => { void speak(who, say('app.train.hi', who.gender)); startSession(childId); }}><span className="stub"><Icon name="wagon" size={36} /></span><span className="today-in"><b>{t(who, goes ? 'app.train.goOn' : over ? 'app.train.again' : 'app.train.today')}</b><Fit max={20}><Txt>{soon}</Txt></Fit></span></Button>
      </header>
      <div className="map" ref={box} onScroll={see} tabIndex={-1} aria-label={t(who, 'app.train.map')}>
        <div className="map-in" style={{ height: total }}>
          {size.w > 0 && places.slice(range[0], range[1] + 1).map((p, j) => { const i = range[0] + j; return <Piece key={p.id} p={p} top={tops[i]!} k={k} side={side} width={size.w} s={s} here={p.id === here} who={who} foot={open === p.id ? footOf(p.id) : null} onStation={onStation} onLesson={onLesson} />; })}
          {size.w > 0 && range[0] === 0 && [...s.passedStages, ...s.doneLessons, s.profile.startStage].some((x) => worldOf(x) === 'garden') && <button type="button" className="to-garden" onClick={() => go('garden', { childId })}><Icon name="flower" />{t(who, 'app.train.garden')}</button>}
        </div>
      </div>
      <nav className="train-foot">
        <button type="button" onClick={() => go('free', { childId })}><Icon name="redo" /><span>{t(who, 'app.train.free')}</span></button>
        <button type="button" onClick={() => go('secrets', { childId })}><Icon name="key" /><span>{t(who, 'app.train.secrets')}</span></button>
        <button type="button" onClick={() => go('decor', { childId })}><Icon name="brush" /><span>{t(who, 'app.train.decor')}</span></button>
      </nav>
      {step?.kind === 'reward' && <SessionEnd s={s} garden={false} />}
      {step?.kind === 'count-warmup' && <GoHomeOnce id={childId} />}
    </main>
  );
}
/** a garden step while the child is already on the train: nothing to count here */
function GoHomeOnce({ id }: { id: string }) { useLayoutEffect(() => { goHome(id); }, []); return null; }
