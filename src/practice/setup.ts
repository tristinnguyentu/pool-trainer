// What the practice card says: where the balls go and what counts as a make.

import { BALL_R, DIAMOND_IN } from '../engine/constants';
import type { Ball, BallPos, ShotDef } from '../engine/types';
import { pocketName } from '../ui/pocketNames';
import { getLadder } from './ladders';

const TOUCH_IN = 0.05;

const QUARTERS = ['', '¼', '½', '¾'];

/** 2.75 reads "2¾". Setups sit on quarter diamonds. */
export function inDiamonds(n: number): string {
  const quarters = Math.round(n * 4);
  const whole = Math.floor(quarters / 4);
  return `${whole || quarters % 4 === 0 ? whole : ''}${QUARTERS[quarters % 4]}`;
}

/** Ball center in diamonds: across from the left end, up from the bottom rail. */
export function ballSetup({ x, y }: BallPos): string {
  const up = y - BALL_R <= TOUCH_IN ? 'touching the bottom rail' : `${inDiamonds(y / DIAMOND_IN)} up`;
  return `${inDiamonds(x / DIAMOND_IN)} across, ${up}`;
}

/** True once a ball has been dragged off the lesson's setup. */
export function ballsMoved(balls: Ball[], shot: ShotDef): boolean {
  return shot.balls.some((home) => {
    const ball = balls.find((b) => b.id === home.id);
    return !ball || Math.hypot(ball.x - home.x, ball.y - home.y) > TOUCH_IN;
  });
}

const FORWARD = ', and the cue ball rolls forward at least one diamond (about a foot)';
const BACK = ', and the cue ball comes back at least half a diamond (5 or 6 inches)';

const EXTRA: Record<string, string> = {
  'stop-shot': ', and the cue ball stops within half a diamond (5 or 6 inches) of the hit',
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
