// Spin, explained simply. Where the cue ball goes.
import { useState } from 'react';
import { BALL_R, pocketAimPoint } from '../../engine/constants';
import { advanceCloth, resolveCushion, type MovingBall } from '../../engine/physics';
import { getShot } from '../../engine/shots';
import type { Vec2 } from '../../engine/types';
import handV from '../../assets/figures/hand-v.webp';
import { Arc, at, B, ballSize, Cue, Felt, Fig, Ghost, heading, INK, L, Pic, polar, Square, Step, T, Table, Tick, type Win } from './kit';
import { afterHit, play, trim } from './paths';

export function TipMap() {
  const c = at(170, 116);
  const r = 88;
  const spot = (x: number, y: number) => <circle cx={c.x + x} cy={c.y + y} r={7} fill={INK.chalk} />;
  return (
    <Fig h={234} label="The face of the cue ball: high gives follow, low gives draw, left and right give english. Stay inside the ring halfway to the edge">
      <circle cx={c.x} cy={c.y} r={r} fill="#f4f1e8" />
      <path
        fillRule="evenodd"
        fill={INK.bad}
        opacity={0.5}
        d={`M${c.x - r} ${c.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${c.x - r / 2} ${c.y}a${r / 2} ${r / 2} 0 1 0 ${r} 0a${r / 2} ${r / 2} 0 1 0 ${-r} 0Z`}
      />
      <circle cx={c.x} cy={c.y} r={r / 2} fill="none" stroke="#a02a22" strokeWidth={2} strokeDasharray="5 3" />
      {spot(0, -30)}
      {spot(0, 30)}
      {spot(-30, 0)}
      {spot(30, 0)}
      {spot(0, 0)}
      <T x={c.x} y={c.y - 58} color="#5c120c" bold>Miscue zone</T>
      <T x={c.x} y={c.y + 68} color="#5c120c" bold>Tip slips off</T>
      <T x={c.x} y={18} bold>Follow (topspin)</T>
      <T x={c.x} y={226} bold>Draw (backspin)</T>
      <T x={76} y={c.y - 4} anchor="end" bold>{['Left', 'english']}</T>
      <T x={264} y={c.y - 4} anchor="start" bold>{['Right', 'english']}</T>
    </Fig>
  );
}

const MPH = 17.6;

export interface Roll {
  /** Inches travelled. */
  d: number;
  /** Spin as a share of natural roll: -1 backspin, 0 sliding, 1 rolling. */
  spin: number;
}

/** How the cloth changes a cue ball's spin as it travels. `low` is the tip's height as a share of the miscue limit. */
export function rollOut(mph: number, height: number, length = 75): Roll[] {
  const v = mph * MPH;
  const ball: MovingBall = { id: 'cue', x: 0, y: 0, pocketed: false, vx: v, vy: 0, wx: 0, wy: (1.25 * height * v) / BALL_R, wz: 0 };
  const out: Roll[] = [];
  while (out.length < 4000) {
    out.push({ d: ball.x, spin: (ball.wy * BALL_R) / Math.max(ball.vx, 1e-6) });
    if (ball.x > length || ball.vx < 1) break;
    advanceCloth(ball, 0.004);
  }
  return out;
}

/** Where the backspin has just run out, and where the ball is fully rolling. */
export function changes(rolls: Roll[]): { slide: number; roll: number } {
  const end = rolls[rolls.length - 1].d;
  return { slide: rolls.find((q) => q.spin >= 0)?.d ?? end, roll: rolls.find((q) => q.spin > 0.98)?.d ?? end };
}

const SPAN = 75;
const across = (d: number) => 14 + (Math.min(d, SPAN) / SPAN) * 312;

/** A side view of the ball: a mark on its face and an arrow for the way it turns. */
function Turning({ x, y, spin }: { x: number; y: number; spin: number }) {
  const r = 13;
  const c = at(x, y);
  const near = Math.abs(spin) < 0.12;
  const size = Math.min(1, Math.abs(spin));
  const from = 90 + 70 * size;
  const to = 90 - 70 * size;
  const arc = (a: number, b: number) => Array.from({ length: 9 }, (_, i) => polar(c, a + ((b - a) * i) / 8, r + 5));
  const color = near ? INK.text : spin < 0 ? INK.bad : INK.good;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#f4f1e8" />
      {near ? <L pts={[at(x - 7, y), at(x + 8, y)]} arrow color="#555" width={1.6} /> : <L pts={spin < 0 ? arc(to, from) : arc(from, to)} arrow color={color} width={2} />}
    </g>
  );
}

