/** One child's page, in the order of 11-parent.md. */
import { useEffect, useMemo, useState } from 'react';
import { clock } from '../app/clock';
import { give } from '../app/give';
import { useApp } from '../app/store';
import { nameOf, placeOf, titled } from '../app/words';
import { lesson, loadLesson } from '../content';
import type { MetricKey } from '../engine';
import { t, type Tongue } from '../i18n';
import { speedGroup } from '../placement';
import { dateText } from '../ui/screens/certificate-draw';
import type { ChildState, Lesson } from '../types';
import { Button, digitsOf, Icon, toast, Txt } from '../ui/kit';
import { Answers } from './Answers';
import { Controls } from './Controls';
import { mistake } from './errors';
import { Facts } from './Facts';
import { Line } from './Line';
import { behind, METRICS, report, type Report } from './model';
import { drawWeek } from './picture';
import { factTokens, flat, headline, homeworkName, lessonName, num, Parts, percent, secs, weekLines } from './words';

type Key = Parameters<typeof behind>[1];
type Open = (key: Key, title: string) => void;
const value = (who: Tongue, key: MetricKey, x: number): string => (key === 'thinkingMs' ? secs(who, x) : key === 'perMinute' ? num(who, x) : percent(who, x));

function Tile({ id, label, what, text, onOpen }: { id: string; label: string; what: string; text: string | null; onOpen(): void }) {
  return <button type="button" className="pa-tile" data-metric={id} disabled={text === null} onClick={onOpen}><span>{label}</span><b className="num">{text ?? '—'}</b><small><Txt>{what}</Txt></small></button>;
}

