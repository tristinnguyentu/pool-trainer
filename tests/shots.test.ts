import { describe, expect, it } from 'vitest';
import { computeGuides, simulate } from '../src/engine/physics';
import { buildScene, SHOTS } from '../src/engine/shots';

describe('shot audit — every shot in SHOTS pots its intended target', () => {
  for (const shotDef of SHOTS) {
    it(`${shotDef.id}: ${shotDef.name}`, () => {
      const scene = buildScene(shotDef);
      const guides = computeGuides(scene);
      const spec = shotDef.aimSpec;
      const namedCut = { 'cut-15': 15, 'cut-30': 30, 'cut-45-side': 45, 'cut-60-thin': 60 }[shotDef.id];
      if (namedCut !== undefined) expect(Math.abs(guides.cutAngleDeg! - namedCut)).toBeLessThanOrEqual(2);

      expect(guides.pocketed).not.toContain('cue');

      const dropPocket = (ball: string): string | null => {
        const ev = guides.events.find((e) => e.type === 'pocket' && e.ball === ball);
        return ev && ev.type === 'pocket' ? ev.pocket : null;
      };

      switch (spec.kind) {
        case 'pocket':
        case 'bank': {
          expect(guides.pocketed).toContain(spec.ball);
          expect(dropPocket(spec.ball)).toBe(spec.pocket);
          break;
        }
        case 'combo': {
          expect(guides.pocketed).toContain(spec.second);
          expect(dropPocket(spec.second)).toBe(spec.pocket);
          break;
        }
        case 'kick': {
          const target = spec.ball;
          const hitTarget = guides.events.some(
            (ev) => ev.type === 'ball-ball' && (ev.a === target || ev.b === target),
          );
          expect(hitTarget).toBe(true);
          const rail = guides.events.findIndex(e => e.type === 'rail' && e.ball === 'cue' && e.rail === spec.rail);
          const contact = guides.events.findIndex(e => e.type === 'ball-ball' && (e.a === target || e.b === target));
          expect(rail).toBeGreaterThanOrEqual(0);
          expect(contact).toBeGreaterThan(rail);
          break;
        }
        case 'angle': {
          break;
        }
        default: {
          const _exhaustive: never = spec;
          throw new Error(`unhandled aimSpec kind: ${JSON.stringify(_exhaustive)}`);
        }
      }
    });
  }

  it('carom-tangent: cue contacts at least 2 distinct object balls', () => {
    const shotDef = SHOTS.find((s) => s.id === 'carom-tangent');
    expect(shotDef).toBeTruthy();
    const scene = buildScene(shotDef!);
    const guides = computeGuides(scene);

    const contactedByCue = new Set<string>();
    for (const ev of guides.events) {
      if (ev.type !== 'ball-ball') continue;
      if (ev.a === 'cue') contactedByCue.add(ev.b);
      else if (ev.b === 'cue') contactedByCue.add(ev.a);
    }
    expect(contactedByCue.size).toBeGreaterThanOrEqual(2);
  });
});

describe('determinism', () => {
  it('simulate() is deterministic across repeated runs of the same scene', () => {
    const shotDef = SHOTS.find((s) => s.id === 'cut-30');
    expect(shotDef).toBeTruthy();
    const scene = buildScene(shotDef!);

    const r1 = simulate(scene);
    const r2 = simulate(buildScene(shotDef!));

    expect(r2.duration).toBe(r1.duration);
    expect(r2.frames).toEqual(r1.frames);
    expect(r2.events).toEqual(r1.events);
  });
});

describe('stop shot (stun)', () => {
  it('a distance-tuned below-centre hit stops near contact', () => {
    const shotDef = SHOTS.find((s) => s.id === 'stop-shot');
    expect(shotDef).toBeTruthy();
    const scene = buildScene(shotDef!);

    const guides = computeGuides(scene);
    expect(guides.ghost).not.toBeNull();

    const result = simulate(scene);
    const lastFrame = result.frames[result.frames.length - 1];
    const cueFinal = lastFrame.balls.find((b) => b.id === 'cue');
    expect(cueFinal).toBeTruthy();
    expect(cueFinal!.pocketed).toBe(false);

    const dist = Math.hypot(cueFinal!.x - guides.ghost!.x, cueFinal!.y - guides.ghost!.y);
    expect(dist).toBeLessThan(1.0);
  });
});