function Track({ y, mph, height }: { y: number; mph: number; height: number }) {
  const rolls = rollOut(mph, height);
  const { slide, roll } = changes(rolls);
  const end = Math.min(SPAN, rolls[rolls.length - 1].d);
  const band = (a: number, b: number, color: string) =>
    b > a && <rect x={across(a)} y={y + 20} width={across(b) - across(a)} height={9} fill={color} />;
  const spots = [2, 15, 29, 43, 57, 71].filter((d) => d < end);
  return (
    <g>
      <rect x={14} y={y + 15} width={312} height={5} fill={INK.felt} />
      {spots.map((d) => (
        <Turning key={d} x={across(d)} y={y + 2} spin={rolls.find((q) => q.d >= d)?.spin ?? 1} />
      ))}
      {band(0, Math.min(slide, SPAN), INK.bad)}
      {band(slide, Math.min(roll, SPAN), '#f4f1e8')}
      {band(roll, end, INK.good)}
      {slide > 1 && slide < SPAN && (
        <>
          <L pts={[at(across(slide), y + 14), at(across(slide), y + 40)]} color={INK.object} width={2} />
          <T x={Math.max(70, Math.min(270, across(slide)))} y={y + 53} size={11.5} color={INK.object}>Stop shot works here</T>
        </>
      )}
    </g>
  );
}

function RollKey({ y }: { y: number }) {
  const items: [string, string, number][] = [
    [INK.bad, 'Backspin', 14],
    ['#f4f1e8', 'Starting to roll', 104],
    [INK.good, 'Rolling', 230],
  ];
  return (
    <g>
      {items.map(([color, name, x]) => (
        <g key={name}>
          <rect x={x} y={y - 9} width={10} height={10} rx={2} fill={color} />
          <T x={x + 15} y={y} anchor="start" size={11.5}>{name}</T>
        </g>
      ))}
    </g>
  );
}

export function SpinFades() {
  return (
    <Fig h={218} label="The same low hit at two speeds. The soft one loses its backspin and is rolling after a short way. The firm one keeps its backspin much farther">
      <T x={14} y={14} anchor="start" bold>Soft, low hit</T>
      <Track y={42} mph={3} height={-0.6} />
      <T x={14} y={116} anchor="start" bold>Firm, same low hit</T>
      <Track y={144} mph={6} height={-0.6} />
      <RollKey y={213} />
    </Fig>
  );
}

const SPEEDS: [string, number][] = [['Soft', 3], ['Medium', 5], ['Firm', 7]];
const HEIGHTS: [string, number][] = [['Low', -0.8], ['Just below', -0.4], ['Center', 0], ['High', 0.6]];

/** Choose a speed and a tip height, and see where the cue ball slides and where it rolls. */
export function SpinExplorer() {
  const [mph, setMph] = useState(5);
  const [height, setHeight] = useState(-0.4);
  const { slide, roll } = changes(rollOut(mph, height, 200));
  const say = (d: number) => {
    if (d >= SPAN) return 'more than 6 feet';
    return d < 33 ? `about ${Math.max(5, Math.round(d / 5) * 5)} inches` : `about ${Math.round(d / 12)} feet`;
  };
  const words =
    height > 0
      ? `Topspin turns to roll after ${say(roll)}.`
      : height === 0
        ? `Slides at first. Rolling after ${say(roll)}.`
        : `Backspin lasts ${say(slide)}. Rolling after ${say(roll)}.`;
  const picks = (name: string, list: [string, number][], value: number, set: (v: number) => void) => (
    <div className="fig-picks" role="group" aria-label={name}>
      <span>{name}</span>
      {list.map(([label, v]) => (
        <button key={label} type="button" className="btn" aria-pressed={v === value} onClick={() => set(v)}>
          {label}
        </button>
      ))}
    </div>
  );
  return (
    <div className="fig-try">
      <Fig h={146} label={words}>
        <Track y={28} mph={mph} height={height} />
        <T x={170} y={102} bold>{words.split('. ').map((part, i, all) => (i < all.length - 1 ? `${part}.` : part))}</T>
        <RollKey y={140} />
      </Fig>
      {picks('Speed', SPEEDS, mph, setMph)}
      {picks('Tip height', HEIGHTS, height, setHeight)}
    </div>
  );
}

