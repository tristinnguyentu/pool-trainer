import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clamp } from '../../engine/constants';
import { LADDER_SHOTS, LADDERS, ladderState, type Ladder, type Run } from '../../practice/ladders';
import { appendEntry, mergeEntries, parseLog, removeEntry, serializeLog, type Entry } from '../../practice/log';
import {
  changeLog,
  changeRun,
  LOG_KEY,
  readLog,
  readRuns,
  RUNS_KEY,
  type KeyStore,
  type LogRead,
} from '../../practice/store';

/** The count being dialled in for one lesson, and the result saved from it. */
export interface SetDraft {
  made: number;
  of: number;
  savedUid: string | null;
  /** A set was taken back, so no earlier one is offered until the next save. */
  undone?: boolean;
}

const EMPTY_DRAFT: SetDraft = { made: 0, of: 10, savedUid: null };

interface State {
  log: LogRead;
  runs: Record<string, Run>;
  /** Results that could not be stored. */
  unsaved: Entry[];
  /** Runs whose last write failed; null hides the stored one. */
  localRuns: Record<string, Run | null>;
  /** Sets completed on this visit, kept so the last tap can be undone. */
  finished: Record<string, Run>;
  drafts: Record<string, SetDraft>;
  undoFailed: boolean;
}

// Reaching for localStorage can itself throw, so it waits until each call.
const store: KeyStore = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};

/** randomUUID is missing on plain-http pages. */
function newUid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

let askedToPersist = false;

/** Asks the browser not to clear the history; the answer changes nothing here. */
function askToPersist(): void {
  if (askedToPersist) return;
  askedToPersist = true;
  navigator.storage?.persist?.().catch(() => {});
}

const storedEntries = (s: State): Entry[] => (s.log.status === 'ok' ? s.log.entries : []);

function openRun(s: State, id: string): Run | null {
  const run = id in s.localRuns ? s.localRuns[id] : s.runs[id];
  return run && !storedEntries(s).some((e) => e.uid === run.uid) ? run : null;
}

const shownRun = (s: State, id: string): Run | null => openRun(s, id) ?? s.finished[id] ?? null;

/**
 * Owns the practice history and the unfinished ladders. Storage is read again
 * before every write, and is only written by something the player did (or to
 * save a finished ladder that a reload interrupted).
 */
