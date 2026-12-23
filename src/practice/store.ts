// The rules for touching stored practice data. The caller supplies the storage.

import { parseRuns, serializeRuns, type Run } from './ladders';
import { parseLog, serializeLog, type Entry, type LogParse } from './log';

export const LOG_KEY = 'pool-trainer:practice-log';
export const RUNS_KEY = 'pool-trainer:ladders-in-progress';

export type KeyStore = Pick<Storage, 'getItem' | 'setItem'>;

export type LogRead = (LogParse | { status: 'blocked' }) & { raw: string | null };

export function readLog(store: KeyStore): LogRead {
  try {
    const raw = store.getItem(LOG_KEY);
    return { ...parseLog(raw), raw };
  } catch {
    return { status: 'blocked', raw: null };
  }
}

/**
 * Applies one change to what is stored at this moment. Newer data is never
 * written over; data that would lose something is copied aside first.
 * Returns the stored entries, or null when nothing was saved.
 */
export function changeLog(
  store: KeyStore,
  change: (entries: Entry[]) => Entry[],
  now: number,
): Entry[] | null {
  const log = readLog(store);
  if (log.status === 'newer' || log.status === 'blocked') return null;
  const next = change(log.status === 'ok' ? log.entries : []);
  try {
    if (log.raw !== null && (log.status === 'unreadable' || log.dropped > 0)) {
      store.setItem(`${LOG_KEY}:unreadable-${now}`, log.raw);
    }
    store.setItem(LOG_KEY, serializeLog(next));
    return next;
  } catch {
    return null;
  }
}

export function readRuns(store: KeyStore): Record<string, Run> {
  try {
    const parsed = parseRuns(store.getItem(RUNS_KEY));
    return parsed.status === 'ok' ? parsed.runs : {};
  } catch {
    return {};
  }
}

/** Sets or clears one ladder's run, leaving the others alone. */
export function changeRun(store: KeyStore, ladderId: string, run: Run | null): boolean {
  try {
    const parsed = parseRuns(store.getItem(RUNS_KEY));
    if (parsed.status === 'newer') return false;
    const runs = { ...parsed.runs };
    delete runs[ladderId];
    if (run) runs[ladderId] = run;
    store.setItem(RUNS_KEY, serializeRuns(runs));
    return true;
  } catch {
    return false;
  }
}