/** Where the cue ball ends up, in inches from its start, on a straight shot with the balls 25 inches apart. */
export function straightEnd(mph: number, sy: number): number {
  const pocket = pocketAimPoint('TR');
  const slope = Math.atan2(1, 2);
  const back = (d: number) => at(pocket.x - d * Math.cos(slope), pocket.y - d * Math.sin(slope));
  const start = back(75);
  const g = play({ balls: [{ id: 'cue', ...start }, { id: '1', ...back(50) }], aim: { kind: 'angle', angle: slope }, mph, spin: { sx: 0, sy } });
  const end = g.paths.cue[g.paths.cue.length - 1];
  return (end.x - start.x) * Math.cos(slope) + (end.y - start.y) * Math.sin(slope);
}

export function StopFollowDraw() {
  const rows: [string, number, number, string][] = [
    ['Follow', 0.6, 3, 'rolls on'],
    ['Stop', -0.51, 5, 'stays there'],
    ['Draw', -0.9, 5, 'comes back'],
  ];
  const win: Win = { x: 20, y: 20.6, w: 58, h: 8.8 };
  return (
    <Fig h={204} label="Three straight shots: with follow the cue ball rolls on, with a stop shot it stays where it hit, with draw it comes back">
      {rows.map(([name, sy, mph, words], i) => {
        const end = at(25 + straightEnd(mph, sy), 25);
        return (
          <g key={name}>
            <T x={0} y={i * 69 + 12} anchor="start" bold>{name}</T>
            <T x={58} y={i * 69 + 12} anchor="start">{`Cue ball ${words}`}</T>
            <Table win={win} y={i * 69 + 17} w={340}>
              {(p, inch) => {
                const r = ballSize(inch);
                const y = p(at(0, 25)).y;
                const hit = p(at(50 - 2 * BALL_R, 25)).x;
                const stop = p(end).x;
                return (
                  <>
                    <L pts={[at(p(at(25, 0)).x + r, y), at(hit - r, y)]} color={INK.cue} dash="5 4" width={1.5} />
                    <Ghost p={p(at(25, 25))} r={r} />
                    <L pts={[at(p(at(50, 0)).x + r + 2, y), at(332, y)]} color={INK.object} arrow width={1.8} />
                    {Math.abs(stop - hit) > 8 && <L pts={[at(hit, y + 13), at(stop, y + 13)]} color={INK.cue} arrow width={2.4} />}
                    <B p={p(at(50, 25))} r={r} id="1" />
                    <Ghost p={at(hit, y)} r={r} />
                    <B p={at(stop, y)} r={r} />
                  </>
                );
              }}
            </Table>
          </g>
        );
      })}
    </Fig>
  );
}

/** Which way a sliding cue ball leaves the top rail, in degrees from straight back. `side` is left (-) or right (+) english. */
export function rebound(side: number, inDeg = 35): number {
  const v = 70;
  const a = (inDeg * Math.PI) / 180;
  const ball: MovingBall = { id: 'cue', x: 0, y: 0, pocketed: false, vx: v * Math.sin(a), vy: v * Math.cos(a), wx: 0, wy: 0, wz: (side * 1.25 * v) / BALL_R };
  resolveCushion(ball, { x: 0, y: -1 });
  return (Math.atan2(ball.vx, -ball.vy) * 180) / Math.PI;
}

