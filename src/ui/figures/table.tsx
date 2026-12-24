// Equipment & chalk, Etiquette & rules basics.
import type { Vec2 } from '../../engine/types';
import chalk from '../../assets/figures/chalk.webp';
import person from '../../assets/figures/person.webp';
import shooter from '../../assets/figures/shooter.webp';
import { at, B, Cue, Felt, Fig, Ghost, INK, L, Note, Pic, polar, Step, T, Tick } from './kit';

/** A cue tip from the side, `half` wide each way. The dome is part of a circle of radius `curve`. */
function Tip({ x, y, curve, spread = 0 }: { x: number; y: number; curve?: number; spread?: number }) {
  const half = 26;
  const top = y + 18;
  const rise = curve ? curve - Math.sqrt(curve * curve - half * half) : 3;
  const wide = half + spread;
  const dome = curve
    ? `M${x - half} ${top}V${top - 10}A${curve} ${curve} 0 0 1 ${x + half} ${top - 10}V${top}Z`
    : `M${x - half} ${top}C${x - wide - 2} ${top} ${x - wide - 2} ${top - 12} ${x - wide + 4} ${top - 13}L${x + wide - 4} ${top - 13}C${x + wide + 2} ${top - 12} ${x + wide + 2} ${top} ${x + half} ${top}Z`;
  return (
    <g>
      <rect x={x - half} y={top} width={half * 2} height={20} fill="#f0ead8" />
      <path d={`M${x - half} ${top + 20}H${x + half}L${x + half + 1} ${top + 46}H${x - half - 1}Z`} fill={INK.wood} />
      <path d={dome} fill={INK.tip} />
      {curve && <circle cx={x} cy={top - 10 - rise + curve} r={curve} fill="none" stroke={INK.object} strokeWidth={1.4} strokeDasharray="4 3" />}
    </g>
  );
}

export function TipShapes() {
  return (
    <Fig h={150} label="Three cue tips from the side: a good one is rounded like the edge of a dime, a flat one needs shaping, and a mushroomed one bulges over the sides">
      <Tip x={56} y={40} curve={36} />
      <Tip x={170} y={40} />
      <Tip x={284} y={40} spread={9} />
      <T x={56} y={14} size={11.5} color={INK.object}>edge of a dime</T>
      <T x={56} y={124} bold>Rounded</T>
      <T x={170} y={124} bold>Flat</T>
      <T x={284} y={124} bold>Mushroomed</T>
      <T x={56} y={141} color={INK.good}>good</T>
      <T x={170} y={141} color={INK.bad}>shape it</T>
      <T x={284} y={141} color={INK.bad}>trim it</T>
    </Fig>
  );
}

export function Chalking() {
  return (
    <Fig h={204} label="A hand brushes the hollow side of a chalk cube lightly across the rounded cue tip">
      <Pic src={chalk} ratio={900 / 539} />
      <Note x={4} y={26} anchor="start" from={at(84, 46)} to={at(124, 74)}>{['Brush lightly', 'across the tip']}</Note>
      <T x={78} y={172} anchor="start">{['Turn the cue', 'as you go']}</T>
    </Fig>
  );
}

export function ChalkCover() {
  const face = (x: number, good: boolean) => (
    <g>
      <circle cx={x} cy={52} r={38} fill={good ? INK.chalk : '#7d5a3c'} />
      {!good && <path d={`M${x - 38} 52A38 38 0 0 1 ${x + 20} 19.7C${x + 2} 30 ${x - 6} 44 ${x - 4} 58C${x - 8} 70 ${x - 22} 78 ${x - 30} 75A38 38 0 0 1 ${x - 38} 52Z`} fill={INK.chalk} />}
      <circle cx={x} cy={52} r={38} fill="none" stroke="#f0ead8" strokeWidth={3} />
      <Tick p={at(x + 52, 22)} good={good} />
    </g>
  );
  return (
    <Fig h={130} label="The end of the tip seen straight on: chalk covering all of it, and chalk with a bare patch">
      {face(86, true)}
      {face(254, false)}
      <T x={86} y={112}>All covered</T>
      <T x={254} y={112}>Bare patch: can slip</T>
    </Fig>
  );
}

