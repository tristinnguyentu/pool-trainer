import { TABLE } from '../engine/constants';
import { powerForMph } from '../engine/physics';
import type { ShotDef, Spin, Vec2 } from '../engine/types';
import { isRecord, parseVersioned } from './log';

export const LADDER_SHOTS = 10;
export const LADDER_TOP = 7;
export const LADDER_CATEGORY = 'Progressive Drills';
export const DIAMOND_IN = TABLE.W / 8;

export interface Ladder {
  id: string;
  name: string;
  difficulty: number;
  /** Diamonds from the right end rail. */
  objectAt: number;
  start: number;
  make: string;
  description: string;
  tips: string[];
  spin: Spin;
  /** Cue-ball speed that does the job from this many diamonds. */
  mph: (position: number) => number;
}

/** An unfinished set. The uid becomes the saved entry's uid. */
export interface Run {
  uid: string;
  results: boolean[];
}

const RULES =
  'Each make moves the cue ball back one diamond until your first miss. A miss moves it half a diamond closer, and from then on each make moves it back half a diamond.';
const CREDIT =
  'Bob Jewett devised this way of practicing. The rules here follow Dr. Dave Alciatore’s article in Billiards Digest, May 2012.';
const OWN_TARGET = 'The target for the cue ball is this app’s own.';
const SCORE_TIP = 'Your score is where the cue ball ends up after 10 shots. Farther back is better.';

export const LADDERS: Ladder[] = [
  {
    id: 'ladder-stop',
    name: 'Stop ladder',
    difficulty: 2,
    objectAt: 1,
    start: 2,
    make: 'Pot the 1 without scratching, and the cue ball stops within half a diamond of the hit.',
    description: `Find out how far away you can still stop the cue ball. ${RULES} ${CREDIT} ${OWN_TARGET}`,
    tips: [
      'The cue ball has to be sliding, not rolling, when it hits the 1. It starts to roll on the way, so as you move back, hit lower or firmer.',
      SCORE_TIP,
    ],
    spin: { sx: 0, sy: -0.7 },
    mph: (n) => 3.3 * Math.sqrt(n - 1.17),
  },
  {
    id: 'ladder-follow',
    name: 'Follow ladder',
    difficulty: 2,
    objectAt: 2,
    start: 3,
    make: 'Pot the 1 without scratching, and the cue ball rolls on past diamond 1.',
    description: `Find out how far away you can pot the ball and still roll the cue ball forward under control. ${RULES} ${CREDIT} ${OWN_TARGET}`,
    tips: [
      'Hit above the center of the cue ball. Use just enough speed to pass diamond 1, or the cue ball will follow the 1 into the pocket.',
      SCORE_TIP,
    ],
    spin: { sx: 0, sy: 0.8 },
    mph: () => 2.9,
  },
  {
    id: 'ladder-draw',
    name: 'Draw ladder',
    difficulty: 3,
    objectAt: 0.5,
    start: 1,
    make: 'Pot the 1 without scratching, and the cue ball comes back past diamond 1.',
    description: `Find out how far away you can still pull the cue ball back. ${RULES} ${CREDIT}`,
    tips: [
      'Hit below the center of the cue ball with a level cue, and follow through. Backspin fades on the way, so as you move back, hit lower or firmer.',
      SCORE_TIP,
    ],
    spin: { sx: 0, sy: -0.8 },
    mph: (n) => 1.35 + 3.15 * Math.sqrt(n - 0.67),
  },
];

export function getLadder(id: string): Ladder | undefined {
  return LADDERS.find((l) => l.id === id);
}

export interface LadderState {
  /** Where the next shot is played from; the score once done. */
  position: number;
  shots: number;
  done: boolean;
}

export function ladderState(ladder: Ladder, results: boolean[]): LadderState {
  const played = results.slice(0, LADDER_SHOTS);
  let position = ladder.start;
  let missed = false;
  for (const made of played) {
    if (!made) missed = true;
    const step = made ? (missed ? 0.5 : 1) : -0.5;
    position = Math.min(LADDER_TOP, Math.max(ladder.start, position + step));
  }
  return { position, shots: played.length, done: played.length === LADDER_SHOTS };
}

/** On the line from the bottom-right pocket to the left end's middle diamond. */
function onLine(n: number): Vec2 {
  return { x: TABLE.W - DIAMOND_IN * n, y: (DIAMOND_IN * n) / 4 };
}

/** One rung as an ordinary shot, so both views and the controls just work. */
export function ladderShot(ladder: Ladder, position: number): ShotDef {
  return {
    id: ladder.id,
    name: ladder.name,
    category: LADDER_CATEGORY,
    difficulty: ladder.difficulty,
    description: ladder.description,
    tips: ladder.tips,
    balls: [
      { id: 'cue', ...onLine(position) },
      { id: '1', ...onLine(ladder.objectAt) },
    ],
    aimSpec: { kind: 'pocket', ball: '1', pocket: 'BR' },
    spin: ladder.spin,
    power: powerForMph(ladder.mph(position)),
  };
}

export type RunsParse = { status: 'ok'; runs: Record<string, Run> } | { status: 'newer' };

/** Damaged runs are dropped: each is only a half-finished set. */
export function parseRuns(raw: string | null): RunsParse {
  const runs: Record<string, Run> = {};
  const parsed = raw === null ? null : parseVersioned(raw);
  if (parsed?.status === 'newer') return { status: 'newer' };
  if (parsed?.status !== 'ok' || !isRecord(parsed.data.runs)) return { status: 'ok', runs };
  for (const { id } of LADDERS) {
    const run = parsed.data.runs[id];
    if (!isRecord(run) || typeof run.uid !== 'string' || run.uid === '' || !Array.isArray(run.results)) continue;
    const { uid, results } = run;
    if (results.length === 0 || results.length > LADDER_SHOTS) continue;
    if (!results.every((r) => typeof r === 'boolean')) continue;
    runs[id] = { uid, results };
  }
  return { status: 'ok', runs };
}

export function serializeRuns(runs: Record<string, Run>): string {
  return JSON.stringify({ v: 1, runs });
}