export function RailEnglish() {
  const hit = at(134, 36);
  const outs: [string, number, string, number][] = [
    ['Reverse', -0.6, INK.bad, 128],
    ['None', 0, INK.text, 142],
    ['Running', 0.6, INK.good, 156],
  ];
  return (
    <Fig h={208} label="A cue ball coming off the rail: running english sends it off wider, reverse english straighter, compared with no english">
      <Felt h={208} />
      <rect width={340} height={26} rx={6} fill="#256b44" />
      <L pts={[polar(hit, 235, 172), hit]} color={INK.cue} />
      <L pts={[hit, at(hit.x, 176)]} dash="3 4" width={1.2} />
      {outs.map(([name, side, color, len]) => {
        const end = polar(hit, 270 + rebound(side), len);
        return (
          <g key={name}>
            <L pts={[hit, end]} color={color} arrow width={2.6} />
            <T x={end.x + (name === 'Reverse' ? -16 : 6)} y={end.y + (name === 'Reverse' ? 16 : 14)} color={color} bold anchor={name === 'Running' ? 'start' : 'middle'}>{name}</T>
          </g>
        );
      })}
      <B p={polar(hit, 235, 120)} r={12} />
      <B p={hit} r={10} />
      <L pts={[8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => polar(hit, 60 + i * 11, 16)).reverse()} color={INK.good} arrow width={2} />
      <T x={332} y={62} anchor="end" size={11.5}>{['Moving right, running', 'english is right english']}</T>
    </Fig>
  );
}

export function SquirtSwerve() {
  const cue = at(56, 96);
  const curve = Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    return at(cue.x + 14 + t * 256, cue.y - 62 * t + 74 * t * t);
  });
  return (
    <Fig h={186} label="With right english the cue ball starts to the left of the aim line. If the cue is tilted, it then curves back to the right. Drawn larger than life">
      <Felt h={186} />
      <L pts={[cue, at(330, cue.y)]} dash="6 4" width={1.5} />
      <L pts={curve} color={INK.cue} arrow width={2.6} />
      <Cue tip={at(42, 102)} deg={0} len={42} w={8} />
      <B p={cue} r={14} />
      <T x={330} y={62} anchor="end">Dashed: where the cue points</T>
      <T x={96} y={40} anchor="middle" color={INK.cue} bold>Squirt</T>
      <T x={96} y={55} anchor="middle" size={11.5}>starts left</T>
      <T x={250} y={138} anchor="middle" color={INK.cue} bold>Swerve</T>
      <T x={250} y={153} anchor="middle" size={11.5}>curves back right</T>
      <T x={10} y={132} anchor="start" size={11.5}>Tip right of center</T>
      <T x={10} y={178} anchor="start" size={11.5}>Seen from above, drawn larger than life</T>
    </Fig>
  );
}

/** How far friction turns the object ball from the line of centers on a 30° cut to the left. Minus is toward the cue ball's line. */
export function throwFor(side: number): number {
  const cut = Math.PI / 6;
  const ball = { x: 50, y: 25 };
  const ghost = { x: ball.x - 2 * BALL_R * Math.cos(cut), y: ball.y - 2 * BALL_R * Math.sin(cut) };
  const g = play({ balls: [{ id: 'cue', x: ghost.x - 12, y: ghost.y }, { id: '1', ...ball }], aim: { kind: 'angle', angle: 0 }, mph: 2.5, spin: { sx: side, sy: -0.2 } });
  const p = g.paths['1'][5];
  return (Math.atan2(p.y - ball.y, p.x - ball.x) * 180) / Math.PI - 30;
}

export function ThrowEnglish() {
  const cases: [string, number, string[]][] = [
    ['No english', 0, ['Pulled full']],
    ['Outside', 0.33, ['Right amount:', 'no throw']],
    ['Inside', -0.3, ['Still pulled', 'full']],
  ];
  return (
    <Fig h={218} label="A cut to the left with three kinds of sidespin. With none, the object ball is pulled full. The right amount of outside english cancels that. Inside english does not">
      {cases.map(([name, side, words], i) => {
        const x = i * 116;
        const ball = at(x + 48, 78);
        const ghost = polar(ball, 300, 34);
        const bend = throwFor(side) * 7;
        const good = Math.abs(bend) < 3;
        return (
          <g key={name}>
            <Felt x={x} y={20} w={108} h={140} />
            <T x={x + 54} y={13} bold>{name}</T>
            <L pts={[at(ghost.x, 156), ghost]} color={INK.cue} />
            <L pts={[ball, polar(ball, 120, 58)]} dash="4 3" width={1.5} />
            <L pts={[ball, polar(ball, 120 + bend, 58)]} color={INK.object} arrow width={2.6} />
            <B p={ball} r={17} id="1" />
            <B p={ghost} r={17} />
            <circle cx={ghost.x + side * 20} cy={ghost.y + 13} r={3.6} fill={INK.chalk} />
            <Tick p={at(x + 94, 34)} good={good} />
            <T x={x + 54} y={176}>{words}</T>
          </g>
        );
      })}
      <T x={170} y={213} size={11.5} color={INK.dim}>Blue dot: tip, left or right. Angles drawn larger than life.</T>
    </Fig>
  );
}