export function CueCheck() {
  const bow = (y: number) => `M20 ${y}Q170 ${y - 26} 320 ${y}`;
  return (
    <Fig h={136} label="Roll the cue on the table: a straight one lies flat all the way along, a bent one lifts in the middle and wobbles">
      <Felt y={8} h={44} />
      <Cue tip={at(320, 28)} deg={0} len={300} w={8} />
      <Felt y={76} h={44} />
      <path d={bow(108)} stroke={INK.wood} strokeWidth={7} fill="none" />
      <path d="M170 90V106" stroke={INK.bad} strokeWidth={2} />
      <T x={178} y={113} anchor="start" size={11.5}>gap opens and closes</T>
      <T x={20} y={47} anchor="start" size={11.5}>Straight: rolls smoothly</T>
      <T x={20} y={91} anchor="start" size={11.5}>Bent: wobbles</T>
      <Tick p={at(322, 44)} good />
      <Tick p={at(322, 88)} good={false} />
    </Fig>
  );
}

export function TableSizes() {
  const sizes: [string, number, number, string][] = [
    ['9-foot', 100, 50, INK.text],
    ['8-foot', 92, 46, INK.object],
    ['7-foot', 78, 39, INK.cue],
  ];
  const k = 3;
  return (
    <Fig h={214} label="Three playing surfaces drawn to the same scale: 9-foot is 100 by 50 inches, 8-foot is 92 by 46, 7-foot is about 78 by 39">
      <rect x={20} y={6} width={100 * k} height={50 * k} fill={INK.felt} />
      {sizes.map(([name, w, h, color]) => (
        <g key={name}>
          <rect x={20} y={6 + (50 - h) * k} width={w * k} height={h * k} fill="none" stroke={color} strokeWidth={2.4} />
        </g>
      ))}
      {sizes.map(([name, w, h, color], i) => (
        <T key={name} x={57 + i * 113} y={178} color={color}>{[name, `${name === '7-foot' ? 'about ' : ''}${w} × ${h} in`]}</T>
      ))}
      <T x={170} y={211} size={11.5} color={INK.dim}>Cushion to cushion, same scale</T>
    </Fig>
  );
}

/** Inches a center-hit ball slides before it rolls, for a cloth friction. */
export const slideLength = (mph: number, friction: number): number => (12 * (mph * 17.6) ** 2) / (49 * friction * 386);

export function ClothSpeed() {
  const rows: [string, number][] = [['Slick cloth', 0.15], ['Slower cloth', 0.25]];
  const x = (d: number) => 24 + d * 3.6;
  return (
    <Fig h={152} label="The same center hit on two cloths: on slick cloth the ball slides farther before it rolls">
      {rows.map(([name, mu], i) => {
        const y = 22 + i * 64;
        const d = slideLength(5.5, mu);
        return (
          <g key={name}>
            <T x={4} y={y - 8} anchor="start" bold>{name}</T>
            <rect x={x(0)} y={y + 22} width={x(d) - x(0)} height={9} fill="#f4f1e8" />
            <rect x={x(d)} y={y + 22} width={332 - x(d)} height={9} fill={INK.good} />
            <B p={at(x(0), y + 10)} r={10} />
            <Ghost p={at(x(d), y + 10)} r={10} />
            <L pts={[at(x(0) + 14, y + 10), at(x(d) - 14, y + 10)]} arrow color={INK.cue} />
          </g>
        );
      })}
      <rect x={90} y={138} width={10} height={10} fill="#f4f1e8" />
      <T x={105} y={147} anchor="start" size={11.5}>Sliding</T>
      <rect x={186} y={138} width={10} height={10} fill={INK.good} />
      <T x={201} y={147} anchor="start" size={11.5}>Rolling</T>
    </Fig>
  );
}

// ---- Rules -----------------------------------------------------------------------------------------------------------

