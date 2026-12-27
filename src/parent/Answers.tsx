/** The answers a number was counted from. */
import { clock } from '../app/clock';
import { placeOf } from '../app/words';
import { t, type Tongue } from '../i18n';
import { stageOf, type Attempt } from '../types';
import { Dialog, digitsOf, Equation, Icon, Txt } from '../ui/kit';
import { factTokens, lessonName, secs } from './words';
import { dateText } from '../ui/screens/certificate-draw';

const SHOWN = 30;
export function Answers({ who, title, list, reactionMs, onClose }: { who: Tongue; title: string; list: Attempt[]; reactionMs: number; onClose(): void }) {
  return (
    <Dialog who={who} title={<Txt>{title}</Txt>} onClose={onClose} className="pa-answers">
      {list.length > SHOWN && <p className="hint"><Txt>{t(who, 'parent.answersMore', { n: SHOWN, total: list.length })}</Txt></p>}
      {list.length === 0 && <p>{t(who, 'parent.answersNone')}</p>}
      <ul data-count={list.length}>{list.slice(0, SHOWN).map((a) => {
        const sum = factTokens(a.cardId), given = /^\d+(r\d+)?$/.test(a.answer) ? digitsOf(a.answer.replace('r', ' r '), who.digits) : null;
        return (
          <li key={a.id} data-right={a.correct}>
            <span className="pa-mark" role="img" aria-label={t(who, a.correct ? 'parent.right' : 'parent.wrong')}><Icon name={a.correct ? 'check' : 'redo'} size={22} /></span>
            <span>
              <b>{sum ? <Equation tokens={sum} digits={who.digits} /> : <Txt>{a.lessonId.split('-').length > 2 ? lessonName(who, a.lessonId) : placeOf(who, stageOf(a.lessonId)).place}</Txt>}</b>
              <small><Txt>{a.answer === '?' ? t(who, 'parent.unknown') : given ? t(who, 'parent.answered', { a: given }) : ''}</Txt></small>
              <small><Txt>{dateText(a.at > clock.now() ? clock.now() : a.at, who)}</Txt>{a.timeValid && <Txt>{` — ${t(who, 'parent.seconds', { n: secs(who, Math.max(0, a.firstTapMs - reactionMs)) })}`}</Txt>}</small>
            </span>
          </li>
        );
      })}</ul>
    </Dialog>
  );
}
