/**
 * 24. Helper videos from YouTube. Nothing is asked from YouTube before a touch, and a child sees only what a parent watched and approved.
 * Nothing may be drawn over the player (YouTube's rules), so the player is boxed in: without "allow-popups" and "allow-top-navigation" its links open nothing.
 */
import './extra.css';
import { useEffect, useRef, useState } from 'react';
import type { Routes } from '../../app/routes';
import { hush } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { parentTongue } from '../../app/words';
import { stageTitle, getStage } from '../../content';
import films from '../../content/youtube.json';
import { t, type Tongue } from '../../i18n';
import { useOnline } from '../../app/phone';
import { stageOf } from '../../types';
import { Ask, Button, Field, Icon, Screen, Txt } from '../kit';

interface Film { id: string; lang: string; stages: string[]; title: string; channel: string; note?: string }
export const FILMS = films as Film[];
/** the 11 letters of a video out of any YouTube link */
export const videoId = (link: string): string | null => link.trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/].*)?$/)?.[1] ?? null;

export default function Watch({ params: { childId, lessonId } }: { params: Routes['watch'] }) {
  const s = useChild(childId), { settings, set, parentOpen, back } = useApp(), online = useOnline(), who = parentOpen ? parentTongue(settings.parentLang) : tongue(s.profile), stage = stageOf(lessonId);
  const [film, setFilm] = useState<Film | null>(null), [ended, setEnded] = useState<'end' | 'broken' | null>(null), [link, setLink] = useState(''), [bad, setBad] = useState(false);
  const own = FILMS.filter((f) => f.lang === s.profile.lang), here = own.filter((f) => f.stages.includes(stage)), list = parentOpen ? [...here, ...own.filter((f) => !here.includes(f))] : here.filter((f) => settings.videos[f.id]?.state === 'ok');
  const plays = film ? (settings.videos[film.id]?.swap ?? film.id) : null, [other, setOther] = useState<string | null>(null), now = other ?? plays;
  const mark = (state: 'ok' | 'hidden') => { if (!film) return; set({ videos: { ...settings.videos, [film.id]: { state, ...(now && now !== film.id ? { swap: now } : {}) } } }); close(); };
  const close = () => { setFilm(null); setEnded(null); setOther(null); setLink(''); setBad(false); };
  const open = (f: Film) => { hush(); setEnded(null); setFilm(f); };
  const leave = () => { if (film) close(); else back(); };

  if (!parentOpen && !s.profile.youtubeEnabled) return <Screen name="watch" who={who} title={t(who, 'app.watch.title')} onBack={back}><Ask pose="think">{t(who, 'app.watch.closed')}</Ask></Screen>;
  if (film && now) return (
    <Screen name="watch" who={who} scroll={parentOpen} title={<Txt>{film.title}</Txt>} className="watching" onBack={leave} foot={parentOpen ? undefined : <Button wide onClick={leave}>{t(who, 'app.done')}<Icon name="check" /></Button>}>
      {!online ? <Ask pose="think">{t(who, 'app.problem.offline')}</Ask> : ended ? <Ask pose={ended === 'end' ? 'happy' : 'think'} size={130}>{t(who, ended === 'end' ? 'app.watch.ended' : 'app.watch.broken')}</Ask> : <Player key={now} id={now} lang={s.profile.lang} title={film.title} onEnd={setEnded} />}
      {parentOpen && <div className="card">
        <p className="hint">{t(who, 'app.watch.check')}</p>
        <Button wide onClick={() => mark('ok')}><Icon name="check" />{t(who, 'app.watch.ok')}</Button><Button wide kind="quiet" onClick={() => mark('hidden')}><Icon name="shut" />{t(who, 'app.watch.hide')}</Button>
        <Field label={t(who, 'app.watch.swap')} hint={bad ? t(who, 'app.watch.swapBad') : undefined}>{(id) => <input id={id} className="input" dir="ltr" inputMode="url" value={link} onChange={(e) => { const v = e.target.value, found = videoId(v); setLink(v); setBad(v !== '' && !found); if (found) { setOther(found); setEnded(null); } }} />}</Field>
      </div>}
    </Screen>
  );
  return (
    <Screen name="watch" who={who} scroll={parentOpen} title={t(who, 'app.watch.title')} onBack={leave}>
      {!online && <p className="notice"><Icon name="net" />{t(who, 'app.problem.offlineWhat')}</p>}
      {list.length ? <><p className="hint">{t(who, 'app.watch.why')}</p><ul className="films">{list.map((f) => <FilmRow key={f.id} f={f} who={who} state={parentOpen ? (settings.videos[f.id]?.state ?? 'new') : null} onOpen={() => open(f)} />)}</ul></> : <Ask pose="point">{t(who, 'app.watch.none')}</Ask>}
    </Screen>
  );
}
function FilmRow({ f, who, state, onOpen }: { f: Film; who: Tongue; state: 'ok' | 'hidden' | 'new' | null; onOpen(): void }) {
  const places = state && f.stages.length ? f.stages.map((x) => stageTitle(getStage(x), who.lang).place).join(who.lang === 'ar' ? '، ' : ', ') : '';
  return (
    <li><button type="button" className="film-row" aria-label={t(who, 'app.watch.play', { title: f.title })} onClick={onOpen}><i><Icon name="play" size={30} /></i><span><b><bdi lang={f.lang}><Txt>{f.title}</Txt></bdi></b><small><bdi>{f.channel}</bdi></small>{places && <small>{places}</small>}{f.note && <small>{t(who, `app.watch.${f.note}`)}</small>}</span></button>
      {state && <span className={`state ${state}`}>{t(who, state === 'ok' ? 'app.watch.isOk' : state === 'hidden' ? 'app.watch.isHidden' : 'app.watch.isNew')}</span>}</li>
  );
}
/** YouTube's own player. It tells its time by messages; a second before the end it is taken away, so no suggestions appear. */
function Player({ id, lang, title, onEnd }: { id: string; lang: string; title: string; onEnd(why: 'end' | 'broken'): void }) {
  const ref = useRef<HTMLIFrameElement>(null), end = useRef(onEnd); end.current = onEnd;
  useEffect(() => {
    const talk = () => ref.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
    const hear = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || typeof e.data !== 'string') return;
      try { const m = JSON.parse(e.data) as { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } | number }; if (m.event === 'onError') return end.current('broken'); const i = m.info; if (i && typeof i === 'object' && (i.playerState === 0 || (i.duration && i.currentTime && i.currentTime > i.duration - 1.1))) end.current('end'); } catch { /* not a message of the player */ }
    };
    addEventListener('message', hear); const again = setInterval(talk, 700); setTimeout(() => clearInterval(again), 9000); return () => { removeEventListener('message', hear); clearInterval(again); };
  }, []);
  const q = new URLSearchParams({ enablejsapi: '1', playsinline: '1', rel: '0', fs: '0', iv_load_policy: '3', hl: lang, origin: location.origin });
  return <iframe ref={ref} className="player" title={title} src={`https://www.youtube-nocookie.com/embed/${id}?${q}`} referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation" allow="encrypted-media; picture-in-picture" data-audit="skip" />;
}
