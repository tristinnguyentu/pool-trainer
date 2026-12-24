// Shared pieces for the article diagrams. Every figure is 340 units wide, a little more than a phone's text column, so the
// smallest text used, 11.5, shows there at 11px.
import type { ReactNode } from 'react';
import { BALL_COLORS, BALL_R, FELT, GUIDES, isStripe, POCKETS, SIGHT_OFFSET, TABLE } from '../../engine/constants';
import type { Vec2 } from '../../engine/types';

export const W = 340;

export const INK = {
  text: '#e8e8e6',
  dim: '#a9afb5',
  cue: GUIDES.cue,
  object: GUIDES.object,
  good: '#5fdc8a',
  bad: '#ff8a80',
  body: '#c3c9ce',
  far: '#8b9399',
  wood: '#c99a5b',
  tip: '#5b8fc7',
  chalk: '#3f8fd0',
  floor: '#24282b',
  felt: FELT.cloth,
};

export const at = (x: number, y: number): Vec2 => ({ x, y });
export const rad = (deg: number): number => (deg * Math.PI) / 180;
/** A point `d` away from `p`, at `deg` counterclockwise from right as seen on screen. */
export const polar = (p: Vec2, deg: number, d: number): Vec2 => at(p.x + d * Math.cos(rad(deg)), p.y - d * Math.sin(rad(deg)));
/** The direction from a to b in the same screen degrees. */
export const heading = (a: Vec2, b: Vec2): number => (Math.atan2(a.y - b.y, b.x - a.x) * 180) / Math.PI;
const n = (v: number): number => Math.round(v * 100) / 100;