export function Fouls() {
  const box = (x: number, y: number, name: string, words: string) => (
    <g>
      <Felt x={x} y={y} w={164} h={88} />
      <T x={x + 82} y={y + 104} bold>{name}</T>
      <T x={x + 82} y={y + 119} size={11.5}>{words}</T>
    </g>
  );
  return (
    <Fig h={262} label="Four common fouls: the cue ball goes in a pocket, the cue ball hits the wrong ball first, no ball reaches a rail, and the tip hits the cue ball twice">
      {box(0, 0, 'Scratch', 'Cue ball in a pocket')}
      <circle cx={142} cy={20} r={15} fill="#0b0b0b" />
      <L pts={[at(30, 68), at(136, 24)]} color={INK.bad} arrow />
      <B p={at(30, 68)} />

      {box(176, 0, 'Wrong ball first', 'Here the 1 must be hit first')}
      <L pts={[at(200, 62), at(256, 44)]} color={INK.bad} arrow />
      <B p={at(200, 62)} />
      <B p={at(268, 40)} id="4" />
      <B p={at(314, 26)} id="1" />

      {box(0, 134, 'No rail', 'No pot, no rail reached')}
      <rect x={0} y={134} width={164} height={9} rx={3} fill="#256b44" />
      <L pts={[at(26, 196), at(70, 186)]} color={INK.cue} arrow />
      <Ghost p={at(80, 184)} />
      <L pts={[at(100, 180), at(124, 170)]} color={INK.bad} arrow />
      <B p={at(26, 196)} />
      <B p={at(92, 182)} id="1" />
      <Ghost p={at(134, 166)} color={INK.object} />

      {box(176, 134, 'Double hit', 'Tip hits the cue ball again')}
      <Cue tip={at(251, 178)} deg={0} len={72} w={7} />
      <B p={at(264, 178)} r={12} />
      <B p={at(290, 178)} r={12} id="1" />
      <path d="M244 160l4 7M252 157v8M260 160l-4 7" stroke={INK.bad} strokeWidth={2} />
      <T x={252} y={151} size={11.5} color={INK.bad}>twice</T>
    </Fig>
  );
}

export function FrozenRail() {
  return (
    <Fig h={176} label="A ball starts frozen to a rail, leaves it and comes back to the same rail. WPA counts that as reaching a rail. CSI does not">
      <Felt h={104} />
      <rect width={340} height={20} rx={6} fill="#256b44" />
      <B p={at(92, 33)} r={13} id="3" />
      <L pts={[at(104, 42), at(170, 78), at(236, 48)]} color={INK.object} arrow width={2.6} />
      <Ghost p={at(248, 33)} r={13} color={INK.object} />
      <T x={76} y={66} size={11.5}>Starts touching</T>
      <T x={170} y={96} size={11.5}>leaves</T>
      <T x={256} y={66} size={11.5}>comes back</T>
      <T x={85} y={126} bold>WPA</T>
      <T x={255} y={126} bold>CSI</T>
      <Tick p={at(28, 143)} good />
      <T x={40} y={147} anchor="start">Counts</T>
      <Tick p={at(182, 143)} good={false} />
      <T x={194} y={147} anchor="start">{['Does not count: needs', 'another rail or ball']}</T>
    </Fig>
  );
}

export function Groups() {
  const row = (ids: number[], y: number) => ids.map((id, i) => <B key={id} p={at(98 + i * 36, y)} r={14} id={String(id)} />);
  return (
    <Fig h={136} label="Solids are 1 to 7, stripes are 9 to 15, and the 8 ball is potted last">
      <Felt h={136} />
      <T x={12} y={30} anchor="start" bold>Solids</T>
      {row([1, 2, 3, 4, 5, 6, 7], 26)}
      <T x={12} y={72} anchor="start" bold>Stripes</T>
      {row([9, 10, 11, 12, 13, 14, 15], 68)}
      <T x={12} y={114} anchor="start" bold>Last</T>
      {row([8], 110)}
    </Fig>
  );
}

export const EIGHT_RACK: number[][] = [[1], [9, 2], [3, 8, 10], [11, 4, 12, 5], [6, 13, 14, 7, 15]];
export const NINE_RACK: number[][] = [[1], [2, 3], [4, 9, 5], [6, 7], [8]];

function Rack({ rows, x, y, r }: { rows: number[][]; x: number; y: number; r: number }) {
  return (
    <>
      {rows.map((row, i) =>
        row.map((id, j) => <B key={id} id={String(id)} r={r} p={at(x + (j - (row.length - 1) / 2) * 2 * r, y + i * r * Math.sqrt(3))} />),
      )}
    </>
  );
}

/** The foot spot, pointed out from the side so the ball on it stays readable. */
function SpotMark({ from, to }: { from: Vec2; to: Vec2 }) {
  return <L pts={[from, to]} color={INK.object} width={2} arrow />;
}

