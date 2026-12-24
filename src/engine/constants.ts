// Shared geometry and palette.

import type { PocketId, RailName, Vec2 } from './types';

export const TABLE = { W: 100, H: 50 }; // playing surface in inches (9-ft table)
export const DIAMOND_IN = TABLE.W / 8; // the marks along the rails are one diamond apart
export const BALL_R = 1.125;

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

export interface RailLine {
  axis: 'x' | 'y';
  value: number;
}

/** The rail line a ball CENTER reflects across (the cushion inset by BALL_R). */
export function railLine(rail: RailName): RailLine {
  switch (rail) {
    case 'top':
      return { axis: 'y', value: TABLE.H - BALL_R };
    case 'bottom':
      return { axis: 'y', value: BALL_R };
    case 'left':
      return { axis: 'x', value: BALL_R };
    case 'right':
      return { axis: 'x', value: TABLE.W - BALL_R };
  }
}

/** Reflect a point across the given rail line (the mirror-system construction). */
export function reflectOverRail(p: Vec2, rail: RailName): Vec2 {
  const line = railLine(rail);
  return line.axis === 'y' ? { x: p.x, y: 2 * line.value - p.y } : { x: 2 * line.value - p.x, y: p.y };
}

export interface Pocket {
  id: PocketId;
  x: number;
  y: number;
  r: number;
  jaws: [Vec2, Vec2];
  back: [Vec2, Vec2];
  inward: Vec2;
  shelf: number;
}

export interface Cushion {
  a: Vec2;
  b: Vec2;
  inward: Vec2;
  rail: RailName;
}

const CORNER_JAW = 4.5 / Math.SQRT2;
const SIDE_HALF = 5.06 / 2;
export const SIGHT_OFFSET = 3.69;

function corner(id: PocketId, x: number, y: number, dx: number, dy: number): Pocket {
  const a = CORNER_JAW;
  const c = Math.cos(38 * Math.PI / 180) * 3;
  const s = Math.sin(38 * Math.PI / 180) * 3;
  return {
    id, x: x + dx * a / 2, y: y + dy * a / 2, r: 2.25,
    jaws: [{ x: x + dx * a, y }, { x, y: y + dy * a }],
    back: [{ x: x + dx * (a - c), y: y - dy * s },
      { x: x - dx * s, y: y + dy * (a - c) }],
    inward: { x: dx / Math.SQRT2, y: dy / Math.SQRT2 }, shelf: 1.6,
  };
}

function side(id: PocketId, y: number, dy: number): Pocket {
  const flare = 3 * Math.tan(14 * Math.PI / 180);
  return { id, x: 50, y, r: SIDE_HALF,
    jaws: [{ x: 50 - SIDE_HALF, y }, { x: 50 + SIDE_HALF, y }],
    back: [{ x: 50 - SIDE_HALF + flare, y: y - dy * 3 },
      { x: 50 + SIDE_HALF - flare, y: y - dy * 3 }],
    inward: { x: 0, y: dy }, shelf: 0.2 };
}

export const POCKETS: Pocket[] = [
  corner('BL', 0, 0, 1, 1), side('BM', 0, 1), corner('BR', 100, 0, -1, 1),
  corner('TL', 0, 50, 1, -1), side('TM', 50, -1), corner('TR', 100, 50, -1, -1),
];

export function pocketById(id: string): Pocket | undefined {
  return POCKETS.find((p) => p.id === id);
}

export function pocketAimPoint(id: string): Vec2 {
  const p = pocketById(id)!;
  return { x: p.x - p.inward.x * p.shelf, y: p.y - p.inward.y * p.shelf };
}

export const CUSHIONS: Cushion[] = [];
function nose(a: Vec2, b: Vec2, inward: Vec2, rail: RailName) {
  CUSHIONS.push({ a, b, inward, rail });
}
for (const y of [0, TABLE.H]) {
  const inward = { x: 0, y: y === 0 ? 1 : -1 };
  const rail = y === 0 ? 'bottom' : 'top';
  nose({ x: CORNER_JAW, y }, { x: 50 - SIDE_HALF, y }, inward, rail);
  nose({ x: 50 + SIDE_HALF, y }, { x: 100 - CORNER_JAW, y }, inward, rail);
}
for (const x of [0, TABLE.W]) {
  nose({ x, y: CORNER_JAW }, { x, y: 50 - CORNER_JAW },
    { x: x === 0 ? 1 : -1, y: 0 }, x === 0 ? 'left' : 'right');
}
for (const p of POCKETS) {
  p.jaws.forEach((a, i) => {
    const b = p.back[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    let inward = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
    if ((p.x - a.x) * inward.x + (p.y - a.y) * inward.y < 0)
      inward = { x: -inward.x, y: -inward.y };
    const rail: RailName = Math.abs(a.y) < 1e-8 ? 'bottom' : Math.abs(a.y - 50) < 1e-8 ? 'top'
      : a.x === 0 ? 'left' : 'right';
    nose(a, b, inward, rail);
  });
}

export const POCKET_MOUTH_VISUAL = 1;

// Standard ball colors (9-15 are stripes of the matching solid color).
export const BALL_COLORS: Record<string, string> = {
  cue: '#f4f1e8',
  1: '#f2b705',
  2: '#1e56b0',
  3: '#d1342f',
  4: '#5e2a84',
  5: '#e8842c',
  6: '#1d7a3e',
  7: '#7a2e2a',
  8: '#161616',
  9: '#f2b705',
  10: '#1e56b0',
  11: '#d1342f',
  12: '#5e2a84',
  13: '#e8842c',
  14: '#1d7a3e',
  15: '#7a2e2a',
};

export function isStripe(id: string): boolean {
  const n = Number(id);
  return Number.isFinite(n) && n >= 9;
}

export const FELT = {
  cloth: '#2e7d4f',
  clothDark: '#26643f',
  cushion: '#256b44',
  wood: '#4a2f1d',
  woodLight: '#5d3c25',
  pocket: '#0d0d0d',
  diamond: '#d8cfa8',
};

export const GUIDES = {
  aim: 'rgba(255,255,255,0.85)',
  ghost: 'rgba(255,255,255,0.75)',
  cue: '#6fb7ff',
  object: '#ffd54a',
  tangent: 'rgba(200,200,200,0.55)',
  bank: '#ff9a5c',
};
