import { useRef } from 'react';
import { LADDER_SHOTS, ladderShot, ladderState, type Ladder } from '../practice/ladders';
import type { LadderEntry } from '../practice/log';
import { inDiamonds } from '../practice/setup';
import { BallsMoved } from './BallsMoved';
import type { PracticeLog } from './hooks/usePracticeLog';
import { PracticeNotice } from './PracticeNotice';
import { SetupPicture } from './SetupPicture';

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
          <p className="ladder-position">{done ? `Your score: ${inDiamonds(position)}` : `Cue ball at diamond ${inDiamonds(position)}`}</p>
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
      <SetupPicture balls={ladderShot(ladder, position).balls} ladder />
      <p>
        1 ball at diamond {inDiamonds(ladder.objectAt)}. Both balls sit on the dotted line, which runs from the
        bottom-right pocket to the middle diamond at the left end.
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
        {last && !done && <span>Last score: {inDiamonds(last.score)}</span>}
      </div>
      <p className="practice-help">
        The numbers count diamonds, the marks along the rails of any 7, 8 or 9 ft table. Stand at a long side: that is the
        bottom rail. Count from the right corner, with the side pocket as 4. Put each ball on the line, straight up from
        its number. Scratching means the cue ball goes in a pocket.
      </p>
    </section>
  );
}