export function usePracticeLog() {
  const [state, setState] = useState<State>(() => ({
    log: readLog(store),
    runs: readRuns(store),
    unsaved: [],
    localRuns: {},
    finished: {},
    drafts: {},
    undoFailed: false,
  }));
  const ref = useRef(state);

  const actions = useMemo(() => {
    const update = (patch: Partial<State>) => {
      ref.current = { ...ref.current, ...patch };
      setState(ref.current);
    };

    const refresh = () => {
      const log = readLog(store);
      const uids = new Set(log.status === 'ok' ? log.entries.map((e) => e.uid) : []);
      update({ log, runs: readRuns(store), unsaved: ref.current.unsaved.filter((e) => !uids.has(e.uid)) });
    };

    const writeRun = (id: string, run: Run | null) => {
      const ok = changeRun(store, id, run);
      const localRuns = { ...ref.current.localRuns };
      if (ok) delete localRuns[id];
      else localRuns[id] = run;
      update({ runs: readRuns(store), localRuns });
    };

    /** Applies a change, taking any unsaved results along. */
    const commit = (change: (entries: Entry[]) => Entry[]): boolean => {
      const { unsaved } = ref.current;
      const next = changeLog(store, (entries) => change(mergeEntries(entries, unsaved)), Date.now());
      update({ log: readLog(store), unsaved: next ? [] : unsaved, undoFailed: false });
      if (!next) return false;
      for (const { id } of LADDERS) {
        const run = ref.current.localRuns[id] ?? ref.current.runs[id];
        if (!run || !next.some((e) => e.uid === run.uid)) continue;
        update({ finished: { ...ref.current.finished, [id]: run } });
        writeRun(id, null);
      }
      return true;
    };

    const save = (entry: Entry) => {
      if (commit((entries) => appendEntry(entries, entry))) askToPersist();
      else update({ unsaved: appendEntry(ref.current.unsaved, entry) });
    };

    /** False when the result is still in the stored history. */
    const unsave = (uid: string): boolean => {
      const { unsaved } = ref.current;
      if (unsaved.some((e) => e.uid === uid)) {
        update({ unsaved: removeEntry(unsaved, uid) });
        return true;
      }
      if (commit((entries) => removeEntry(entries, uid))) return true;
      update({ undoFailed: true });
      return false;
    };

    const finish = (ladder: Ladder, { uid, results }: Run) =>
      save({
        uid,
        at: Date.now(),
        kind: 'ladder',
        id: ladder.id,
        score: ladderState(ladder, results).position,
        shots: results.length,
      });

    const setDraft = (id: string, patch: Partial<SetDraft>) => {
      const { drafts } = ref.current;
      update({ drafts: { ...drafts, [id]: { ...(drafts[id] ?? EMPTY_DRAFT), ...patch } } });
    };

    return {
      refresh,
      setDraft,

      countMade(id: string, delta: number) {
        const { made, of } = ref.current.drafts[id] ?? EMPTY_DRAFT;
        setDraft(id, { made: clamp(made + delta, 0, of) });
      },

      /** Saves or clears finished sets a reload left behind. */
      recover() {
        for (const ladder of LADDERS) {
          const run = ref.current.runs[ladder.id];
          if (!run) continue;
          if (!openRun(ref.current, ladder.id)) writeRun(ladder.id, null);
          else if (run.results.length === LADDER_SHOTS) finish(ladder, run);
        }
      },

      saveSet(id: string) {
        const { made, of, savedUid } = ref.current.drafts[id] ?? EMPTY_DRAFT;
        if (savedUid) return;
        const uid = newUid();
        save({ uid, at: Date.now(), kind: 'set', id, made, of });
        setDraft(id, { savedUid: uid, undone: false });
      },

      /** Takes back this visit's save, or the one named. */
      undoSet(id: string, uid = ref.current.drafts[id]?.savedUid) {
        if (uid && unsave(uid)) setDraft(id, { savedUid: null, undone: true });
      },

      recordShot(ladder: Ladder, made: boolean) {
        refresh();
        const run = shownRun(ref.current, ladder.id);
        if (run && run.results.length >= LADDER_SHOTS) return;
        const next: Run = { uid: run?.uid ?? newUid(), results: [...(run?.results ?? []), made] };
        writeRun(ladder.id, next);
        if (next.results.length === LADDER_SHOTS) finish(ladder, next);
      },

      undoShot({ id }: Ladder) {
        refresh();
        const run = shownRun(ref.current, id);
        if (!run) return;
        const results = run.results.slice(0, -1);
        // The shorter run is stored first, so a reload in between loses nothing.
        writeRun(id, results.length > 0 ? { uid: run.uid, results } : null);
        if (run.results.length < LADDER_SHOTS) return;
        if (unsave(run.uid)) {
          const finished = { ...ref.current.finished };
          delete finished[id];
          update({ finished });
        } else {
          writeRun(id, null);
        }
      },

      startAgain({ id }: Ladder) {
        const { finished: old, localRuns } = ref.current;
        const finished = { ...old };
        delete finished[id];
        // An unsaved set stays in storage until the next tap replaces it.
        update({ finished, localRuns: openRun(ref.current, id) ? { ...localRuns, [id]: null } : localRuns });
      },

      retry() {
        commit((entries) => entries);
      },

      /** Merges a backup in and says what happened. */
      restore(text: string): string {
        const file = parseLog(text);
        if (file.status === 'newer') {
          return 'That backup is from a newer version of this app. Reload to update, then try again. Nothing was changed.';
        }
        if (file.status === 'unreadable') return 'That file is not a practice backup. Nothing was changed.';
        let added = 0;
        const ok = commit((entries) => {
          const merged = mergeEntries(entries, file.entries);
          added = merged.length - entries.length;
          return merged;
        });
        if (!ok) return 'The backup could not be saved in this browser. Nothing was changed.';
        const damaged = file.dropped > 0 ? ` ${file.dropped} in the file were damaged and left out.` : '';
        return `Results added: ${added}. Already here: ${file.entries.length - added}.${damaged}`;
      },
    };
  }, []);

  useEffect(() => {
    actions.recover();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === LOG_KEY || e.key === RUNS_KEY) actions.refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [actions]);

  const entries = useMemo(() => mergeEntries(storedEntries(state), state.unsaved), [state]);
  const ladderResults = useCallback((id: string) => shownRun(state, id)?.results ?? [], [state]);

  return {
    ...actions,
    /** Everything known, oldest first, including results not stored yet. */
    entries,
    status: state.log.status,
    dropped: state.log.status === 'ok' ? state.log.dropped : 0,
    /** The stored text as it is, for rescuing data this app cannot read. */
    raw: state.log.raw,
    unsavedCount: state.unsaved.length,
    runUnsaved: Object.values(state.localRuns).some((run) => run !== null && run.results.length < LADDER_SHOTS),
    undoFailed: state.undoFailed,
    ladderResults,
    draft: (id: string): SetDraft => state.drafts[id] ?? EMPTY_DRAFT,
    backup: () => serializeLog(entries),
  };
}

export type PracticeLog = ReturnType<typeof usePracticeLog>;
