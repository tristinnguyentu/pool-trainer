// Ball paths for the diagrams, taken from the same physics as the lessons.
import { computeGuides, powerForMph } from '../../engine/physics';
import { buildScene, SHOTS } from '../../engine/shots';
import type { AimSpec, BallPos, Guides, Spin, Vec2 } from '../../engine/types';

export interface Hit {
  balls: BallPos[];
  aim: AimSpec;
  mph: number;
  spin?: Spin;
}

const seen = new Map<string, Guides>();

export function play({ balls, aim, mph, spin = { sx: 0, sy: 0 } }: Hit): Guides {
  const key = JSON.stringify([balls, aim, mph, spin]);
  let guides = seen.get(key);
  if (!guides) {
    guides = computeGuides(buildScene({ ...SHOTS[0], balls, aimSpec: aim, power: powerForMph(mph), spin }));
    seen.set(key, guides);
  }
  return guides;
}

const far = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Enough of the path's points to draw it, stopping after `length` inches. */
export function trim(path: Vec2[] = [], length = Infinity): Vec2[] {
  const out = path.slice(0, 1);
  let run = 0;
  for (let i = 1; i < path.length; i++) {
    run += far(path[i], path[i - 1]);
    if (run > length) break;
    if (far(path[i], out[out.length - 1]) > 0.6 || i === path.length - 1) out.push(path[i]);
  }
  return out;
}

/** The cue ball's path from the moment it hits the first ball. */
export function afterHit(guides: Guides, length = Infinity): Vec2[] {
  const path = guides.paths.cue ?? [];
  const ghost = guides.ghost;
  if (!ghost) return trim(path, length);
  let best = 0;
  path.forEach((p, i) => {
    if (i < 400 && far(p, ghost) < far(path[best], ghost) - 1e-9 && far(p, ghost) < 1.5) best = i;
  });
  const start = path.findIndex((p) => far(p, ghost) < 0.7);
  const from = start < 0 ? best : start;
  return trim([ghost, ...path.slice(from + 1)], length);
}
