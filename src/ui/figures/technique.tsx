// Stance & posture, Grip & bridge, The stroke.
import type { ReactNode } from 'react';
import type { Vec2 } from '../../engine/types';
import { Arc, at, B, Cue, Felt, Fig, Ghost, INK, L, polar, Step, T, Tick } from './kit';

/** A limb: a thick rounded line. */
function Limb({ pts, w = 13, color = INK.body }: { pts: Vec2[]; w?: number; color?: string }) {
  return <L pts={pts} width={w} color={color} />;
}

function Foot({ p, turn, color = INK.body }: { p: Vec2; turn: number; color?: string }) {
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${turn})`} fill={color}>
      <ellipse cx={0} cy={-9} rx={9.5} ry={14} />
      <ellipse cx={0} cy={13} rx={7} ry={9} />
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
      <Foot p={at(184, 216)} turn={38} />
      <Foot p={at(108, 168)} turn={-8} />
      <Cue tip={at(170, 50)} deg={90} len={170} w={8} />
      <B p={at(170, 38)} r={10} />
      <circle cx={170} cy={80} r={8} fill={INK.body} />
      <T x={184} y={84} anchor="start" size={11.5} color={INK.text}>Bridge hand</T>
      <circle cx={170} cy={196} r={7.5} fill="#e3e7ea" />
      <T x={212} y={212} anchor="start" size={12}>{['Back foot', 'on or near the line']}</T>
      <T x={14} y={140} anchor="start" size={12}>{['Front foot', 'forward and', 'out to the side']}</T>
      <L pts={[at(142, 244), at(108, 244)]} color={INK.dim} width={1.4} arrow />
      <L pts={[at(142, 244), at(182, 244)]} color={INK.dim} width={1.4} arrow />
      <T x={192} y={248} anchor="start" size={11.5} color={INK.dim}>shoulder-width apart</T>
    </Fig>
  );
}

export function StanceSide() {
  return (
    <Fig h={232} label="From the side: chin low over the cue, forearm hanging straight down, bridge hand on the cloth, cue nearly level">
      <rect y={214} width={340} height={18} fill={INK.floor} />
      <rect x={192} y={138} width={148} height={8} fill={INK.felt} />
      <rect x={192} y={133} width={13} height={15} rx={2} fill="#5d3c25" />
      <rect x={198} y={146} width={142} height={16} fill="#4a2f1d" />
      <rect x={228} y={162} width={16} height={52} fill="#4a2f1d" />
      <Limb pts={[at(166, 108), at(222, 130), at(250, 134)]} w={9} color={INK.far} />
      <Limb pts={[at(108, 132), at(138, 166), at(142, 208)]} w={14} color={INK.far} />
      <Limb pts={[at(142, 209), at(158, 209)]} w={9} color={INK.far} />
      <Limb pts={[at(104, 132), at(92, 170), at(84, 208)]} w={15} />
      <Limb pts={[at(84, 209), at(102, 209)]} w={9} />
      <Limb pts={[at(106, 130), at(130, 112), at(160, 105)]} w={23} />
      <circle cx={194} cy={99} r={15} fill={INK.body} />
      <Limb pts={[at(170, 105), at(184, 102)]} w={11} />
      <Cue tip={at(272, 129)} deg={-2} len={166} w={6} />
      <Limb pts={[at(160, 105), at(132, 92), at(132, 124)]} w={9} color="#e3e7ea" />
      <circle cx={132} cy={125} r={6} fill="#e3e7ea" />
      <circle cx={252} cy={133} r={5.5} fill={INK.body} />
      <B p={at(280, 132)} r={6} />
      <L pts={[at(132, 40), at(132, 82)]} color={INK.dim} width={1.2} />
      <T x={132} y={22}>{['Forearm hangs', 'straight down']}</T>
      <L pts={[at(222, 66), at(205, 88)]} color={INK.dim} width={1.2} />
      <T x={206} y={60} anchor="start">Chin low, over the cue</T>
      <L pts={[at(262, 104), at(254, 126)]} color={INK.dim} width={1.2} />
      <T x={236} y={98} anchor="start">Hand on the cloth</T>
      <T x={12} y={96} anchor="start">{['Head and', 'body still']}</T>
      <T x={8} y={160} anchor="start">{['Cue nearly', 'level']}</T>
      <L pts={[at(52, 146), at(106, 126)]} color={INK.dim} width={1.2} />
    </Fig>
  );
}

export function VisionCenter() {
  const heads: [number, number, string[]][] = [
    [58, -11, ['Cue under', 'the left eye']],
    [170, 0, ['Cue between', 'the eyes']],
    [282, 11, ['Cue under', 'the right eye']],
  ];
  return (
    <Fig h={176} label="Three head positions seen from above, with the cue under the left eye, between the eyes, and under the right eye">
      {heads.map(([x, shift, words]) => (
        <g key={x}>
          <L pts={[at(x + shift, 118), at(x + shift, 8)]} dash="5 4" color={INK.object} />
          <Cue tip={at(x + shift, 34)} deg={90} len={88} w={7} />
          <ellipse cx={x} cy={82} rx={26} ry={30} fill={INK.body} opacity={0.82} />
          <path d={`M${x - 4} 54L${x} 46L${x + 4} 54Z`} fill={INK.body} />
          <circle cx={x - 11} cy={61} r={4.5} fill="#161616" />
          <circle cx={x + 11} cy={61} r={4.5} fill="#161616" />
          <T x={x} y={138}>{words}</T>
        </g>
      ))}
      <T x={170} y={172} size={11.5} color={INK.dim}>Seen from above. Any of the three can be right for you.</T>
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
    <Fig h={276} label="Side view at the hit: with the forearm square to the cue the tip moves straight; held too far forward it moves down, too far back it moves up">
      {rows.map(([name, lean, words, way], i) => {
        const y = 14 + i * 92;
        const elbow = at(74, y + 4);
        const hand = polar(elbow, -90 + lean, 50);
        const tip = at(262, y + 52);
        const deg = Math.atan2(hand.y - tip.y, tip.x - hand.x) * (180 / Math.PI);
        const good = lean === 0;
        const end = at(318, y + 52 + (way === 'down' ? 16 : way === 'up' ? -16 : 0));
        return (
          <g key={name}>
            <Cue tip={tip} deg={deg} len={tip.x - hand.x + 26} w={7} />
            <Limb pts={[elbow, hand]} w={10} />
            <circle cx={elbow.x} cy={elbow.y} r={7} fill={INK.far} />
            <circle cx={hand.x} cy={hand.y} r={7.5} fill={INK.body} />
            <B p={at(273, y + 54)} r={11} opacity={0.55} />
            <L pts={[at(266, y + 52), end]} arrow color={good ? INK.good : INK.bad} width={2.6} />
            <T x={118} y={y + 22} anchor="start" bold color={good ? INK.good : INK.text}>{name}</T>
            <T x={336} y={y + 22} anchor="end" color={INK.text}>{words}</T>
            {good && <Arc p={hand} r={15} from={0} to={90} color={INK.good} />}
            {good && <T x={102} y={y + 42} anchor="start" size={11.5} color={INK.good}>90°</T>}
          </g>
        );
      })}
    </Fig>
  );
}

function Panel({ x, title, children }: { x: number; title: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <T x={80} y={14} bold>{title}</T>
      {children}
    </g>
  );
}

export function BridgeTypes() {
  const cue = (y: number) => (
    <g>
      <circle cx={80} cy={y} r={13} fill={INK.wood} />
      <circle cx={80} cy={y} r={10} fill={INK.tip} />
    </g>
  );
  const skin = { fill: INK.body, stroke: '#6d757b', strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  return (
    <Fig h={164} label="Two bridges seen from the cue ball: in the open bridge the cue rests in a V, in the closed bridge a finger loops over it">
      <Panel x={0} title="Open bridge">
        <rect x={0} y={118} width={160} height={8} rx={2} fill={INK.felt} />
        <path d="M22 118C24 92 38 74 54 62C62 56 68 60 70 68L80 86L92 66C96 56 106 56 110 64C124 78 136 96 138 118Z" {...skin} />
        <path d="M44 118L48 100M66 118L67 102M94 118L92 102M116 118L111 100" stroke="#6d757b" strokeWidth={1.6} />
        {cue(66)}
        <T x={36} y={54} size={11.5}>knuckle</T>
        <T x={124} y={52} size={11.5}>thumb</T>
        <T x={80} y={146}>Cue slides in the V</T>
      </Panel>
      <Panel x={180} title="Closed bridge">
        <rect x={0} y={118} width={160} height={8} rx={2} fill={INK.felt} />
        <path d="M22 118C26 94 40 82 58 80L104 80C124 82 136 98 138 118Z" {...skin} />
        <path d="M44 118L48 100M66 118L67 102M94 118L92 102M116 118L111 100" stroke="#6d757b" strokeWidth={1.6} />
        <circle cx={80} cy={64} r={20} fill="none" stroke="#6d757b" strokeWidth={15} />
        <circle cx={80} cy={64} r={20} fill="none" stroke={INK.body} strokeWidth={12} />
        {cue(64)}
        <T x={80} y={146}>Finger loops over it</T>
      </Panel>
      <T x={170} y={162} size={11.5} color={INK.dim}>Seen from the cue ball</T>
    </Fig>
  );
}

export function RailBridge() {
  return (
    <Fig h={176} label="Side view near a rail: the cue lies on top of the rail, so it can only reach the upper part of the cue ball">
      <rect y={140} width={340} height={10} fill={INK.felt} />
      <path d="M0 78H128L150 88V104L132 140H0Z" fill="#4a2f1d" />
      <path d="M112 78H128L150 88V104L132 140H112Z" fill="#256b44" />
      <clipPath id="rail-low"><rect x={150} y={91} width={130} height={60} /></clipPath>
      <B p={at(214, 98)} r={42} />
      <circle cx={214} cy={98} r={42} fill={INK.bad} opacity={0.42} clipPath="url(#rail-low)" />
      <Cue tip={at(176, 76)} deg={-3} len={190} w={17} />
      <path d="M44 78C46 56 62 50 82 54L112 62C120 66 120 76 112 78Z" fill={INK.body} opacity={0.93} />
      <T x={78} y={42}>Hand on the rail</T>
      <T x={264} y={64} anchor="start" color={INK.good}>{['Can reach', 'up here']}</T>
      <T x={264} y={112} anchor="start" color={INK.bad}>{['Rail is in', 'the way']}</T>
      <T x={56} y={170} size={11.5} color={INK.dim}>Rail, cut through</T>
    </Fig>
  );
}

export function BridgeLength() {
  const row = (y: number, len: number, name: string, words: string) => {
    const ball = at(270, y);
    const hand = at(270 - 24 - len, y);
    const tip = polar(hand, 7, len + 2);
    return (
      <g key={name}>
        <L pts={[at(20, y), at(332, y)]} dash="5 4" color={INK.dim} width={1.2} />
        <B p={ball} r={24} />
        <Cue tip={tip} deg={7} len={len + 80} w={7} />
        <circle cx={hand.x} cy={hand.y} r={9} fill={INK.body} />
        <circle cx={tip.x + 2} cy={tip.y} r={4} fill={INK.bad} />
        <L pts={[at(306, y), at(306, tip.y)]} color={INK.bad} width={3} />
        <T x={0} y={y - 30} anchor="start" bold>{name}</T>
        <T x={0} y={y + 40} anchor="start">{words}</T>
      </g>
    );
  };
  return (
    <Fig h={214} label="From above: the same small twist of the cue moves the tip a little with a short bridge and more with a long bridge">
      {row(48, 52, 'Short bridge', 'Small miss at the ball')}
      {row(158, 128, 'Long bridge', 'Same twist, bigger miss')}
    </Fig>
  );
}

const ARM = 44;

/** One moment of a pendulum stroke. `swing` is the forearm's angle from straight down; forward is positive. */
function Swing({ x, y, k, name, swing, words, after }: { x: number; y: number; k: number; name: string; swing: number; words: string; after?: boolean }) {
  const elbow = at(x + 52, y + 34);
  const hand = polar(elbow, -90 + swing, ARM);
  const bridge = at(x + 98, y + 78);
  const lean = Math.atan2(hand.y - bridge.y, bridge.x - hand.x) * (180 / Math.PI);
  const tip = polar(hand, lean, 74);
  return (
    <g>
      <rect x={x} y={y} width={164} height={122} rx={8} fill={INK.floor} />
      <rect x={x + 80} y={y + 86} width={84} height={5} fill={INK.felt} />
      <Limb pts={[at(x + 88, y + 26), elbow]} w={10} color={INK.far} />
      <Cue tip={tip} deg={lean} len={92} w={5} />
      <Limb pts={[elbow, hand]} w={8} />
      <circle cx={elbow.x} cy={elbow.y} r={5.5} fill={INK.object} />
      <circle cx={hand.x} cy={hand.y} r={5.5} fill={INK.body} />
      <circle cx={bridge.x} cy={bridge.y + 3} r={4.5} fill={INK.body} />
      {after ? (
        <>
          <Ghost p={at(x + 134, y + 78)} r={7} />
          <L pts={[at(x + 146, y + 66), at(x + 162, y + 66)]} arrow color={INK.cue} />
        </>
      ) : (
        <B p={at(x + 134, y + 78)} r={7} />
      )}
      <Step p={at(x + 13, y + 13)} k={k} />
      <T x={x + 27} y={y + 17} anchor="start" bold>{name}</T>
      <T x={x + 82} y={y + 111} size={11.5}>{words}</T>
    </g>
  );
}

export function StrokeSteps() {
  return (
    <Fig h={256} label="Four moments of the swing: set with the tip close to the ball, back slowly, through while speeding up, finish and hold still">
      <Swing x={0} y={0} k={1} name="Set" swing={-3} words="Tip close, check aim" />
      <Swing x={176} y={0} k={2} name="Back" swing={-27} words="Slow and smooth" />
      <Swing x={0} y={132} k={3} name="Through" swing={0} words="Picking up speed" />
      <Swing x={176} y={132} k={4} name="Finish" swing={20} words="Run through, then hold" after />
    </Fig>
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
