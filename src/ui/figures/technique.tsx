// Stance & posture, Grip & bridge, The stroke.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Vec2 } from '../../engine/types';
import arm from '../../assets/figures/arm.webp';
import bridgeClosed from '../../assets/figures/bridge-closed.webp';
import bridgeOpen from '../../assets/figures/bridge-open.webp';
import bridgeTop from '../../assets/figures/bridge-top.webp';
import grip from '../../assets/figures/grip.webp';
import face from '../../assets/figures/face.webp';
import handRail from '../../assets/figures/hand-rail.webp';
import player from '../../assets/figures/player.webp';
import shoe from '../../assets/figures/shoe.webp';
import stance from '../../assets/figures/stance.webp';
import { Arc, at, B, Cue, Felt, Fig, Ghost, heading, INK, L, Note, Pic, polar, Step, T, Tick } from './kit';

/** A shoe from above, 52 long, pointing up when `turn` is 0. */
function Shoe({ p, turn, left }: { p: Vec2; turn: number; left?: boolean }) {
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${turn}) scale(${left ? -1 : 1} 1)`}>
      <Pic src={shoe} x={-12.3} y={-26} w={24.6} ratio={240 / 508} />
    </g>
  );
}

/** The right forearm and grip hand from outside, `len` from elbow to cue. `swing` is its angle from straight down, forward positive. */
function Arm({ elbow, swing, len }: { elbow: Vec2; swing: number; len: number }) {
  const k = len / 1182;
  return (
    <g transform={`translate(${elbow.x} ${elbow.y}) rotate(${-swing})`}>
      <Pic src={arm} x={-238 * k} y={-208 * k} w={470 * k} ratio={470 / 1500} />
    </g>
  );
}

/** Points on the painted side-view player, in the picture's own pixels. */
const SIDE = {
  elbow: at(415, 75),
  forearm: 262,
  v: at(1228, 351),
  ball: at(1478, 364),
  r: 26,
  /** The outline of the thumb's base, from the hand up to where the thumb clears the cue. */
  thumbBase: 'M1164.5 356.5C1167 350.5 1171.5 346 1178 343.5',
  /** The same edge drawn as a tapered line across the cue. */
  thumbLine: 'M1164 357.6C1166.6 350.8 1171.3 346.5 1177.5 344C1172.4 347 1168.2 351.2 1164 357.6Z',
  thumbRest: 'L1200 332L1217 330L1241 333L1242.3 338L1242 344L1240 347L1232 350.3L1226 352L1216 353L1206 357.2L1196 360L1190 372L1160 372Z',
};

/** The side-view player with the cue in both hands: it lies in the curled fingers and slides behind the whole bridge thumb, which joins the hand below the cue. */
function SidePlayer({ src, box, y, swing, id, children }: { src: string; box: { x: number; y: number; w: number; h: number }; y: number; swing: number; id: string; children?: (place: (p: Vec2) => Vec2, u: number) => ReactNode }) {
  const u = 340 / box.w;
  const place = (p: Vec2) => at((p.x - box.x) * u, y + (p.y - box.y) * u);
  const fit = `translate(${-box.x * u} ${y - box.y * u}) scale(${u})`;
  const elbow = place(SIDE.elbow);
  const grip = polar(elbow, -90 + swing, SIDE.forearm * u);
  const deg = heading(grip, place(SIDE.v));
  const reach = place(SIDE.ball).x - SIDE.r * u - 2.5 - elbow.x;
  return (
    <>
      <Pic src={src} y={y} ratio={box.w / box.h} />
      <Cue tip={polar(grip, deg, reach)} deg={deg} len={reach + 22} w={18 * u} />
      <clipPath id={id}><path d={SIDE.thumbBase + SIDE.thumbRest} transform={fit} /></clipPath>
      <g clipPath={`url(#${id})`}><Pic src={src} y={y} ratio={box.w / box.h} /></g>
      <path d={SIDE.thumbLine} transform={fit} fill="#8f5a40" />
      <Arm elbow={elbow} swing={swing} len={SIDE.forearm * u} />
      {children?.(place, u)}
    </>
  );
}