export function RackEight() {
  const r = 14;
  return (
    <Fig h={196} label="The 8-ball rack: front ball on the foot spot, the 8 in the middle of the third row, a solid in one back corner and a stripe in the other">
      <Felt h={196} />
      <Rack rows={EIGHT_RACK} x={170} y={52} r={r} />
      <circle cx={170} cy={52 + 2 * r * Math.sqrt(3)} r={r + 2} fill="none" stroke={INK.object} strokeWidth={3} />
      <L pts={[at(170, 8), at(170, 32)]} arrow color={INK.cue} />
      <T x={182} y={20} anchor="start" size={11.5} color={INK.cue}>Break comes from here</T>
      <SpotMark from={at(100, 52)} to={at(153, 52)} />
      <T x={94} y={48} anchor="end">{['Front ball on', 'the foot spot']}</T>
      <T x={238} y={96} anchor="start" color={INK.object}>{['8 in the', 'middle']}</T>
      <T x={92} y={174} anchor="end">Solid</T>
      <T x={248} y={174} anchor="start">Stripe</T>
      <T x={170} y={190} size={11.5}>The other balls can go anywhere</T>
    </Fig>
  );
}

export function RackNine() {
  const r = 13;
  const step = r * Math.sqrt(3);
  const line = 84;
  const one = (x: number, name: string, onSpot: number) => {
    const y = line - onSpot * step;
    return (
      <g>
        <Felt x={x} y={20} w={164} h={176} />
        <T x={x + 82} y={14} bold>{name}</T>
        <L pts={[at(x + 6, line), at(x + 158, line)]} dash="5 4" color={INK.object} width={1.5} />
        <Rack rows={NINE_RACK} x={x + 82} y={y} r={r} />
      </g>
    );
  };
  return (
    <Fig h={232} label="The 9-ball rack under two rule sets: WPA puts the 9 on the foot spot, CSI puts the 1 there">
      {one(0, 'WPA: 9 on the spot', 2)}
      {one(176, 'CSI: 1 on the spot', 0)}
      <T x={170} y={212} size={11.5} color={INK.object}>Dashed line: level with the foot spot</T>
      <T x={170} y={228} size={11.5} color={INK.dim}>1 in front, 9 in the middle. The break comes from the top.</T>
    </Fig>
  );
}

export function WhereToStand() {
  const stands = (p: Vec2, turn: number) => (
    <g transform={`translate(${p.x} ${p.y}) rotate(${turn})`}>
      <Pic src={person} x={-17} y={-17} w={34} ratio={874 / 890} />
    </g>
  );
  return (
    <Fig h={252} label="Stand to the side or behind the shooter. Do not stand facing them along the line of the shot">
      <path d="M150 126L340 62V190Z" fill={INK.bad} opacity={0.22} />
      <rect x={90} y={62} width={204} height={128} rx={5} fill="#4a2f1d" />
      <rect x={100} y={72} width={184} height={108} fill={INK.felt} />
      <L pts={[at(152, 126), at(276, 126)]} dash="5 4" />
      <g transform="translate(142 126) rotate(90)">
        <Pic src={shooter} x={-30.3} y={0} w={45.3} ratio={490 / 1536} />
      </g>
      <B p={at(149, 126)} r={5.5} />
      <B p={at(228, 126)} r={5.5} id="3" />
      <T x={40} y={176} color={INK.object}>Shooter</T>
      {stands(at(316, 126), -90)}
      {stands(at(150, 32), 180)}
      {stands(at(150, 220), 0)}
      <Tick p={at(178, 32)} good />
      <Tick p={at(178, 220)} good />
      <Tick p={at(316, 100)} good={false} />
      <T x={190} y={36} anchor="start">Off to the side: fine</T>
      <T x={190} y={224} anchor="start">Off to the side: fine</T>
      <T x={316} y={160} size={11.5} color={INK.bad}>{['In their', 'view']}</T>
    </Fig>
  );
}

export function PushOut() {
  const steps = [
    ['Say “push out”', 'and play the cue', 'ball anywhere'],
    ['Opponent looks', 'at what is left'],
    ['Opponent picks', 'who shoots next'],
  ];
  return (
    <Fig h={86} label="Push out in three steps: say push out and play the cue ball anywhere, the opponent looks at what is left, the opponent picks who shoots next">
      {steps.map((words, i) => {
        const x = 54 + i * 116;
        return (
          <g key={words[0]}>
            <Step p={at(x, 14)} k={i + 1} />
            {i < 2 && <L pts={[at(x + 20, 14), at(x + 94, 14)]} arrow color={INK.dim} />}
            <T x={x} y={42} size={12}>{words}</T>
          </g>
        );
      })}
    </Fig>
  );
}

/** Used by the glossary too. */
export const rackAt = (x: number, y: number, r: number): Vec2[] =>
  EIGHT_RACK.flatMap((row, i) => row.map((_, j) => polar(at(x + i * r * Math.sqrt(3), y), 90, (j - (row.length - 1) / 2) * 2 * r)));
