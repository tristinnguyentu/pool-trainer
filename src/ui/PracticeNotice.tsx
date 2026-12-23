import { downloadText } from './download';
import type { PracticeLog } from './hooks/usePracticeLog';

/** One line for a history that did not load whole, or null. */
export function historyTrouble({ status, dropped }: PracticeLog): string | null {
  if (status === 'newer') return 'Your practice history was saved by a newer version of this app.';
  if (status === 'unreadable') return 'Your practice history is damaged and could not be read.';
  if (status === 'blocked') return 'This browser is not letting the app save your practice.';
  if (dropped > 0) return `Damaged results left out of your practice history: ${dropped}.`;
  return null;
}

const NEXT_STEP = {
  newer: 'It has been left alone, and nothing can be saved until you reload and get that version.',
  unreadable: 'It has been left alone. Your next save sets the damaged copy aside in this browser and starts a new history.',
  blocked: 'Results stay only until you close this page. Download a backup from the Practice plan page before you go.',
  ok: 'Your next save sets the original aside in this browser.',
};

/** Everything the player should know about results that are not safely stored. */
export function PracticeNotice({ log }: { log: PracticeLog }) {
  const trouble = historyTrouble(log);
  const { raw, unsavedCount } = log;
  if (!trouble && unsavedCount === 0 && !log.runUnsaved && !log.undoFailed) return null;

  return (
    <div className="practice-notice" role="alert">
      {unsavedCount > 0 && (
        <p>
          Not saved: {unsavedCount} {unsavedCount === 1 ? 'result' : 'results'}. Keep this page open, then try again or
          download a backup from the Practice plan page.
        </p>
      )}
      {log.runUnsaved && <p>Your place in this ladder is not saved. Closing or reloading the page will lose it.</p>}
      {log.undoFailed && <p>That could not be undone. The result is still in your history.</p>}
      {trouble && (
        <p>
          {trouble} {NEXT_STEP[log.status]}
        </p>
      )}
      <div className="practice-actions">
        {unsavedCount > 0 && (
          <button type="button" className="btn btn-small" onClick={log.retry}>
            Try again
          </button>
        )}
        {trouble && raw !== null && (
          <button
            type="button"
            className="btn btn-small"
            onClick={() => downloadText('pool-practice-original.json', raw)}
          >
            Download the original
          </button>
        )}
      </div>
    </div>
  );
}