/** The left bridge hand from above, `size` from wrist to fingertip. The V that holds the cue is at `p`; `deg` is where the fingers point. */
function HandTop({ p, deg, size }: { p: Vec2; deg: number; size: number }) {
  const k = size / 440;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${90 - deg})`}>
      <Pic src={bridgeTop} x={-368 * k} y={-195 * k} w={450 * k} ratio={450 / 512} />
    </g>
  );
}

export function StanceFeet() {
  return (
    <Fig h={262} label="From above: the back foot is on the shot line and the front foot is forward and out to the side">
      <rect y={0} width={340} height={104} fill={INK.felt} />
      <rect y={92} width={340} height={14} fill="#4a2f1d" />
      <L pts={[at(170, 236), at(170, 6)]} dash="6 5" color={INK.object} arrow />
      <T x={180} y={18} anchor="start">Shot line</T>
      <Shoe p={at(186, 214)} turn={38} />
      <Shoe p={at(112, 168)} turn={-8} left />
      <HandTop p={at(170, 84)} deg={90} size={42} />
      <Cue tip={at(170, 50)} deg={90} len={170} w={6} />
      <B p={at(170, 38)} r={9} />
      <T x={196} y={84} anchor="start">Bridge hand</T>
      <circle cx={170} cy={196} r={7.5} fill="#e3e7ea" />
      <T x={158} y={214} anchor="end">Grip hand</T>
      <T x={212} y={212} anchor="start" size={12}>{['Back foot', 'on or near the line']}</T>
      <T x={2} y={150} anchor="start" size={12}>{['Front foot', 'forward and', 'out to the side']}</T>
      <L pts={[at(142, 244), at(108, 244)]} color={INK.dim} width={1.4} arrow />
      <L pts={[at(142, 244), at(182, 244)]} color={INK.dim} width={1.4} arrow />
      <T x={192} y={248} anchor="start" size={11.5} color={INK.dim}>shoulder-width apart</T>
    </Fig>
  );
}

export function StanceSide() {
  return (
    <Fig h={292} label="A player from the side: chin low over the cue, forearm hanging straight down, bridge hand on the cloth, cue nearly level, back leg straight and front leg slightly bent">
      <SidePlayer id="stance-thumb" src={stance} box={{ x: 30, y: 0, w: 1506, h: 1000 }} y={44} swing={0}>
        {(place, u) => <B p={place(SIDE.ball)} r={SIDE.r * u} />}
      </SidePlayer>
      <L pts={[at(87, 62), at(87, 114)]} dash="5 4" color={INK.object} width={2.4} />
      <Note x={4} y={20} anchor="start" from={at(58, 40)} to={at(80, 88)}>{['Forearm hangs', 'straight down']}</Note>
      <Note x={262} y={34} from={at(262, 40)} to={at(190, 119)}>Chin low, over the cue</Note>
      <Note x={336} y={90} anchor="end" from={at(296, 96)} to={at(289, 130)}>Hand on the cloth</Note>
      <T x={164} y={150}>Cue nearly level</T>
      <T x={4} y={286} anchor="start">Back leg straight</T>
      <T x={118} y={286} anchor="start">Front leg slightly bent</T>
    </Fig>
  );
}

export function VisionCenter() {
  const heads: [number, number, string[]][] = [
    [58, -14.4, ['Cue under', 'the right eye']],
    [170, 0, ['Cue between', 'the eyes']],
    [282, 14.4, ['Cue under', 'the left eye']],
  ];
  return (
    <Fig h={186} label="A player's face seen from the front, three times, with the cue under the right eye, between the eyes, and under the left eye">
      {heads.map(([x, shift, words]) => (
        <g key={x}>
          <Pic src={face} x={x - 42.4} w={84} ratio={420 / 575} />
          <L pts={[at(x + shift, 20), at(x + shift, 122)]} dash="5 4" color={INK.object} width={2.2} />
          <circle cx={x + shift} cy={131} r={9} fill={INK.wood} />
          <circle cx={x + shift} cy={131} r={7} fill="#f0ead8" />
          <circle cx={x + shift} cy={131} r={5.6} fill={INK.tip} />
          <T x={x} y={160}>{words}</T>
        </g>
      ))}
    </Fig>
  );
}

export function EyeOrder() {
  const rows: [string[], string][] = [
    [['Getting down'], 'object, then cue'],
    [['Practice', 'swings'], 'cue and tip'],
    [['Final swing'], 'object'],
  ];
  return (
    <Fig h={196} label="Look at the object ball and then the cue ball as you get down, at the cue ball and tip during practice swings, and at the object ball for the final swing">
      {rows.map(([words, look], i) => {
        const y = 32 + i * 64;
        const ring = (x: number) => <circle cx={x} cy={y} r={17} fill="none" stroke={INK.object} strokeWidth={2.6} />;
        return (
          <g key={look}>
            <Felt x={104} y={y - 27} w={236} h={54} />
            <Step p={at(10, y - 4 - (words.length - 1) * 7)} k={i + 1} />
            <T x={24} y={y - (words.length - 1) * 7} anchor="start">{words}</T>
            <Cue tip={at(208, y)} deg={0} len={100} w={7} />
            <B p={at(220, y)} r={10} />
            <B p={at(312, y)} r={10} id="1" />
            {look !== 'cue and tip' && ring(312)}
            {look === 'object, then cue' && <L pts={[at(290, y), at(242, y)]} arrow color={INK.object} />}
            {look === 'object, then cue' && ring(220)}
            {look === 'cue and tip' && <ellipse cx={214} cy={y} rx={22} ry={17} fill="none" stroke={INK.object} strokeWidth={2.6} />}
          </g>
        );
      })}
    </Fig>
  );
}

export function GripAngle() {
  const rows: [string, number, string, string][] = [
    ['Too far forward', 24, 'tip moving down', 'down'],
    ['Square', 0, 'tip moving straight', 'flat'],
    ['Too far back', -24, 'tip moving up', 'up'],
  ];
  return (
    <Fig h={330} label="Side view at the hit: with the forearm square to the cue the tip moves straight; held too far forward it moves down, too far back it moves up">
      {rows.map(([name, lean, words, way], i) => {
        const y = 12 + i * 110;
        const elbow = at(66, y + 4);
        const hand = polar(elbow, -90 + lean, 74);
        const tip = at(262, y + 76);
        const deg = Math.atan2(hand.y - tip.y, tip.x - hand.x) * (180 / Math.PI);
        const good = lean === 0;
        const end = at(318, y + 76 + (way === 'down' ? 16 : way === 'up' ? -16 : 0));
        return (
          <g key={name}>
            <Cue tip={tip} deg={deg} len={250} w={8} />
            <Arm elbow={elbow} swing={lean} len={74} />
            <B p={at(273, y + 78)} r={11} opacity={0.55} />
            <L pts={[at(266, y + 76), end]} arrow color={good ? INK.good : INK.bad} width={2.6} />
            <T x={122} y={y + 30} anchor="start" bold color={good ? INK.good : INK.text}>{name}</T>
            <T x={122} y={y + 47} anchor="start" color={INK.text}>{words}</T>
            {good && <Arc p={hand} r={24} from={0} to={90} color={INK.good} />}
            {good && <T x={92} y={y + 57} anchor="start" size={11.5} color={INK.good}>90°</T>}
          </g>
        );
      })}
    </Fig>
  );
}

export function GripHold() {
  return (
    <Fig h={262} label="The grip hand from outside: the arm hangs straight down, and the cue lies across the finger joints with all four fingers curled loosely under it">
      <Pic src={grip} ratio={1254 / 909} />
      <Note x={194} y={40} anchor="start" from={at(190, 36)} to={at(170, 36)}>Arm hangs down</Note>
      <Note x={206} y={86} anchor="start" from={at(203, 82)} to={at(174, 80)}>Wrist loose, not bent</Note>
      <Note x={206} y={240} anchor="start" from={at(203, 236)} to={at(192, 224)}>Fingers curl under it</Note>
      <T x={206} y={172} anchor="start">Cue lies in the fingers</T>
    </Fig>
  );
}

export function BridgeTypes() {
  return (
    <Fig h={488} label="Your own left hand from above. Open bridge: the cue lies in the V between the thumb and the first knuckle, with four fingers spread on the cloth. Closed bridge: the first finger loops over the cue and meets the thumb, with three fingers on the cloth">
      <T x={0} y={14} anchor="start" size={13} bold>Open bridge</T>
      <Pic src={bridgeOpen} y={22} ratio={840 / 540} />
      <T x={4} y={52} anchor="start">{['Four fingers', 'spread on the cloth']}</T>
      <Note x={214} y={98} anchor="start" from={at(212, 100)} to={at(190, 116)}>Thumb up beside it</Note>
      <Note x={206} y={186} anchor="start" from={at(202, 180)} to={at(163, 148)}>{['Cue lies in the V', 'between thumb', 'and knuckle']}</Note>
      <T x={0} y={264} anchor="start" size={13} bold>Closed bridge</T>
      <Pic src={bridgeClosed} y={272} ratio={840 / 540} />
      <T x={4} y={302} anchor="start">{['Three fingers', 'on the cloth']}</T>
      <Note x={214} y={338} anchor="start" from={at(210, 340)} to={at(184, 362)}>{['First finger loops', 'over the cue']}</Note>
      <Note x={214} y={440} anchor="start" from={at(212, 434)} to={at(196, 424)}>and meets the thumb</Note>
    </Fig>
  );
}

export function RailBridge() {
  const inch = 26;
  const cloth = 416;
  const r = 1.125 * inch;
  const up = (h: number) => cloth - h * inch;
  const tip = at(298 - r * 0.86, up(1.72));
  return (
    <Fig h={456} label="Top: your left hand flat on the rail with the first finger hooked over the cue. Bottom: from the side, the rail holds the cue so high that the tip can only reach the upper part of the cue ball">
      <T x={0} y={14} anchor="start" size={13} bold>From above</T>
      <Pic src={handRail} y={22} ratio={840 / 600} />
      <Note x={214} y={132} anchor="start" from={at(210, 128)} to={at(180, 122)}>{['First finger', 'over the cue']}</Note>
      <Note x={226} y={196} anchor="start" from={at(222, 192)} to={at(200, 186)}>Thumb beside it</Note>
      <T x={336} y={248} anchor="end">Hand flat on the rail</T>
      <T x={0} y={292} anchor="start" size={13} bold>From the side</T>
      <rect y={cloth} width={340} height={10} fill={INK.felt} />
      <path d={`M0 ${up(1.7)}H214V${cloth}H0Z`} fill="#5d3c25" />
      <path d={`M210 ${up(1.7)}H222L262 ${up(1.52)}V${up(1.3)}L236 ${cloth}H210Z`} fill="#256b44" />
      <clipPath id="rail-low"><rect x={260} y={up(1.45)} width={80} height={60} /></clipPath>
      <B p={at(298, cloth - r)} r={r} />
      <circle cx={298} cy={cloth - r} r={r} fill={INK.bad} opacity={0.45} clipPath="url(#rail-low)" />
      <Cue tip={tip} deg={-3} len={272} w={0.5 * inch} />
      <T x={338} y={336} anchor="end" color={INK.good}>Tip can reach here</T>
      <T x={338} y={444} anchor="end" color={INK.bad}>Rail blocks the low part</T>
      <T x={4} y={444} anchor="start" size={11.5} color={INK.dim}>Rail, cut through</T>
    </Fig>
  );
}

export function BridgeLength() {
  const row = (y: number, len: number, name: string, words: string) => {
    const ball = at(290, y);
    const hand = at(290 - 14 - len, y);
    const tip = polar(hand, 5, len + 1);
    return (
      <g key={name}>
        <HandTop p={hand} deg={5} size={74} />
        <L pts={[at(0, y), at(336, y)]} dash="5 4" color={INK.text} width={1.2} opacity={0.6} />
        <B p={ball} r={14} />
        <Cue tip={tip} deg={5} len={Math.min(len + 160, hand.x + len)} w={6.5} />
        <circle cx={tip.x} cy={tip.y} r={3.4} fill={INK.bad} />
        <L pts={[at(316, y), at(316, tip.y)]} color={INK.bad} width={3.4} />
        <T x={0} y={y - 54} anchor="start" size={13} bold>{name}</T>
        <T x={336} y={y + 40} anchor="end">{words}</T>
      </g>
    );
  };
  return (
    <Fig h={262} label="From above: the same small twist of the cue moves the tip a little with a short bridge and more with a long bridge">
      {row(68, 69, 'Short bridge', 'Small miss')}
      {row(204, 139, 'Long bridge', 'Same twist, bigger miss')}
    </Fig>
  );
}

/** Where a stroke is at each moment: the forearm's angle from straight down, forward positive, and how long it takes to get there. */
const MOMENTS: { name: string; swing: number; ms: number; words: string }[] = [
  { name: 'Set', swing: -3, ms: 400, words: 'Tip close to the ball. Check your aim.' },
  { name: 'Back', swing: -22, ms: 1100, words: 'Slow and smooth.' },
  { name: 'Through', swing: 0, ms: 380, words: 'Pick up speed into the ball.' },
  { name: 'Finish', swing: 13, ms: 260, words: 'Let the cue run on, then hold still.' },
];

/** Moves a number to `to` over `ms`, or at once for people who ask for less motion. */
function useGlide(to: number, ms: number): number {
  const [value, setValue] = useState(to);
  const now = useRef(to);
  useEffect(() => {
    const from = now.current;
    if (from === to) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let start = 0;
    const step = (t: number) => {
      start ||= t;
      const f = still ? 1 : Math.min(1, (t - start) / ms);
      now.current = from + (to - from) * f * f * (3 - 2 * f);
      setValue(now.current);
      if (f < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, ms]);
  return value;
}

/** Step through a pendulum stroke. The elbow and the bridge stay put, and the cue slides through the bridge. */
export function StrokeSteps() {
  const [k, setK] = useState(0);
  const moment = MOMENTS[k];
  const swing = useGlide(moment.swing, moment.ms);
  const gone = swing > 0.5;
  return (
    <div className="fig-try">
      <Fig h={172} label={`${moment.name}: ${moment.words}`}>
        <SidePlayer id="stroke-thumb" src={player} box={{ x: 150, y: 0, w: 1386, h: 560 }} y={2.4} swing={swing}>
          {(place, u) => {
            const ball = place(SIDE.ball);
            const elbow = place(SIDE.elbow);
            return (
              <>
                <circle cx={elbow.x} cy={elbow.y} r={4.5} fill={INK.object} />
                {gone ? <Ghost p={ball} r={SIDE.r * u} /> : <B p={ball} r={SIDE.r * u} />}
                {gone && <L pts={[at(ball.x - 6, 72), at(338, 72)]} arrow color={INK.cue} />}
              </>
            );
          }}
        </SidePlayer>
        <T x={170} y={162} size={13} bold>{moment.words}</T>
      </Fig>
      <div className="fig-picks" role="group" aria-label="Moment of the swing">
        {MOMENTS.map((m, i) => (
          <button key={m.name} type="button" className="btn" aria-pressed={i === k} onClick={() => setK(i)}>
            {i + 1}. {m.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ContactTime() {
  return (
    <Fig h={138} label="The tip touches the ball for a thousandth of a second. By the time the cue follows through, the ball has already gone">
      <Felt y={22} w={164} h={76} />
      <Felt x={176} y={22} w={164} h={76} />
      <T x={82} y={14} bold>The hit</T>
      <T x={258} y={14} bold>The follow-through</T>
      <Cue tip={at(76, 60)} deg={0} len={76} w={9} />
      <B p={at(92, 60)} r={16} />
      <Cue tip={at(270, 60)} deg={0} len={94} w={9} />
      <Ghost p={at(268, 60)} r={16} />
      <B p={at(314, 60)} r={16} />
      <T x={82} y={116}>{['Touching for about', '1/1000 of a second']}</T>
      <T x={258} y={116}>{['The ball has', 'already left']}</T>
    </Fig>
  );
}

export function StopDrift() {
  const panels: [number, number, string[], boolean][] = [
    [56, 0, ['Stops dead:', 'straight hit'], true],
    [170, -1, ['Drifts left: hit', 'the left side'], false],
    [284, 1, ['Drifts right: hit', 'the right side'], false],
  ];
  return (
    <Fig h={214} label="After a straight stop shot, a cue ball that stays put was hit straight; one that drifts left hit the left side of the object ball, and one that drifts right hit its right side">
      {panels.map(([x, side, words, good]) => {
        const ball = at(x, 74);
        const hit = at(x + side * 7, 74 + Math.sqrt(20 * 20 - 49 * Math.abs(side)));
        const away = Math.atan2(hit.y - ball.y, ball.x - hit.x) * (180 / Math.PI);
        return (
          <g key={x}>
            <Felt x={x - 53} w={106} h={172} />
            <L pts={[at(hit.x, 160), hit]} dash="4 3" color={INK.cue} />
            <L pts={[ball, polar(ball, away, 58)]} arrow color={INK.object} />
            <Ghost p={at(hit.x, 150)} r={10} />
            <B p={ball} r={10} id="1" />
            <B p={hit} r={10} />
            {side !== 0 && <L pts={[at(hit.x + side * 12, hit.y - 2), at(hit.x + side * 40, hit.y - 13)]} arrow color={INK.cue} />}
            <T x={x} y={190}>{words}</T>
            <Tick p={at(x + 42, 160)} good={good} />
          </g>
        );
      })}
    </Fig>
  );
}