// ---- Where the cue ball goes -----------------------------------------------------------------------------------------

const lesson = getShot('stun-run-through')!;
const cutShot = (mph: number, sy: number) => play({ balls: lesson.balls, aim: lesson.aimSpec, mph, spin: { sx: 0, sy } });

const stunShot = () => cutShot(6, -0.43);
const rollShot = () => cutShot(3.5, 0.8);
const drawShot = () => cutShot(7, -0.95);

const NEAR: Win = { x: 38, y: 10, w: 46, h: 39 };

export function ThreePaths() {
  const all: [string, Vec2[], string, Vec2][] = [
    ['Draw', afterHit(drawShot(), 23), INK.bad, at(-10, 4)],
    ['Stun', afterHit(stunShot(), 25), INK.text, at(8, 6)],
    ['Follow', afterHit(rollShot(), 27), INK.good, at(6, 14)],
  ];
  const stun = stunShot();
  const ob = lesson.balls[1];
  return (
    <Fig h={289} label="One cut played three ways: stun leaves along the tangent line, follow bends forward of it, draw bends back from it">
      <Table win={NEAR}>
        {(p, inch) => {
          const r = ballSize(inch);
          return (
            <>
              <L pts={[p(at(lesson.balls[0].x, lesson.balls[0].y)), p(stun.ghost!)]} color={INK.cue} />
              <L pts={trim(stun.paths['12'], 19).map(p)} color={INK.object} arrow />
              {all.map(([name, path, color, nudge]) => {
                const pts = path.map(p);
                const end = pts[pts.length - 1];
                return (
                  <g key={name}>
                    <L pts={pts} color={color} arrow width={3} />
                    <T x={end.x + nudge.x} y={end.y + nudge.y} color={color} bold anchor={nudge.x < 0 ? 'end' : 'start'}>{name}</T>
                  </g>
                );
              })}
              <B p={p(at(ob.x, ob.y))} r={r} id="12" />
              <B p={p(stun.ghost!)} r={r} />
              <T x={12} y={p(stun.ghost!).y - 14} anchor="start" color={INK.cue}>Cue ball in</T>
              <T x={184} y={274} color={INK.object}>To the pocket</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

const direction = (path: Vec2[], from: number, to: number) => {
  const a = path[Math.min(from, path.length - 1)];
  const b = path[Math.min(to, path.length - 1)];
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
};

/** The final angles behind the two rules, measured on the simulated shots. */
export function measured() {
  const stun = stunShot();
  const roll = rollShot();
  const line = (g: typeof stun) => (g.aimAngle * 180) / Math.PI;
  const settle = (g: typeof stun) => {
    const path = afterHit(g, 22);
    return direction(path, path.length - 8, path.length - 1);
  };
  return { stunFromObject: settle(stun) - direction(stun.paths['12'], 0, 8), rollFromAim: settle(roll) - line(roll) };
}

export function NinetyRule() {
  const g = stunShot();
  const ob = lesson.balls[1];
  return (
    <Fig h={289} label="Step 1, the ghost ball. Step 2, the object ball's path to the pocket. Step 3, a right angle from that path is the tangent line">
      <Table win={NEAR}>
        {(p, inch) => {
          const r = ballSize(inch);
          const G = p(g.ghost!);
          const deg = heading(G, p(at(ob.x, ob.y)));
          return (
            <>
              <L pts={[p(at(lesson.balls[0].x, lesson.balls[0].y)), G]} color={INK.cue} />
              <L pts={[G, polar(G, deg, 140)]} color={INK.object} arrow />
              <L pts={[G, polar(G, deg + 90, 175)]} color={INK.text} dash="7 4" arrow width={2.6} />
              <L pts={afterHit(g, 21).map(p)} color={INK.cue} width={2.6} arrow />
              <Square p={G} deg={deg} size={26} />
              <B p={p(at(ob.x, ob.y))} r={r} id="12" />
              <B p={G} r={r} />
              <Step p={at(G.x - 6, G.y + 24)} k={1} />
              <Step p={at(264, 236)} k={2} />
              <Step p={at(188, 84)} k={3} />
              <T x={G.x + 40} y={G.y - 22} anchor="start" bold>90°</T>
              <T x={204} y={58} anchor="end">Tangent line</T>
              <T x={336} y={78} anchor="end" color={INK.cue}>{['Real path:', 'very close']}</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

export function ThirtyRule() {
  const g = rollShot();
  const ob = lesson.balls[1];
  return (
    <Fig h={289} label="A V made with two fingers over the ghost ball: one finger points along the cue ball's line, the other shows the way a rolling cue ball goes, about 30 degrees away">
      <Table win={NEAR}>
        {(p, inch) => {
          const r = ballSize(inch);
          const G = p(g.ghost!);
          const deg = (g.aimAngle * 180) / Math.PI;
          const k = 0.156;
          const after = afterHit(g, 27).map(p);
          const [near, end] = after.slice(-2);
          const turned = heading(near, end);
          // The ball swings wide before it settles, so its last line meets the cue ball's line a little before the ghost ball.
          const back = Math.hypot(end.x - G.x, end.y - G.y) * Math.sin(((turned - heading(G, end)) * Math.PI) / 180) / Math.sin(((turned - deg) * Math.PI) / 180);
          const V = polar(G, deg, back);
          return (
            <>
              <g transform={`translate(${V.x} ${V.y}) rotate(${90 - deg - 14})`}>
                <Pic src={handV} x={-275 * k} y={-806 * k} w={580 * k} ratio={580 / 1229} opacity={0.9} />
              </g>
              <L pts={[p(at(lesson.balls[0].x, lesson.balls[0].y)), G]} color={INK.cue} />
              <L pts={[G, polar(G, deg, 190)]} dash="6 4" />
              <L pts={trim(g.paths['12'], 22).map(p)} color={INK.object} arrow width={1.8} />
              <L pts={after} color={INK.good} arrow width={3} />
              <Arc p={G} r={124} from={deg} to={deg + 32} />
              <B p={p(at(ob.x, ob.y))} r={r} id="12" />
              <B p={G} r={r} />
              <T x={polar(G, deg + 15, 146).x} y={polar(G, deg + 15, 146).y} bold>30°</T>
              <T x={336} y={G.y + 10} anchor="end">Cue ball’s line</T>
              <T x={270} y={76} anchor="end" color={INK.good}>Rolling cue ball</T>
              <T x={12} y={G.y - 78} anchor="start">{['Two fingers', 'over the', 'ghost ball']}</T>
              <L pts={[at(82, G.y - 62), at(G.x + 26, G.y - 22)]} color={INK.text} width={1.1} />
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

/** How far a rolling cue ball turns from its own line, for a cut angle in degrees. */
export function turnFor(cut: number): number {
  const a = (cut * Math.PI) / 180;
  return (Math.atan2(Math.sin(a) * Math.cos(a), Math.sin(a) ** 2 + 0.4) * 180) / Math.PI;
}

export function TurnChart() {
  const x = (cut: number) => 40 + (cut / 90) * 286;
  const y = (turn: number) => 158 - (turn / 40) * 128;
  const curve = Array.from({ length: 46 }, (_, i) => at(x(i * 2), y(turnFor(i * 2))));
  const a = x(14.5);
  const b = x(48.6);
  return (
    <Fig h={214} label="How much a rolling cue ball turns for each hit: close to 30 degrees from three-quarter ball to quarter ball, less for fuller and thinner hits">
      <rect x={a} y={22} width={b - a} height={136} fill={INK.good} opacity={0.16} />
      {[0, 10, 20, 30, 40].map((v) => (
        <g key={v}>
          <L pts={[at(40, y(v)), at(326, y(v))]} width={v === 30 ? 1.6 : 0.6} color={v === 30 ? INK.good : INK.dim} dash={v === 30 ? '5 4' : undefined} />
          <T x={34} y={y(v) + 4} anchor="end" size={11.5} color={v === 30 ? INK.good : INK.dim}>{`${v}°`}</T>
        </g>
      ))}
      <L pts={curve} color={INK.cue} width={3} />
      <circle cx={x(30)} cy={y(turnFor(30))} r={4.5} fill={INK.object} />
      <T x={x(30)} y={y(turnFor(30)) - 9} color={INK.object} size={11.5}>Half ball: 34°</T>
      <T x={0} y={12} anchor="start" size={11.5} color={INK.dim}>How far the cue ball turns</T>
      <T x={(a + b) / 2} y={112} color={INK.good}>{['Rule', 'works here']}</T>
      <T x={40} y={176} size={11.5}>Full</T>
      <T x={a} y={176} size={11.5}>¾ ball</T>
      <T x={x(30)} y={176} size={11.5}>½ ball</T>
      <T x={b} y={176} size={11.5}>¼ ball</T>
      <T x={326} y={176} size={11.5} anchor="end">Barely touching</T>
      <T x={183} y={202} size={11.5} color={INK.dim}>How much of the ball you hit</T>
    </Fig>
  );
}

export function SpeedShift() {
  const speeds: [string, number, string][] = [['Soft', 3, INK.good], ['Medium', 5, INK.text], ['Firm', 8, INK.bad]];
  const ob = lesson.balls[1];
  return (
    <Fig h={311} label="The same rolling hit at three speeds. The firmer the shot, the farther the cue ball runs along the tangent line before it bends forward">
      <Table win={NEAR}>
        {(p, inch) => {
          const r = ballSize(inch);
          const g = cutShot(5, 0.8);
          const G = p(g.ghost!);
          return (
            <>
              <L pts={[G, polar(G, heading(G, p(at(ob.x, ob.y))) + 90, 170)]} dash="6 4" width={1.3} />
              <L pts={[p(at(lesson.balls[0].x, lesson.balls[0].y)), G]} color={INK.cue} />
              {speeds.map(([name, mph, color]) => (
                <L key={name} pts={afterHit(cutShot(mph, 0.8), 27).map(p)} color={color} arrow width={2.8} />
              ))}
              <B p={p(at(ob.x, ob.y))} r={r} id="12" />
              <B p={G} r={r} />
              <T x={206} y={74} anchor="end">Tangent line</T>
            </>
          );
        }}
      </Table>
      {speeds.map(([name, , color], i) => (
        <g key={name}>
          <L pts={[at(46 + i * 96, 302), at(66 + i * 96, 302)]} color={color} width={3} />
          <T x={72 + i * 96} y={306} anchor="start">{name}</T>
        </g>
      ))}
    </Fig>
  );
}

/** The same cut rolling and sliding. */
export function scratchShots() {
  const shot = getShot('cut-30')!;
  const run = (mph: number, sy: number) => play({ balls: shot.balls, aim: shot.aimSpec, mph, spin: { sx: 0, sy } });
  return { shot, roll: run(3.5, 0.8), stun: run(6, -0.55) };
}

export function ScratchCheck() {
  const { shot, roll, stun } = scratchShots();
  const [cue, ob] = shot.balls;
  return (
    <Fig h={188} label="A cut played two ways. Rolling, the cue ball runs into the corner pocket and scratches. Sliding, it goes to the rail and stays on the table">
      <Table>
        {(p, inch) => {
          const r = ballSize(inch, 5.5);
          return (
            <>
              <L pts={[p(at(cue.x, cue.y)), p(roll.ghost!)]} color={INK.cue} />
              <L pts={trim(roll.paths['5'], 52).map(p)} color={INK.object} arrow width={1.6} />
              <L pts={afterHit(roll).map(p)} color={INK.bad} arrow width={2.6} />
              <L pts={afterHit(stun, 34).map(p)} color={INK.good} arrow width={2.6} />
              <B p={p(at(cue.x, cue.y))} r={r} />
              <B p={p(at(ob.x, ob.y))} r={r} id="5" />
              <T x={318} y={78} anchor="end" color={INK.bad} bold>Rolling: scratch</T>
              <T x={176} y={46} anchor="end" color={INK.good} bold>Sliding: safe</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}
