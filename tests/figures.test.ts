import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BASICS_ARTICLES } from '../src/content/basics';
import { pocketAimPoint } from '../src/engine/constants';
import { getShot } from '../src/engine/shots';
import { FIGURES } from '../src/ui/figures';
import { cutFor, HITS } from '../src/ui/figures/aiming';
import { measured, rebound, rollOut, changes, scratchShots, straightEnd, throwFor, turnFor } from '../src/ui/figures/spin';
import { EIGHT_RACK, NINE_RACK } from '../src/ui/figures/table';
import { runPlan } from '../src/ui/figures/terms';

const used = BASICS_ARTICLES.flatMap((a) =>
  a.body.flatMap((b) => (b.kind === 'figure' ? [b.id] : b.kind === 'term' && b.figure ? [b.figure] : [])),
);

describe('article diagrams', () => {
  it('gives every article a diagram, and uses each one once', () => {
    for (const a of BASICS_ARTICLES) expect(a.body.some((b) => b.kind === 'figure'), a.id).toBe(true);
    expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  });

  it('draws every one with a description and real numbers', () => {
    for (const [id, Picture] of Object.entries(FIGURES)) {
      const svg = renderToStaticMarkup(createElement(Picture));
      expect(svg, id).toMatch(/role="img" aria-label="[^"]{10,}"/);
      expect(svg, id).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
});

describe('the diagrams agree with the text', () => {
  it('names the cut for each hit', () => {
    expect(HITS.map((h) => Math.round(cutFor(h.fullness)))).toEqual([0, 14, 30, 49, 61]);
  });

  it('shows a sliding cue ball near 90° and a rolling one near 30°', () => {
    const { stunFromObject, rollFromAim } = measured();
    expect(stunFromObject).toBeGreaterThan(84);
    expect(stunFromObject).toBeLessThan(91);
    expect(rollFromAim).toBeGreaterThan(28);
    expect(rollFromAim).toBeLessThan(37);
    expect(Math.round(turnFor(30))).toBe(34);
    for (const cut of [14.5, 48.6]) expect(Math.abs(turnFor(cut) - 30)).toBeLessThan(4);
  });

  it('follows, stops and draws', () => {
    const hit = 25 - 2.25;
    expect(straightEnd(3, 0.6)).toBeGreaterThan(hit + 12);
    expect(Math.abs(straightEnd(5, -0.51) - hit)).toBeLessThan(1);
    expect(straightEnd(5, -0.9)).toBeLessThan(hit - 8);
  });

  it('keeps backspin longer on a firm shot', () => {
    expect(changes(rollOut(6, -0.6)).slide).toBeGreaterThan(2 * changes(rollOut(3, -0.6)).slide);
  });

  it('comes off a rail wider with running english and straighter with reverse', () => {
    expect(rebound(0.6)).toBeGreaterThan(rebound(0) + 5);
    expect(rebound(-0.6)).toBeLessThan(rebound(0) - 5);
  });

  it('throws a plain cut full, and cancels that only with outside english', () => {
    expect(throwFor(0)).toBeLessThan(-1);
    expect(Math.abs(throwFor(0.33))).toBeLessThan(0.4);
    expect(throwFor(-0.3)).toBeLessThan(-1);
  });

  it('scratches the rolling cut and not the sliding one, potting the ball both times', () => {
    const { roll, stun } = scratchShots();
    expect([...roll.pocketed].sort()).toEqual(['5', 'cue']);
    expect(stun.pocketed).toEqual(['5']);
  });

  it('racks legally', () => {
    expect(EIGHT_RACK.flat().sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(EIGHT_RACK[2][1]).toBe(8);
    expect(EIGHT_RACK[4][0] < 8).not.toBe(EIGHT_RACK[4][4] < 8);
    expect(NINE_RACK[0]).toEqual([1]);
    expect(NINE_RACK[2][1]).toBe(9);
    expect(NINE_RACK.flat().sort((a, b) => a - b)).toEqual(Array.from({ length: 9 }, (_, i) => i + 1));
  });

  it('plans three shots that are each straight in', () => {
    const { start, stops, balls, pockets } = runPlan();
    [start, ...stops].forEach((from, i) => {
      const a = Math.atan2(balls[i].y - from.y, balls[i].x - from.x);
      const b = Math.atan2(pockets[i].y - balls[i].y, pockets[i].x - balls[i].x);
      expect(Math.abs(a - b)).toBeLessThan(0.01);
    });
    expect(pockets[0]).toEqual(pocketAimPoint('TR'));
    expect(getShot('stop-shot')).toBeTruthy();
  });
});
