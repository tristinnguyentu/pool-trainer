// What the practice card says: where the balls go and what counts as a make.

import { BALL_R, TABLE } from '../engine/constants';
import type { Ball, BallPos, ShotDef } from '../engine/types';
import { pocketName } from '../ui/pocketNames';
import { DIAMOND_IN, getLadder } from './ladders';

const TOUCH_IN = 0.05;

function fromRail(distance: number, rail: string, place: string): string {
  if (distance - BALL_R <= TOUCH_IN) return `frozen to the ${rail} rail`;
  return `${(distance / DIAMOND_IN).toFixed(1)} from ${place}`;
}

/** Ball center in diamonds, from the nearest end and the nearest long rail. */
export function ballSetup({ x, y }: BallPos): string {
  const end = x <= TABLE.W / 2 ? 'left' : 'right';
  const side = y <= TABLE.H / 2 ? 'bottom' : 'top';
  return [
    fromRail(Math.min(x, TABLE.W - x), end, `${end} end`),
    fromRail(Math.min(y, TABLE.H - y), side, `${side} rail`),
  ].join(', ');
}

/** True once a ball has been dragged off the lesson's setup. */
export function ballsMoved(balls: Ball[], shot: ShotDef): boolean {
  return shot.balls.some((home) => {
    const ball = balls.find((b) => b.id === home.id);
    return !ball || Math.hypot(ball.x - home.x, ball.y - home.y) > TOUCH_IN;
  });
}

const FORWARD = ', and the cue ball rolls forward at least one diamond';
const BACK = ', and the cue ball comes back at least half a diamond';

const EXTRA: Record<string, string> = {
  'stop-shot': ', and the cue ball stops within half a diamond of the hit',
  'follow-shot': FORWARD,
  'force-follow': FORWARD,
  'draw-shot': BACK,
  'draw-position': BACK,
};

export function makeCriteria(shot: ShotDef): string {
  const ladder = getLadder(shot.id);
  if (ladder) return ladder.make;
  if (shot.id === 'carom-tangent') {
    return 'Pot the 5 in the top-right corner, then hit the 13 with the cue ball, without scratching.';
  }
  const spec = shot.aimSpec;
  if (spec.kind === 'angle') return 'Play the shot as pictured, without scratching.';
  if (spec.kind === 'kick') return `Hit the ${spec.ball} after the rail, without scratching.`;
  const ball = spec.kind === 'combo' ? spec.second : spec.ball;
  return `Pot the ${ball} in the ${pocketName(spec.pocket)} without scratching${EXTRA[shot.id] ?? ''}.`;
}
