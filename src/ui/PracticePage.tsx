import { useMemo, type ReactNode } from 'react';
import { SHOTS } from '../engine/shots';
import { LADDERS } from '../practice/ladders';
import type { Entry } from '../practice/log';
import { todaysPlan } from '../practice/plan';
import { inDiamonds } from '../practice/setup';
import type { ScreenOn } from './hooks/useKeepScreenOn';
import type { PracticeLog } from './hooks/usePracticeLog';
import { InstallCard } from './InstallCard';
import { PracticeNotice } from './PracticeNotice';

const RECENT = 8;

interface PracticePageProps {
  log: PracticeLog;
  onOpen: (id: string) => void;
  screen: ScreenOn;
  /** Phone layout has no side panel, so the backup card sits at the end. */
  footer?: ReactNode;
}

function resultText(e: Entry): string {
  return e.kind === 'set' ? `${e.made} of ${e.of}` : inDiamonds(e.score);
}

export function PracticePage({ log, onOpen, screen, footer }: PracticePageProps) {
  const { entries } = log;
  const plan = useMemo(() => todaysPlan(entries, SHOTS, LADDERS), [entries]);

  const history = useMemo(() => {
    const known = [...LADDERS, ...SHOTS].map(({ id, name }) => ({ id, name, known: true }));
    const other = [...new Set(entries.map((e) => e.id))]
      .filter((id) => !known.some((k) => k.id === id))
      .map((id) => ({ id, name: id, known: false }));
    return [...known, ...other]
      .map((item) => ({ ...item, results: entries.filter((e) => e.id === item.id) }))
      .filter((item) => item.results.length > 0);
  }, [entries]);

  return (
    <div className="basics-article-wrap">
      <article className="basics-article practice-page" aria-label="Practice plan">
        <header className="basics-header">
          <span className="basics-eyebrow">Practice</span>
          <h2 className="basics-title">Practice plan</h2>
          <p className="basics-lede">
            Set a shot up on your table, shoot it, and log how it went. Your results decide what comes up here.
          </p>
        </header>
        <PracticeNotice log={log} />
        <InstallCard />
        {screen.supported && (
          <label className="screen-on">
            <input type="checkbox" role="switch" checked={screen.on} onChange={(e) => screen.setOn(e.target.checked)} />
            <span>
              Keep screen on
              <small>While a lesson or ladder is open, until 10 minutes after your last touch.</small>
            </span>
          </label>
        )}

        <h3 className="basics-h">Today</h3>
        <ol className="practice-plan">
          {plan.map((item) => (
            <li key={item.id}>
              <button type="button" className="practice-plan-btn" onClick={() => onOpen(item.id)}>
                <strong>{item.name}</strong>
                <span>{item.reason}</span>
              </button>
            </li>
          ))}
        </ol>

        <h3 className="basics-h">Your results</h3>
        {history.length === 0 ? (
          <p className="basics-p">Nothing logged yet. Open one of the three above and save your first set.</p>
        ) : (
          <>
            <p className="practice-dim">Oldest on the left, newest on the right. A ladder’s score is how many diamonds from the end you finished.</p>
            <ul className="practice-history">
              {history.map((item) => (
                <li key={item.id}>
                  {item.known ? (
                    <button type="button" className="practice-link" onClick={() => onOpen(item.id)}>
                      {item.name}
                    </button>
                  ) : (
                    <span>{item.name}</span>
                  )}
                  <ol aria-label={`${item.name} results, oldest first`}>
                    {item.results.slice(-RECENT).map((e) => (
                      <li key={e.uid} title={new Date(e.at).toLocaleDateString()}>
                        {resultText(e)}
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          </>
        )}
        {footer && <div className="basics-footer">{footer}</div>}
      </article>
    </div>
  );
}