export function Page({ who, child: s }: { who: Tongue; child: ChildState }) {
  const now = useMemo(() => clock.now(), [s]), r = useMemo(() => report(s, now), [s, now]), { go } = useApp(), id = s.profile.id;
  const [open, setOpen] = useState<{ key: Key; title: string } | null>(null), show: Open = (key, title) => setOpen({ key, title });
  const [next, setNext] = useState<Lesson | null>(null);
  useEffect(() => { let live = true; setNext(null); if (r.next) void loadLesson(r.next).then(() => { if (live) setNext(lesson(r.next!)); }).catch(() => undefined); return () => { live = false; }; }, [r.next]);
  const words = (x: string) => digitsOf(x, who.digits), place = (x: string) => placeOf(who, x);
  const speeds = (Object.keys(s.placement?.speed ?? {}) as (keyof NonNullable<ChildState['placement']>['speed'])[]).flatMap((g) => { const ms = r.month.find((m) => m.group === g)?.nowMs ?? s.placement!.speed[g]; return ms === null ? [] : [{ g, v: speedGroup(ms)! }]; });
  const lines = weekLines(who, r.week), longest = Math.max(1, ...r.month.flatMap((m) => [m.startMs, m.nowMs])), steps = Object.entries(r.written.steps), most = Math.max(1, ...steps.map(([, n]) => n));
  const share = async () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    await document.fonts?.ready;
    drawWeek(c.getContext('2d')!, { lang: who.lang, title: t(who, 'parent.week'), name: nameOf(s.profile), date: dateText(now, who), lines: lines.map((l) => flat(l, who)) });
    const blob = await new Promise<Blob | null>((done) => c.toBlob(done, 'image/png'));
    if (blob && (await give(new File([blob], 'number-train-week.png', { type: 'image/png' }), 'share')) === 'saved') toast(t(who, 'app.saved'));
  };
  const homework = s.homework?.pinnedUntil && s.homework.pinnedUntil > now ? s.homework : null;
  return (
    <>
      <p className="pa-say" data-say={r.say.kind}><Parts parts={headline(who, r.say)} who={who} /></p>

      <section className="card" data-part="line"><h2>{t(who, 'parent.line')}</h2>
        <Line who={who} stations={r.stations} />
        {s.placement ? <><p><b><Txt>{t(who, 'parent.startedAt', { place: place(s.placement.startStage).place })}</Txt></b></p>
          <p><Txt>{s.placement.reason === 'slow' ? t(who, 'placement.why.slow', { group: t(who, `parent.group.${s.placement.slowGroup}`) }) : t(who, s.placement.reason === 'parent-choice' ? 'placement.why.choice' : 'placement.why.frontier')}</Txt></p></> : <p>{t(who, 'parent.notPlaced')}</p>}
        {s.returnStages.length > 0 && <p className="notice"><Icon name="redo" /><span><Txt>{`${t(who, 'parent.returnWhy')} ${s.returnStages.map((x) => place(x).place).join(t(who, 'parent.and'))}.`}</Txt></span></p>}
      </section>

      {r.stage && <section className="card" data-part="stage"><h2>{t(who, 'parent.stage')}</h2>
        <p><b><Txt>{words(place(r.stage.id).place)}</Txt></b>{place(r.stage.id).topic && <><br /><Txt>{words(place(r.stage.id).topic)}</Txt></>}</p>
        <p><Txt>{t(who, 'parent.lessonsDone', { n: r.stage.done, total: r.stage.total })}</Txt></p>
        <p><Txt>{r.stage.test ? t(who, 'parent.lastTest', { n: r.stage.test.right, total: r.stage.test.total }) : t(who, 'parent.lastTestNone')}</Txt></p>
        {s.passedStages.length > 0 && <><h3>{t(who, 'placement.knows')}</h3><ul className="pa-list">{s.passedStages.slice(-3).map((x) => <li key={x}><Txt>{words(place(x).topic || place(x).place)}</Txt></li>)}</ul></>}
        {r.say.kind !== 'early' && r.say.hard.length > 0 && <><h3>{t(who, 'placement.missing')}</h3><p className="pa-sums"><Parts who={who} parts={r.say.hard.flatMap((c) => { const sum = factTokens(c); return sum ? [{ sum }] : []; })} /></p></>}
        {speeds.length > 0 && <><h3>{t(who, 'placement.speed')}</h3><ul className="pa-rows">{speeds.map(({ g, v }) => <li key={g}><span><Txt>{t(who, `parent.group.${g}`)}</Txt></span><span className="pl-tag" data-speed={v}>{t(who, `placement.${v}`)}</span></li>)}</ul></>}
      </section>}

      <section className="card" data-part="next"><h2>{t(who, 'parent.next')}</h2>
        {r.next ? <><p className="pa-title"><Txt>{lessonName(who, r.next)}</Txt></p>
          {next && (['goal', 'idea', 'offline'] as const).map((k) => <div key={k}><h3>{t(who, `parent.${k}`)}</h3><p><Txt>{titled(who, next.parentCard[k])}</Txt></p></div>)}
          <Button wide data-film="" onClick={() => go('film', { childId: id, lessonId: r.next!, review: true })}><Icon name="film" />{t(who, 'parent.film')}</Button></>
          : <p>{t(who, 'parent.noNext')}</p>}
      </section>

      {homework && <section className="card" data-part="homework"><h2>{t(who, 'parent.homework')}</h2><p><Txt>{homeworkName(who, homework)}</Txt></p></section>}

      {r.showTrains && <section className="card" data-part="train"><h2>{t(who, 'parent.train')}</h2>
        {r.left > 0 ? <p className="notice" data-early=""><Icon name="help" /><span><Txt>{t(who, 'parent.early', { n: r.left })}</Txt></span></p> : <><p className="hint">{t(who, 'parent.tapNumber')}</p>
          <div className="pa-tiles">{METRICS.map((k) => <Tile key={k} id={k} label={t(who, `parent.m.${k}`)} what={t(who, `parent.m.${k}.what`)} text={r.metrics[k] === null ? null : value(who, k, r.metrics[k]!)} onOpen={() => show(k, t(who, `parent.m.${k}`))} />)}</div></>}
      </section>}

      {r.showGarden && <Garden who={who} r={r} show={show} />}

      {r.showTrains && <section className="card" data-part="month"><h2>{t(who, 'parent.month')}</h2>
        {r.month.length === 0 || r.left > 0 ? <p>{t(who, 'parent.monthNone')}</p> : r.month.map((m) => (
          <button key={m.group} type="button" className="pa-group" data-group={m.group} onClick={() => show(`group:${m.group}`, t(who, `parent.group.${m.group}`))}>
            <span><Txt>{t(who, `parent.group.${m.group}`)}</Txt></span>
            {(['start', 'now'] as const).map((k) => { const ms = k === 'start' ? m.startMs : m.nowMs; return <span key={k} className="pa-bar" data-k={k}><small>{t(who, `parent.month.${k}`)}</small><i><u style={{ width: `${(ms / longest) * 100}%` }} /></i><b><Txt>{t(who, 'parent.seconds', { n: secs(who, ms) })}</Txt></b></span>; })}
          </button>
        ))}
      </section>}

      {r.showTrains && <section className="card" data-part="facts"><h2>{t(who, 'parent.facts')}</h2><Facts who={who} child={s} onCell={(card) => show(`card:${card}`, t(who, 'parent.answers'))} /></section>}

      {r.showTrains && <section className="card" data-part="written"><h2>{t(who, 'parent.written')}</h2>
        {r.written.right === null || r.left > 0 ? <p>{r.written.right === null ? t(who, 'parent.written.none') : t(who, 'parent.early', { n: r.left })}</p> : <>
          <button type="button" className="pa-link" data-metric="written" onClick={() => show('written', t(who, 'parent.written'))}><Txt>{t(who, 'parent.written.right', { p: percent(who, r.written.right) })}</Txt></button>
          <h3>{t(who, 'parent.written.steps')}</h3>
          <ul className="pa-steps">{steps.map(([k, n]) => <li key={k} data-step={k}><span>{t(who, `parent.step.${k}`)}</span><i><u style={{ width: `${(n / most) * 100}%` }} /></i><b className="num">{num(who, n)}</b></li>)}</ul></>}
      </section>}

      <section className="card" data-part="errors"><h2>{t(who, 'parent.errors')}</h2>
        {r.errors.length === 0 ? <p>{t(who, 'parent.errorsNone')}</p> : r.errors.map((e) => { const m = mistake(e.errorType); return (
          <article key={e.errorType} className="pa-error" data-error={e.errorType}>
            <h3><Txt>{titled(who, m.name)}</Txt></h3>
            <button type="button" className="pa-link" onClick={() => show(`error:${e.errorType}`, titled(who, m.name))}><Txt>{t(who, 'parent.times', { n: e.count })}</Txt></button>
            <p><b>{t(who, 'parent.cure')}: </b><Txt>{titled(who, m.cure)}</Txt></p><p><b>{t(who, 'parent.activity')}: </b><Txt>{titled(who, m.activity)}</Txt></p>
          </article>
        ); })}
      </section>

      <section className="card" data-part="stops"><h2>{t(who, 'parent.stops')}</h2>
        {r.stops.total === 0 ? <p>{t(who, 'parent.stopsNone')}</p> : <button type="button" className="pa-link" data-metric="stops" onClick={() => show('stops', t(who, 'parent.stops'))}><Txt>{t(who, 'parent.stopsOf', { n: r.stops.firstTry, total: r.stops.total })}</Txt></button>}
        {r.again.length > 0 && <><h3>{t(who, 'parent.stopsAgain')}</h3>{r.again.map((l) => <Button key={l} kind="quiet" wide onClick={() => go('film', { childId: id, lessonId: l, review: true })}><Icon name="film" /><Txt>{lessonName(who, l)}</Txt></Button>)}</>}
      </section>

      <section className="card" data-part="play"><h2>{t(who, 'parent.play')}</h2>
        <div className="pa-tiles"><div className="pa-tile" data-metric="minutes"><b className="num">{num(who, r.minutes)}</b><small>{t(who, 'parent.minutes')}</small></div><div className="pa-tile" data-metric="days"><b className="num">{num(who, r.days)}</b><small>{t(who, 'parent.days')}</small></div></div>
      </section>

      <section className="card pa-week" data-part="week"><h2>{t(who, 'parent.week')}</h2>
        <ol>{lines.map((l, i) => <li key={i}><Parts parts={l} who={who} /></li>)}</ol>
        <Button kind="primary" wide data-share="" onClick={() => void share()}><Icon name="share" />{t(who, 'parent.week.share')}</Button>
      </section>

      <section className="card" data-part="controls"><h2>{t(who, 'parent.controls')}</h2><Controls who={who} child={s} /></section>

      {open && <Answers who={who} title={open.title} list={behind(s, open.key)} reactionMs={s.reactionMs} onClose={() => setOpen(null)} />}
    </>
  );
}

function Garden({ who, r, show }: { who: Tongue; r: Report; show: Open }) {
  const g = r.garden, list = g.confused.map((n) => num(who, n)).join(who.lang === 'ar' ? '، ' : ', ');
  const text: [keyof Report['garden'], string | null][] = [['countsTo', g.countsTo === null ? null : num(who, g.countsTo)], ['biggestQuantity', g.biggestQuantity === null ? null : num(who, g.biggestQuantity)], ['confused', list || t(who, 'parent.none')], ['pictureSums', g.pictureSums === null ? null : percent(who, g.pictureSums)]];
  return (
    <section className="card" data-part="garden"><h2>{t(who, 'parent.garden')}</h2>
      {r.gardenLeft > 0 ? <p className="notice" data-early=""><Icon name="help" /><span><Txt>{t(who, 'parent.early', { n: r.gardenLeft })}</Txt></span></p> : <>
        <p className="hint">{t(who, 'parent.tapNumber')}</p>
        <div className="pa-tiles">{text.map(([k, v]) => <Tile key={k} id={k} label={t(who, `parent.g.${k}`)} what={t(who, `parent.g.${k}.what`)} text={v} onOpen={() => show(k, t(who, `parent.g.${k}`))} />)}</div></>}
    </section>
  );
}
