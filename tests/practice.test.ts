import { describe, expect, it } from 'vitest';
import { BALL_R, DIAMOND_IN } from '../src/engine/constants';
import { computeGuides, simulate } from '../src/engine/physics';
import { buildScene, getShot, SHOTS } from '../src/engine/shots';
import { getLadder, LADDER_TOP, LADDERS, ladderShot, ladderState, parseRuns } from '../src/practice/ladders';
import { appendEntry, mergeEntries, parseLog, removeEntry, serializeLog, type Entry } from '../src/practice/log';
import { todaysPlan } from '../src/practice/plan';
import { ballSetup } from '../src/practice/setup';
import { changeLog, changeRun, LOG_KEY, readRuns, RUNS_KEY, type KeyStore } from '../src/practice/store';

const draw = getLadder('ladder-draw')!;
const set = (uid: string, at: number, id = 'stop-shot', made = 7): Entry => ({ uid, at, kind: 'set', id, made, of: 10 });
const rung = (uid: string, at: number, id: string): Entry => ({ uid, at, kind: 'ladder', id, score: 3, shots: 10 });

function fakeStore(data: Record<string, string>, refuse: (key: string) => boolean = () => false): KeyStore {
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      if (refuse(key)) throw new Error('full');
      data[key] = value;
    },
  };
}

describe('ladders', () => {
  it('steps back a diamond per make, and by halves after the first miss', () => {
    const results = [true, true, false, true];
    const positions = [0, 1, 2, 3, 4].map((n) => ladderState(draw, results.slice(0, n)).position);
    expect(positions).toEqual([1, 2, 3, 2.5, 3]);
  });

  it('stays between the start and diamond 7, and ends after 10 shots', () => {
    expect(ladderState(draw, Array(9).fill(true))).toEqual({ position: 7, shots: 9, done: false });
    expect(ladderState(draw, Array(10).fill(false))).toEqual({ position: 1, shots: 10, done: true });
    const mixed = [true, true, false, true, true, false, true, true, false, true];
    expect(ladderState(draw, mixed)).toEqual({ position: 4, shots: 10, done: true });
  });

  for (const ladder of LADDERS) {
    it(`${ladder.id}: every rung shows what counts as a make`, () => {
      for (let n = ladder.start; n <= LADDER_TOP; n += 0.5) {
        const { events, frames } = simulate(buildScene(ladderShot(ladder, n)));
        const drops = events.filter((e) => e.type === 'pocket');
        expect(drops, `diamond ${n}`).toMatchObject([{ ball: '1', pocket: 'BR' }]);
        const end = (100 - frames.at(-1)!.balls[0].x) / 12.5;
        if (ladder.id === 'ladder-stop') expect(Math.abs(end - ladder.objectAt), `diamond ${n}`).toBeLessThan(0.5);
        else if (ladder.id === 'ladder-follow') expect(end, `diamond ${n}`).toBeLessThan(1);
        else expect(end, `diamond ${n}`).toBeGreaterThan(1);
      }
    });
  }

  it('resumes sound runs and drops damaged ones', () => {
    const good = { uid: 'a', results: [true, false] };
    const raw = JSON.stringify({ v: 1, runs: { 'ladder-draw': good, 'ladder-stop': { uid: 'b', results: ['x'] } } });
    expect(parseRuns(raw)).toEqual({ status: 'ok', runs: { 'ladder-draw': good } });
    expect(parseRuns('{oops')).toEqual({ status: 'ok', runs: {} });
  });
});

describe('practice log', () => {
  it('tells damaged, newer and partly damaged data apart', () => {
    expect(parseLog(null)).toEqual({ status: 'ok', entries: [], dropped: 0 });
    for (const raw of ['', '{oops', '[]', '{"v":1}', '{"entries":[]}']) expect(parseLog(raw).status).toBe('unreadable');
    expect(parseLog('{"v":2,"entries":[]}').status).toBe('newer');
    const raw = JSON.stringify({ v: 1, entries: [set('a', 1), { ...set('b', 2), made: 11 }, null] });
    expect(parseLog(raw)).toEqual({ status: 'ok', entries: [set('a', 1)], dropped: 2 });
  });

  it('merges a backup with nothing doubled and nothing lost', () => {
    const phone = [set('a', 1), set('b', 2), set('d', 4)];
    const laptop = [set('b', 2), set('c', 2)];
    const merged = mergeEntries(laptop, phone);
    expect(merged.map((e) => e.uid)).toEqual(['a', 'b', 'c', 'd']);
    expect(parseLog(serializeLog(merged))).toEqual({ status: 'ok', entries: merged, dropped: 0 });
  });

  it('undo removes exactly the saved result', () => {
    const before = [set('a', 1), set('b', 2)];
    expect(removeEntry(appendEntry(before, set('c', 2)), 'c')).toEqual(before);
  });
});

