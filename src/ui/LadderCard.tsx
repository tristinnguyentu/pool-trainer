import { useRef } from 'react';
import { LADDER_SHOTS, ladderState, type Ladder } from '../practice/ladders';
import type { LadderEntry } from '../practice/log';
import { BallsMoved } from './BallsMoved';
import type { PracticeLog } from './hooks/usePracticeLog';
import { PracticeNotice } from './PracticeNotice';

interface LadderCardProps {
  ladder: Ladder;
  log: PracticeLog;
  moved: boolean;
  onShot: (made: boolean) => void;
  onUndo: () => void;
  onStartAgain: () => void;
  onReset: () => void;
}

/** Shoot, say whether it went in, and put the cue ball where this says next. */
export function LadderCard({ ladder, log, moved, onShot, onUndo, onStartAgain, onReset }: LadderCardProps) {
  const statusRef = useRef<HTMLDivElement | null>(null);
  const results = log.ladderResults(ladder.id);
  const { position, shots, done } = ladderState(ladder, results);
  const last = log.entries.filter((e): e is LadderEntry => e.kind === 'ladder' && e.id === ladder.id).at(-1);
  const locked = log.status === 'newer';

  const record = (made: boolean) => {
    onShot(made);
    // The last shot disables these buttons, so focus moves to the score.
    if (shots === LADDER_SHOTS - 1) statusRef.current?.focus();
  };

  return (
    <section className="card practice-card" aria-label={ladder.name}>
      <div className="ladder-top">
        <div className="ladder-status" aria-live="polite" tabIndex={-1} ref={statusRef}>
          <p>{done ? 'Set finished' : `Shot ${shots + 1} of ${LADDER_SHOTS}`}</p>
          <p className="ladder-position">{done ? `Your score: ${position}` : `Cue ball at diamond ${position}`}</p>
        </div>
        <button
          type="button"
          className="btn"
          aria-disabled={shots === 0 || locked}
          onClick={() => shots > 0 && !locked && onUndo()}
        >
          Undo
        </button>
      </div>
      <p>
        1 ball at diamond {ladder.objectAt}, on the line from the bottom-right pocket to the middle left diamond.
      </p>
      <p>{ladder.make}</p>
      <PracticeNotice log={log} />

      {moved && !locked && !done ? (
        <BallsMoved onReset={onReset} />
      ) : (
        <div className="ladder-buttons">
          <button type="button" className="btn btn-primary" disabled={done || locked} onClick={() => record(true)}>
            Made it
          </button>
          <button type="button" className="btn" disabled={done || locked} onClick={() => record(false)}>
            Missed
          </button>
        </div>
      )}
      <div className="practice-actions">
        {done && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              onStartAgain();
              statusRef.current?.focus();
            }}
          >
            Start again
          </button>
        )}
        {last && !done && <span>Last score: {last.score}</span>}
      </div>
      <p className="practice-help">
        Diamonds are the marks along the rails, on a 7, 8 or 9 ft table. Count them from the right end, with the side
        pocket as 4. Put both balls on the line, each straight across from its mark on the bottom rail. Scratching means the cue ball goes in a pocket.
      </p>
    </section>
  );
}
