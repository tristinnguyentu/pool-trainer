import type { ShotDef } from '../engine/types';
import type { Ladder } from './ladders';
import type { Entry, SetEntry } from './log';

export interface PlanItem {
  id: string;
  name: string;
  reason: string;
}

const RECENT_SETS = 3;

interface Rated {
  shot: ShotDef;
  made: number;
  of: number;
  last: number;
}

function rate(shot: ShotDef, entries: Entry[]): Rated | null {
  const sets = entries.filter((e): e is SetEntry => e.kind === 'set' && e.id === shot.id).slice(-RECENT_SETS);
  if (sets.length === 0) return null;
  return {
    shot,
    made: sets.reduce((sum, e) => sum + e.made, 0),
    of: sets.reduce((sum, e) => sum + e.of, 0),
    last: sets[sets.length - 1].at,
  };
}

/** Three different things to practice. Expects entries oldest first. */
export function todaysPlan(entries: Entry[], shots: ShotDef[], ladders: Ladder[]): PlanItem[] {
  const rated: Rated[] = [];
  const fresh: ShotDef[] = [];
  for (const shot of shots) {
    const r = rate(shot, entries);
    if (r) rated.push(r);
    else fresh.push(shot);
  }
  rated.sort((a, b) => a.made / a.of - b.made / b.of || a.last - b.last);
  fresh.sort((a, b) => a.difficulty - b.difficulty);

  const lastPlayed = (id: string) =>
    entries.reduce((last, e) => (e.kind === 'ladder' && e.id === id ? e.at : last), -1);
  const [ladder] = [...ladders].sort((a, b) => lastPlayed(a.id) - lastPlayed(b.id));

  const weak = ({ shot, made, of }: Rated): PlanItem => ({
    id: shot.id,
    name: shot.name,
    reason: `One of your lowest scores: ${made} of ${of} made in your latest sets.`,
  });
  const unseen = (shot: ShotDef): PlanItem => ({
    id: shot.id,
    name: shot.name,
    reason: 'You have not logged this one yet.',
  });

  const weakest = rated.shift();
  const next = fresh.shift();
  const second = next ? unseen(next) : rated[0] && weak(rated[0]);
  const third = weakest ? weak(weakest) : fresh[0] && unseen(fresh[0]);
  const first = ladder && {
    id: ladder.id,
    name: ladder.name,
    reason:
      lastPlayed(ladder.id) < 0
        ? 'You have not finished this ladder yet.'
        : 'It has been the longest since you did this ladder.',
  };
  return [first, second, third].filter((item): item is PlanItem => Boolean(item));
}