export function Fig({ h, label, children }: { h: number; label: string; children: ReactNode }) {
  return (
    <svg className="fig" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** A painted picture inside a drawing. Its height follows from the file's own shape, `ratio` being width over height. */
export function Pic({ src, x = 0, y = 0, w = W, ratio, opacity }: { src: string; x?: number; y?: number; w?: number; ratio: number; opacity?: number }) {
  return <image href={src} x={x} y={y} width={w} height={n(w / ratio)} opacity={opacity} />;
}

/** A label with a thin line to the thing it names. */
export function Note({ from, to, children, ...text }: { from: Vec2; to: Vec2 } & TextProps) {
  return (
    <>
      <L pts={[from, to]} color={INK.dim} width={1.2} />
      <T {...text}>{children}</T>
    </>
  );
}

interface TextProps {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  bold?: boolean;
}

/** One line of text, or several when given an array. */
export function T({ x, y, children, size = 12, anchor = 'middle', color = INK.text, bold }: TextProps) {
  const lines = Array.isArray(children) && children.every((c) => typeof c === 'string') ? children : [children];
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={color} fontWeight={bold ? 700 : 500}>
      {lines.length === 1
        ? lines[0]
        : lines.map((line, i) => (
            <tspan key={i} x={x} dy={i === 0 ? 0 : size * 1.25}>
              {line}
            </tspan>
          ))}
    </text>
  );
}

interface LineProps {
  pts: Vec2[];
  color?: string;
  width?: number;
  dash?: string;
  arrow?: boolean;
  opacity?: number;
}

/** A line through points, with an arrowhead at the end if asked. */
export function L({ pts, color = INK.text, width = 2, dash, arrow, opacity }: LineProps) {
  const end = pts[pts.length - 1];
  const head = 4 + width * 2;
  let i = pts.length - 2;
  while (i > 0 && Math.hypot(end.x - pts[i].x, end.y - pts[i].y) < head) i--;
  const deg = heading(pts[i], end);
  const neck = polar(end, deg + 180, head * 0.8);
  const line = arrow ? [...pts.slice(0, i + 1), neck] : pts;
  const corner = (turn: number) => polar(end, deg + 180 + turn, head);
  return (
    <g opacity={opacity}>
      <polyline
        points={line.map((p) => `${n(p.x)},${n(p.y)}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
        strokeLinejoin="round"
        strokeLinecap={dash ? 'butt' : 'round'}
      />
      {arrow && (
        <polygon points={[end, corner(27), corner(-27)].map((p) => `${n(p.x)},${n(p.y)}`).join(' ')} fill={color} />
      )}
    </g>
  );
}

interface BallProps {
  p: Vec2;
  r?: number;
  id?: string;
  opacity?: number;
}

export function B({ p, r = 9, id = 'cue', opacity }: BallProps) {
  const color = BALL_COLORS[id];
  const stripe = isStripe(id);
  return (
    <g opacity={opacity}>
      <circle cx={n(p.x)} cy={n(p.y)} r={r} fill={stripe ? BALL_COLORS.cue : color} />
      {stripe && (
        <path
          d={`M${n(p.x - r * 0.8)} ${n(p.y - r * 0.6)}H${n(p.x + r * 0.8)}A${r} ${r} 0 0 1 ${n(p.x + r * 0.8)} ${n(p.y + r * 0.6)}H${n(p.x - r * 0.8)}A${r} ${r} 0 0 1 ${n(p.x - r * 0.8)} ${n(p.y - r * 0.6)}Z`}
          fill={color}
        />
      )}
      {id !== 'cue' && r >= (id.length > 1 ? 10 : 7) && (
        <>
          <circle cx={n(p.x)} cy={n(p.y)} r={r * 0.55} fill={BALL_COLORS.cue} />
          <text x={n(p.x)} y={n(p.y + r * 0.31)} fontSize={r * 0.88} textAnchor="middle" fontWeight={700} fill="#161616">
            {id}
          </text>
        </>
      )}
    </g>
  );
}

/** Where a ball will be, or was. */
export function Ghost({ p, r = 9, color = INK.text }: { p: Vec2; r?: number; color?: string }) {
  return <circle cx={n(p.x)} cy={n(p.y)} r={r - 0.6} fill="none" stroke={color} strokeWidth={1.3} strokeDasharray="3 2.4" />;
}

/** A cue seen from above or from the side. `deg` is the way it points. */
export function Cue({ tip, deg, len, w = 7 }: { tip: Vec2; deg: number; len: number; w?: number }) {
  const butt = polar(tip, deg + 180, len);
  const cap = polar(tip, deg + 180, Math.min(5, len));
  const side = (p: Vec2, half: number) => [polar(p, deg + 90, half), polar(p, deg - 90, half)];
  const [a, b] = side(tip, w * 0.3);
  const [c, d] = side(butt, w * 0.5);
  const [e, f] = side(cap, w * 0.31);
  const poly = (pts: Vec2[]) => pts.map((p) => `${n(p.x)},${n(p.y)}`).join(' ');
  return (
    <g>
      <polygon points={poly([a, c, d, b])} fill={INK.wood} />
      <polygon points={poly([a, e, f, b])} fill={INK.tip} />
    </g>
  );
}

/** An angle marked at `p` from one direction to another, in screen degrees. */
export function Arc({ p, r, from, to, color = INK.text }: { p: Vec2; r: number; from: number; to: number; color?: string }) {
  const a = polar(p, from, r);
  const b = polar(p, to, r);
  return (
    <path
      d={`M${n(a.x)} ${n(a.y)}A${r} ${r} 0 0 ${to > from ? 0 : 1} ${n(b.x)} ${n(b.y)}`}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
    />
  );
}

/** A small square marking 90° at `p`. */
export function Square({ p, deg, size = 9 }: { p: Vec2; deg: number; size?: number }) {
  const a = polar(p, deg, size);
  const c = polar(p, deg + 90, size);
  const b = at(a.x + c.x - p.x, a.y + c.y - p.y);
  return <L pts={[a, b, c]} width={1.4} />;
}

export function Tick({ p, good }: { p: Vec2; good: boolean }) {
  return (
    <g transform={`translate(${p.x} ${p.y})`} stroke={good ? INK.good : INK.bad} strokeWidth={2.4} strokeLinecap="round" fill="none">
      {good ? <path d="M-5 0L-1.5 4L5.5 -4.5" /> : <path d="M-4 -4L4 4M4 -4L-4 4" />}
    </g>
  );
}

/** A numbered step marker. */
export function Step({ p, k }: { p: Vec2; k: number }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={8.5} fill={INK.text} />
      <text x={p.x} y={p.y + 4.2} fontSize={12} textAnchor="middle" fontWeight={700} fill="#161616">
        {k}
      </text>
    </g>
  );
}

export function Felt({ x = 0, y = 0, w = W, h }: { x?: number; y?: number; w?: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={8} fill={INK.felt} />;
}

/** Part of the table, in inches with y up the table, as the engine counts. */
export interface Win {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The whole table with its rails. */
export const WHOLE: Win = { x: -5.4, y: -5.4, w: 110.8, h: 60.8 };

export type Place = (v: Vec2) => Vec2;

interface TableProps {
  win?: Win;
  x?: number;
  y?: number;
  w?: number;
  /** Gets the mapping from table inches to this drawing, and the size of an inch. */
  children?: (place: Place, inch: number) => ReactNode;
}

/** The height a table drawing takes up. */
export const tableHeight = (w = W, win: Win = WHOLE): number => (w * win.h) / win.w;

/** A true-to-scale piece of the table, clipped to its window. */
export function Table({ win = WHOLE, x = 0, y = 0, w = W, children }: TableProps) {
  const inch = w / win.w;
  const h = tableHeight(w, win);
  const place: Place = (v) => at((v.x - win.x) * inch, (win.y + win.h - v.y) * inch);
  const box = (x0: number, y0: number, x1: number, y1: number) => {
    const a = place(at(x0, y1));
    return { x: a.x, y: a.y, width: (x1 - x0) * inch, height: (y1 - y0) * inch };
  };
  const marks = [
    ...[1, 2, 3, 5, 6, 7].flatMap((k) => [at((k * TABLE.W) / 8, -SIGHT_OFFSET), at((k * TABLE.W) / 8, TABLE.H + SIGHT_OFFSET)]),
    ...[1, 2, 3].flatMap((k) => [at(-SIGHT_OFFSET, (k * TABLE.H) / 4), at(TABLE.W + SIGHT_OFFSET, (k * TABLE.H) / 4)]),
  ];
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${n(w)} ${n(h)}`}>
      <rect {...box(-5.4, -5.4, TABLE.W + 5.4, TABLE.H + 5.4)} fill={FELT.wood} rx={3} />
      <rect {...box(-2, -2, TABLE.W + 2, TABLE.H + 2)} fill={FELT.cushion} />
      <rect {...box(0, 0, TABLE.W, TABLE.H)} fill={FELT.cloth} />
      {marks.map((m) => {
        const p = place(m);
        const s = Math.max(1.5, 0.6 * inch);
        return <path key={`${m.x} ${m.y}`} d={`M${n(p.x)} ${n(p.y - s)}l${n(s)} ${n(s)}l${n(-s)} ${n(s)}l${n(-s)} ${n(-s)}z`} fill={FELT.diamond} />;
      })}
      {POCKETS.map((p) => {
        const c = place(at(p.x + (p.x === 0 ? -0.5 : p.x === TABLE.W ? 0.5 : 0), p.y + (p.y === 0 ? -1 : 1) * (p.x === TABLE.W / 2 ? 1.8 : 0.5)));
        return <circle key={p.id} cx={n(c.x)} cy={n(c.y)} r={n(2.6 * inch)} fill={FELT.pocket} />;
      })}
      {children?.(place, inch)}
    </svg>
  );
}

/** True ball size for a table drawing, but never too small to see. */
export const ballSize = (inch: number, least = 4): number => Math.max(least, BALL_R * inch);