describe('stored data', () => {
  const add = (entries: Entry[]) => appendEntry(entries, set('new', 9));

  it('never writes over data from a newer app', () => {
    const before = { [LOG_KEY]: '{"v":2,"entries":[]}', [RUNS_KEY]: '{"v":2}' };
    const data = { ...before };
    expect(changeLog(fakeStore(data), add, 5)).toBeNull();
    expect(changeRun(fakeStore(data), 'ladder-draw', { uid: 'a', results: [true] })).toBe(false);
    expect(data).toEqual(before);
  });

  it('copies damaged data aside before saving, or does not save', () => {
    const partly = JSON.stringify({ v: 1, entries: [set('a', 1), { uid: 'broken' }] });
    for (const raw of ['{oops', partly]) {
      const data: Record<string, string> = { [LOG_KEY]: raw };
      expect(changeLog(fakeStore(data, (key) => key !== LOG_KEY), add, 5)).toBeNull();
      expect(data).toEqual({ [LOG_KEY]: raw });
      expect(changeLog(fakeStore(data), add, 5)).toContainEqual(set('new', 9));
      expect(data[`${LOG_KEY}:unreadable-5`]).toBe(raw);
    }
  });

  it('keeps one unfinished run per ladder', () => {
    const store = fakeStore({});
    changeRun(store, 'ladder-draw', { uid: 'a', results: [true] });
    changeRun(store, 'ladder-stop', { uid: 'b', results: [false] });
    changeRun(store, 'ladder-draw', null);
    expect(readRuns(store)).toEqual({ 'ladder-stop': { uid: 'b', results: [false] } });
  });
});

describe("today's plan", () => {
  const ids = (entries: Entry[]) => todaysPlan(entries, SHOTS, LADDERS).map((i) => i.id);

  it('starts a new player on a ladder and the two easiest lessons', () => {
    expect(ids([])).toEqual(['ladder-stop', 'stop-shot', 'follow-shot']);
  });

  it('picks the most neglected ladder, a new lesson and the weakest lesson', () => {
    const log = [
      rung('l1', 1, 'ladder-follow'),
      rung('l2', 2, 'ladder-stop'),
      rung('l3', 3, 'ladder-draw'),
      set('a', 4, 'stop-shot', 9),
      set('b', 5, 'cut-30', 3),
      rung('l4', 6, 'ladder-follow'),
    ];
    expect(ids(log)).toEqual(['ladder-stop', 'follow-shot', 'cut-30']);
  });

  it('works on the two weakest lessons once every lesson is logged', () => {
    const log = SHOTS.map((s, i) => set(s.id, i, s.id, s.id === 'cut-15' ? 1 : s.id === 'draw-shot' ? 2 : 8));
    expect(ids(log)).toEqual(['ladder-stop', 'draw-shot', 'cut-15']);
  });
});

describe('setup in diamonds', () => {
  it('counts across and up, and names a ball touching the rail', () => {
    expect(ballSetup(getShot('stop-shot')!.balls[0])).toBe('3 across, 2½ up');
    expect(ballSetup(getShot('cut-45-side')!.balls[0])).toBe('¾ across, 3 up');
    expect(ballSetup(getShot('frozen-rail')!.balls[1])).toBe('6 across, touching the bottom rail');
  });

  it('puts every lesson ball on a quarter diamond, so the words are exact', () => {
    for (const { id, balls } of SHOTS) {
      for (const { x, y } of balls) {
        expect((x / DIAMOND_IN) * 4, id).toBeCloseTo(Math.round((x / DIAMOND_IN) * 4), 6);
        if (y !== BALL_R) expect((y / DIAMOND_IN) * 4, id).toBeCloseTo(Math.round((y / DIAMOND_IN) * 4), 6);
      }
    }
  });

  it('keeps the straight lessons straight', () => {
    for (const id of ['stop-shot', 'follow-shot', 'draw-shot']) {
      expect(computeGuides(buildScene(getShot(id)!)).cutAngleDeg, id).toBeLessThan(1);
    }
  });
});
