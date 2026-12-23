import { describe, expect, it } from 'vitest';
import { BALL_R, TABLE, pocketAimPoint } from '../src/engine/constants';
import { computeGuides, simulate } from '../src/engine/physics';
import type { Scene, ShotDef } from '../src/engine/types';

function bareScene(opts: {
  balls: { id: string; x: number; y: number }[];
  angle: number;
  power: number;
  sx?: number;
  sy?: number;
}): Scene {
  const shot: ShotDef = {
    id: 'test',
    name: 'test',
    category: 'test',
    difficulty: 1,
    description: '',
    tips: [],
    balls: opts.balls,
    aimSpec: { kind: 'angle', angle: opts.angle },
    spin: { sx: opts.sx ?? 0, sy: opts.sy ?? 0 },
    power: opts.power,
  };
  return {
    balls: opts.balls.map((b) => ({ ...b, pocketed: false })),
    shot,
    aim: { angleOffsetDeg: 0, power: opts.power, spin: { sx: opts.sx ?? 0, sy: opts.sy ?? 0 } },
  };
}

describe('adversarial regressions', () => {
  it('B1: english can redirect speed while cushion energy falls', () => {
    const scene = bareScene({ balls: [{ id: 'cue', x: 40, y: 10 }],
      angle: -Math.PI / 2, power: 0.4, sx: 1 });
    const rails = simulate(scene).events.filter(e => e.type === 'rail');
    expect(rails.length).toBeGreaterThan(0);
    for (const e of rails) expect(e.energyAfter!).toBeLessThanOrEqual(e.energyBefore! + 1e-6);
  });

  it('B2: a draw shot into a nearby rail rebounds cleanly instead of machine-gunning', () => {
    const scene = bareScene({
      balls: [
        { id: 'cue', x: 3, y: 25 },
        { id: '1', x: 7.5, y: 25 },
      ],
      angle: 0,
      power: 0.5,
      sy: -1,
    });
    const { events, frames } = simulate(scene);
    const leftBounces = events.filter((e) => e.type === 'rail' && e.ball === 'cue' && e.rail === 'left');
    expect(leftBounces.length).toBeLessThanOrEqual(2);
    const last = frames[frames.length - 1].balls.find((b) => b.id === 'cue')!;
    expect(last.x).toBeGreaterThan(BALL_R + 0.5);
  });

  it('B3: a shallow approach outside the real corner mouth rebounds', () => {
    for (const x of [59.93, 60, 60.07]) {
      const result = simulate(bareScene({balls:[{id:'cue',x,y:2.8}],angle:Math.PI,power:1}));
      expect(result.events[0].type).toBe('rail');
      const last = result.frames.at(-1)!.balls[0];
      expect(last.pocketed || (last.x >= 0 && last.x <= TABLE.W && last.y >= 0 && last.y <= TABLE.H)).toBe(true);
    }
  });

  it('E: razor-thin cuts at max power still make contact (no tunneling)', () => {
    const impact = 2 * BALL_R * Math.sin((88 * Math.PI) / 180);
    const scene = bareScene({
      balls: [
        { id: 'cue', x: 20, y: 25 },
        { id: '1', x: 70, y: 25 + impact },
      ],
      angle: 0,
      power: 1,
    });
    const { events } = simulate(scene);
    expect(events.some((e) => e.type === 'ball-ball')).toBe(true);
  });

  it('F: out-of-range spin inputs behave like their clamped values', () => {
    const mk = (sy: number) =>
      bareScene({
        balls: [
          { id: 'cue', x: 30, y: 25 },
          { id: '1', x: 60, y: 25 },
        ],
        angle: 0,
        power: 0.5,
        sy,
      });
    const legal = simulate(mk(1));
    const wild = simulate(mk(40));
    expect(wild.frames[wild.frames.length - 1]).toEqual(legal.frames[legal.frames.length - 1]);
  });

  it('G: corner-frozen object ball still yields a legal, on-table aim', () => {
    const scene: Scene = {
      balls: [
        { id: 'cue', x: 25, y: 25, pocketed: false },
        { id: '1', x: BALL_R, y: BALL_R, pocketed: false },
      ],
      shot: {
        id: 't',
        name: 't',
        category: 't',
        difficulty: 1,
        description: '',
        tips: [],
        balls: [
          { id: 'cue', x: 25, y: 25 },
          { id: '1', x: BALL_R, y: BALL_R },
        ],
        aimSpec: { kind: 'pocket', ball: '1', pocket: 'TR' },
        spin: { sx: 0, sy: 0 },
        power: 0.5,
      },
      aim: { angleOffsetDeg: 0, power: 0.5, spin: { sx: 0, sy: 0 } },
    };
    const g = computeGuides(scene);
    const cue = { x: 25, y: 25 };
    const obj = { x: BALL_R, y: BALL_R };
    const dir = { x: Math.cos(g.aimAngle), y: Math.sin(g.aimAngle) };
    const toObj = { x: obj.x - cue.x, y: obj.y - cue.y };
    const s = Math.max(0, toObj.x * dir.x + toObj.y * dir.y);
    const closest = { x: cue.x + dir.x * s, y: cue.y + dir.y * s };
    expect(closest.x).toBeGreaterThanOrEqual(BALL_R - 2.3);
    expect(closest.y).toBeGreaterThanOrEqual(BALL_R - 2.3);
  });

  it('C: infeasible frozen-rail aim never reverses the object ball', () => {
    const scene: Scene = {
      balls: [
        { id: 'cue', x: 25, y: 25, pocketed: false },
        { id: '1', x: BALL_R, y: 25, pocketed: false },
      ],
      shot: {
        id: 't',
        name: 't',
        category: 't',
        difficulty: 1,
        description: '',
        tips: [],
        balls: [
          { id: 'cue', x: 25, y: 25 },
          { id: '1', x: BALL_R, y: 25 },
        ],
        aimSpec: { kind: 'pocket', ball: '1', pocket: 'TR' },
        spin: { sx: 0, sy: 0 },
        power: 0.5,
      },
      aim: { angleOffsetDeg: 0, power: 0.5, spin: { sx: 0, sy: 0 } },
    };
    const g = computeGuides(scene);
    expect(g.firstContactBall).toBe('1');
    const path = g.paths['1'];
    expect(path && path.length > 1).toBe(true);
    const aim = pocketAimPoint('TR');
    const desired = { x: aim.x - BALL_R, y: aim.y - 25 };
    const dLen = Math.hypot(desired.x, desired.y);
    const early = { x: path![1].x - path![0].x, y: path![1].y - path![0].y };
    const eLen = Math.hypot(early.x, early.y);
    const dot = (early.x * desired.x + early.y * desired.y) / (dLen * eLen);
    expect(dot).toBeGreaterThanOrEqual(0);
  });
  it('ball contact does not depend on array ordering', () => {
    const original = bareScene({balls:[{id:'cue',x:20,y:25},{id:'1',x:40,y:25}],angle:0,power:.4});
    const reversed = {...original,balls:[...original.balls].reverse()};
    const a = simulate(original), b = simulate(reversed);
    expect(b.events.some(e=>e.type==='ball-ball')).toBe(true);
    for(const ball of a.frames.at(-1)!.balls) {
      const other = b.frames.at(-1)!.balls.find(b=>b.id===ball.id)!;
      expect(other.x).toBeCloseTo(ball.x,5);
      expect(other.y).toBeCloseTo(ball.y,5);
      expect(other.pocketed).toBe(ball.pocketed);
    }
  });

});
