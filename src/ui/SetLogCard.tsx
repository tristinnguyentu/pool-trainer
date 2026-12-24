import type { ShotDef } from '../engine/types';
import type { SetEntry } from '../practice/log';
import { ballSetup, makeCriteria } from '../practice/setup';
import { BallsMoved } from './BallsMoved';
import type { PracticeLog } from './hooks/usePracticeLog';
import { PracticeNotice } from './PracticeNotice';
import { SetupPicture } from './SetupPicture';

const SET_SIZES = [5, 10, 15, 20];

interface SetLogCardProps {
  shot: ShotDef;
  log: PracticeLog;
  moved: boolean;
  onReset: () => void;
}

/** Set the shot up on a real table, then write down how many went in. */
export function SetLogCard({ shot, log, moved, onReset }: SetLogCardProps) {
  const { made, of, savedUid, undone } = log.draft(shot.id);
  const last = log.entries.filter((e): e is SetEntry => e.kind === 'set' && e.id === shot.id).at(-1);

  return (
    <section className="card practice-card" aria-label="Practice on your table">
      <header className="practice-head">
        <h2>Set up the balls</h2>
        <div className="practice-last">
          <span role="status">{last && `Last: ${last.made} of ${last.of}`}</span>
          {/* after a reload the draft no longer knows what was saved */}
          {last && !savedUid && !undone && log.status !== 'newer' && (
            <button type="button" className="btn" onClick={() => log.undoSet(shot.id, last.uid)}>
              Undo last
            </button>
          )}
        </div>
      </header>
      <SetupPicture balls={shot.balls} />
      <ul className="practice-setup">
        {shot.balls.map((ball) => (
          <li key={ball.id}>
            <strong>{ball.id === 'cue' ? 'Cue ball' : `${ball.id} ball`}:</strong> {ballSetup(ball)}
          </li>
        ))}
      </ul>
      <p>{makeCriteria(shot)}</p>
      <PracticeNotice log={log} />

      {log.status === 'newer' ? null : moved ? (
        <BallsMoved onReset={onReset} />
      ) : (
        <div className="practice-log-row">
          {savedUid ? (
            <>
              <button type="button" className="btn" onClick={() => log.undoSet(shot.id)}>
                Undo
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => log.setDraft(shot.id, { made: 0, savedUid: null })}
              >
                New set
              </button>
            </>
          ) : (
            <div className="practice-count" role="group" aria-label="How many you made">
              <button
                type="button"
                className="stepper-btn"
                aria-label="One fewer"
                aria-disabled={made === 0}
                onClick={() => log.countMade(shot.id, -1)}
              >
                −
              </button>
              <output aria-label="Made">{made}</output>
              <span>of</span>
              <select
                className="speed-select"
                aria-label="Shots in the set"
                value={of}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  log.setDraft(shot.id, { of: next, made: Math.min(made, next) });
                }}
              >
                {SET_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="stepper-btn"
                aria-label="One more"
                aria-disabled={made === of}
                onClick={() => log.countMade(shot.id, 1)}
              >
                +
              </button>
            </div>
          )}
          <button
            type="button"
            className="btn btn-primary practice-save"
            aria-disabled={savedUid !== null}
            onClick={() => log.saveSet(shot.id)}
          >
            {savedUid ? 'Logged' : 'Save'}
          </button>
        </div>
      )}

      <p className="practice-help">
        The numbers count diamonds, the marks along the rails of any 7, 8 or 9 ft table. Stand at a long side: that is the
        bottom rail. Count across from the left corner, with the side pocket as 4, then count up from the bottom rail. The
        center of the ball goes where its two lines meet.
      </p>
      <p className="practice-help">
        Tap + each time you make it. Scratching means the cue ball goes in a pocket.
      </p>
    </section>
  );
}
