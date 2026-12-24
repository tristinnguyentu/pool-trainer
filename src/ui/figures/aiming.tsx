// Aiming basics.
import { useState } from 'react';
import { pocketAimPoint } from '../../engine/constants';
import { ghostBallPos } from '../../engine/physics';
import type { Vec2 } from '../../engine/types';
import { Arc, at, B, ballSize, Felt, Fig, Ghost, heading, INK, L, polar, rad, Step, T, Table, Tick, W } from './kit';

export function GhostSteps() {
  const ball = at(84, 37);
  const pocket = pocketAimPoint('TR');
  const ghost = ghostBallPos(ball, pocket);
  const cue = at(69, 27);
  return (
    <Fig h={260} label="Step 1, a line from the pocket through the object ball. Step 2, the ghost ball on that line, touching the object ball. Step 3, the cue ball sent to the center of the ghost ball">
      <Table win={{ x: 64.5, y: 23, w: 40.5, h: 31 }}>
        {(p, inch) => {
          const r = ballSize(inch, 8);
          const spot = polar(p(ball), heading(p(ball), p(ghost)), r * 2);
          return (
            <>
              <L pts={[polar(p(ball), heading(p(pocket), p(ball)), 78), p(pocket)]} dash="6 4" color={INK.object} />
              <L pts={[p(cue), spot]} color={INK.cue} arrow />
              <Ghost p={spot} r={r} />
              <circle cx={spot.x} cy={spot.y} r={2} fill={INK.text} />
              <B p={p(ball)} r={r} id="1" />
              <B p={p(cue)} r={r} />
              <Step p={at(246, 92)} k={1} />
              <Step p={at(spot.x - 14, spot.y - 22)} k={2} />
              <Step p={at(84, 186)} k={3} />
              <T x={spot.x + 14} y={spot.y + 26} anchor="start">Ghost ball</T>
              <T x={p(cue).x + 18} y={p(cue).y + 6} anchor="start">Cue ball</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

/** Where a ball rolling straight up at `x` first touches a ball of radius r at `ball`. */
function touch(from: Vec2, toward: Vec2, ball: Vec2, r: number): Vec2 {
  const d = Math.hypot(toward.x - from.x, toward.y - from.y);
  const u = at((toward.x - from.x) / d, (toward.y - from.y) / d);
  const along = (ball.x - from.x) * u.x + (ball.y - from.y) * u.y;
  const off = Math.hypot(from.x + u.x * along - ball.x, from.y + u.y * along - ball.y);
  const go = along - Math.sqrt(4 * r * r - off * off);
  return at(from.x + u.x * go, from.y + u.y * go);
}

export function ContactPoint() {
  const r = 24;
  const side = (x: number, good: boolean) => {
    const ball = at(x + 72, 74);
    const pocketDeg = 48;
    const point = polar(ball, pocketDeg + 180, r);
    const ghost = polar(ball, pocketDeg + 180, 2 * r);
    const cue = at(x + 52, 226);
    const target = good ? ghost : point;
    const hit = touch(cue, target, ball, r);
    const went = heading(hit, ball);
    return (
      <g>
        <Felt x={x} y={22} w={164} h={232} />
        <T x={x + 82} y={14} bold color={good ? INK.good : INK.bad}>{good ? 'Aim at the ghost ball' : 'Aim at the contact point'}</T>
        <L pts={[ball, polar(ball, pocketDeg, 66)]} dash="5 4" color={INK.text} />
        <L pts={[cue, target]} color={INK.cue} />
        <Ghost p={hit} r={r} />
        <B p={ball} r={r} id="1" />
        <L pts={[polar(ball, went, r + 2), polar(ball, went, r + 28)]} color={INK.object} width={3} arrow />
        <circle cx={point.x} cy={point.y} r={4} fill={INK.bad} />
        {good && <circle cx={ghost.x} cy={ghost.y} r={3} fill={INK.cue} />}
        <B p={cue} r={r} />
        <Tick p={at(x + 146, 238)} good={good} />
        <T x={x + 88} y={204} anchor="start" size={11.5}>{good ? ['On line'] : ['Too full: goes', 'left of the line']}</T>
      </g>
    );
  };
  return (
    <Fig h={256} label="Aiming the cue ball's center at the contact point hits the object ball too full. Aiming at the ghost ball's center sends it to the pocket">
      {side(0, false)}
      {side(176, true)}
    </Fig>
  );
}

export const HITS: { name: string; fullness: number }[] = [
  { name: 'Full', fullness: 1 },
  { name: '¾ ball', fullness: 0.75 },
  { name: '½ ball', fullness: 0.5 },
  { name: '¼ ball', fullness: 0.25 },
  { name: '⅛ ball', fullness: 0.125 },
];

/** The cut angle that covers this share of the object ball. */
export const cutFor = (fullness: number): number => (Math.asin(1 - fullness) * 180) / Math.PI;

/** The cue ball covering part of the object ball, as you see it along the aim line. */
function Overlap({ x, y, r, fullness }: { x: number; y: number; r: number; fullness: number }) {
  const cx = x + 2 * r * (1 - fullness);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={INK.object} />
      <circle cx={cx} cy={y} r={r} fill="#f4f1e8" opacity={0.62} />
      <circle cx={cx} cy={y} r={r} fill="none" stroke="#f4f1e8" strokeWidth={1.4} />
      <line x1={cx} x2={cx} y1={y - r - 7} y2={y + r + 7} stroke={INK.text} strokeWidth={1.4} strokeDasharray="3 2" />
    </g>
  );
}

export function FullnessStrip() {
  const r = 14;
  return (
    <Fig h={124} label="Five hits as you see them down the aim line: full, three-quarter, half, quarter and eighth ball">
      <Felt h={62} />
      {HITS.map(({ name, fullness }, i) => {
        const mid = 34 + i * 68;
        return (
          <g key={name}>
            <Overlap x={mid - r * (1 - fullness)} y={31} r={r} fullness={fullness} />
            <T x={mid} y={80} bold>{name}</T>
            <T x={mid} y={96}>{fullness === 1 ? 'straight' : `${Math.round(cutFor(fullness))}° cut`}</T>
          </g>
        );
      })}
      <T x={170} y={118} size={11.5} color={INK.dim}>Yellow: object ball. White: cue ball. Dashed: your aim line.</T>
    </Fig>
  );
}

/** Try any cut: what you see from behind the cue ball, and the same hit from above. */
export function CutExplorer() {
  const [cut, setCut] = useState(30);
  const fullness = 1 - Math.sin(rad(cut));
  const r = 17;
  const ball = at(258, 82);
  const ghost = polar(ball, 270 + cut, 2 * r);
  const share = Math.round(fullness * 100);
  return (
    <div className="fig-try">
      <Fig h={204} label={`A ${cut} degree cut covers ${share} percent of the object ball`}>
        <Felt y={20} w={164} h={156} />
        <Felt x={176} y={20} w={164} h={156} />
        <T x={82} y={13} bold>What you see</T>
        <T x={258} y={13} bold>From above</T>
        <Overlap x={82 - 34 * (1 - fullness)} y={98} r={34} fullness={fullness} />
        <L pts={[at(ghost.x, 172), at(ghost.x, ghost.y + r)]} color={INK.cue} />
        <L pts={[at(ghost.x, ghost.y), at(ghost.x, 28)]} dash="4 4" width={1.3} />
        <L pts={[ball, polar(ball, 90 + cut, 58)]} color={INK.object} arrow width={2.6} />
        <B p={ball} r={r} id="1" />
        <B p={ghost} r={r} opacity={0.85} />
        {cut > 9 && <Arc p={ghost} r={62} from={90} to={90 + cut} />}
        <T x={170} y={196} bold>{`${cut}° cut: cover ${share}% of the ball`}</T>
      </Fig>
      <label className="fig-slider">
        <span>Straight</span>
        <input type="range" min={0} max={65} value={cut} aria-label="Cut angle" aria-valuetext={`${cut} degrees`} onChange={(e) => setCut(Number(e.target.value))} />
        <span>Thin</span>
      </label>
      <div className="fig-picks" role="group" aria-label="Named hits">
        {HITS.map((h) => {
          const deg = Math.round(cutFor(h.fullness));
          return (
            <button key={h.name} type="button" className="btn" aria-pressed={deg === cut} onClick={() => setCut(deg)}>
              {h.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThrowPicture() {
  const r = 26;
  const ball = at(190, 96);
  const ghost = polar(ball, 210, 2 * r);
  return (
    <Fig h={190} label="On a cut, friction drags the object ball off the line through the two centers, toward the way the cue ball is moving. The angle is drawn larger than life">
      <Felt h={190} />
      <L pts={[at(20, ghost.y), ghost]} color={INK.cue} arrow />
      <L pts={[ball, polar(ball, 30, 126)]} dash="5 4" />
      <L pts={[ball, polar(ball, 17, 126)]} color={INK.object} arrow width={3} />
      <B p={ghost} r={r} />
      <B p={ball} r={r} id="1" />
      <L pts={[polar(ball, 210, r), polar(polar(ball, 210, r), -60, 44)]} color="#ff5a4e" width={3} arrow />
      <T x={W - 8} y={18} anchor="end">Line you aimed for</T>
      <T x={W - 8} y={84} anchor="end" color={INK.object}>{['Where it', 'goes']}</T>
      <T x={250} y={160} color={INK.bad}>Friction drags it this way</T>
      <T x={14} y={ghost.y - 12} anchor="start" color={INK.cue}>Cue ball’s line</T>
      <T x={10} y={182} anchor="start" size={11.5}>Angle drawn larger than life</T>
    </Fig>
  );
}
