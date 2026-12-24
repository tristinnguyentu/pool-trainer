// The glossary's table map and small pictures, and the practice path's setups.
import type { ReactNode } from 'react';
import { pocketAimPoint } from '../../engine/constants';
import { ghostBallPos } from '../../engine/physics';
import { getShot } from '../../engine/shots';
import type { Guides, Spin, Vec2 } from '../../engine/types';
import { Arc, at, B, ballSize, Cue, Fig, Ghost, INK, L, polar, Square, Step, T, Table, tableHeight, type Win } from './kit';
import { afterHit, play, trim } from './paths';
import { EIGHT_RACK, rackAt } from './table';

export function TableMap() {
  const y = 40;
  const h = tableHeight();
  return (
    <Fig h={y + h + 44} label="The named parts of a table: kitchen, head string, head, center and foot spots, corner and side pockets, rails, cushion nose and diamonds">
      <Table y={y}>
        {(p) => {
          const spot = (x: number) => <circle cx={p(at(x, 25)).x} cy={p(at(x, 25)).y} r={3} fill={INK.text} />;
          const a = p(at(0, 50));
          const b = p(at(25, 0));
          return (
            <>
              <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} fill={INK.cue} opacity={0.28} />
              <L pts={[p(at(25, 0)), p(at(25, 50))]} color={INK.object} />
              {spot(25)}
              {spot(50)}
              {spot(75)}
              <T x={(a.x + b.x) / 2} y={64} bold>Kitchen</T>
              <T x={p(at(50, 25)).x} y={112}>Center spot</T>
              <T x={p(at(75, 25)).x} y={78}>{['Foot spot']}</T>
              <T x={b.x + 6} y={90} anchor="start">Head spot</T>
              <T x={p(at(75, 25)).x} y={130} size={11.5}>{['Rack the', 'balls here']}</T>
            </>
          );
        }}
      </Table>
      <T x={93} y={14} color={INK.object}>Head string</T>
      <L pts={[at(93, 19), at(93, y + 20)]} color={INK.object} width={1.3} />
      <T x={170} y={14}>Side pocket</T>
      <L pts={[at(170, 19), at(170, y + 6)]} width={1.3} color={INK.dim} />
      <T x={338} y={14} anchor="end">Corner pocket</T>
      <L pts={[at(318, 19), at(322, y + 8)]} width={1.3} color={INK.dim} />
      <L pts={[at(55, y + h + 18), at(55, y + h - 1)]} width={1.3} color={INK.dim} />
      <T x={55} y={y + h + 32}>Diamond</T>
      <L pts={[at(152, y + h + 18), at(152, y + h - 5)]} width={1.3} color={INK.dim} />
      <T x={152} y={y + h + 32}>Rail</T>
      <L pts={[at(262, y + h + 18), at(262, y + h - 17)]} width={1.3} color={INK.dim} />
      <T x={262} y={y + h + 32}>Nose of the cushion</T>
    </Fig>
  );
}

// ---- Small pictures beside glossary terms, 132 by 76 -----------------------------------------------------------------

function Mini({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="fig-mini" viewBox="0 0 132 76" role="img" aria-label={label}>
      <rect width={132} height={76} rx={6} fill={INK.felt} />
      {children}
    </svg>
  );
}
const Hole = ({ p }: { p: Vec2 }) => <circle cx={p.x} cy={p.y} r={10} fill="#0b0b0b" />;
const TopRail = () => <rect width={132} height={10} rx={4} fill="#256b44" />;
const C = INK.cue;
const O = INK.object;

export const MiniRack = () => (
  <Mini label="Fifteen balls in a triangle">
    {rackAt(48, 38, 6).map((p, i) => <B key={i} p={p} r={6} id={String(EIGHT_RACK.flat()[i])} />)}
  </Mini>
);
export const MiniBreak = () => (
  <Mini label="The cue ball driving into the rack">
    <L pts={[at(20, 38), at(66, 38)]} color={C} arrow />
    {rackAt(80, 38, 5).map((p, i) => <B key={i} p={p} r={5} id={String(EIGHT_RACK.flat()[i])} />)}
    <B p={at(18, 38)} r={6} />
  </Mini>
);
export const MiniCut = () => {
  const g = polar(at(76, 34), 210, 16);
  return (
    <Mini label="A cue ball hitting the object ball off center, and the two leaving in different directions">
      <L pts={[at(12, g.y), g]} color={C} />
      <L pts={[at(76, 34), polar(at(76, 34), 30, 46)]} color={O} arrow />
      <L pts={[g, polar(g, -46, 34)]} color={C} arrow />
      <B p={at(76, 34)} r={8} id="1" />
      <B p={g} r={8} />
    </Mini>
  );
};
export const MiniBank = () => (
  <Mini label="The object ball hitting a rail, then going into a pocket">
    <TopRail />
    <Hole p={at(120, 68)} />
    <L pts={[at(44, 60), at(80, 18), at(116, 60)]} color={O} arrow />
    <L pts={[at(14, 68), at(35, 68)]} color={C} />
    <B p={at(46, 56)} r={8} id="1" />
    <B p={at(14, 68)} r={7} />
  </Mini>
);
export const MiniKick = () => (
  <Mini label="The cue ball hitting a rail, then hitting the object ball">
    <TopRail />
    <L pts={[at(20, 62), at(62, 18), at(98, 55)]} color={C} arrow />
    <B p={at(18, 64)} r={8} />
    <B p={at(106, 62)} r={8} id="1" />
  </Mini>
);
export const MiniLongShort = () => {
  const hit = at(60, 17);
  return (
    <Mini label="Off a rail: long is wider than the mirror angle, short is straighter back">
      <TopRail />
      <L pts={[at(24, 66), hit]} color={C} />
      <L pts={[hit, at(94, 64)]} dash="4 3" width={1.5} />
      <L pts={[hit, at(112, 46)]} color={INK.good} arrow />
      <L pts={[hit, at(74, 60)]} color={INK.bad} arrow />
      <T x={114} y={60} size={11.5} color={INK.good}>long</T>
      <T x={66} y={73} size={11.5} color={INK.bad}>short</T>
      <B p={hit} r={7} />
    </Mini>
  );
};
export const MiniCarom = () => (
  <Mini label="The cue ball glancing off one ball and going on to hit another">
    <L pts={[at(14, 58), at(54, 44)]} color={C} />
    <L pts={[at(54, 44), at(92, 20)]} color={C} arrow />
    <B p={at(62, 58)} r={8} id="1" />
    <B p={at(54, 44)} r={8} />
    <B p={at(106, 15)} r={8} id="9" />
  </Mini>
);
export const MiniCombo = () => (
  <Mini label="The cue ball hits one object ball, which knocks a second one into the pocket">
    <Hole p={at(122, 14)} />
    <L pts={[at(14, 62), at(42, 51)]} color={C} />
    <L pts={[at(50, 47), at(76, 35)]} color={O} arrow />
    <L pts={[at(86, 31), at(117, 16)]} color={O} arrow />
    <B p={at(14, 62)} r={8} />
    <B p={at(48, 48)} r={8} id="1" />
    <B p={at(86, 31)} r={8} id="9" />
  </Mini>
);
const Face = ({ dots, slip }: { dots: Vec2[]; slip?: boolean }) => (
  <>
    <circle cx={66} cy={38} r={31} fill="#f4f1e8" />
    <circle cx={66} cy={38} r={15.5} fill="none" stroke="#a02a22" strokeWidth={1.4} strokeDasharray="3 2" />
    {dots.map((d) => <circle key={d.x} cx={66 + d.x} cy={38 + d.y} r={5} fill={slip ? '#d1342f' : INK.chalk} />)}
  </>
);
export const MiniEnglish = () => (
  <Mini label="The cue ball's face with tip spots left and right of center">
    <Face dots={[at(-10, 0), at(10, 0)]} />
  </Mini>
);
export const MiniMiscue = () => (
  <Mini label="The cue ball's face with a tip spot outside the safe ring">
    <Face dots={[at(17, 17)]} slip />
  </Mini>
);
export const MiniRunning = () => {
  const hit = at(50, 18);
  return (
    <Mini label="Running english sends the cue ball off the rail wider than it would go without it">
      <TopRail />
      <L pts={[at(22, 66), hit]} color={C} />
      <L pts={[hit, at(82, 66)]} dash="4 3" width={1.5} />
      <L pts={[hit, at(112, 58)]} color={INK.good} arrow />
      <L pts={[7, 6, 5, 4, 3, 2, 1, 0].map((i) => polar(hit, 150 - i * 14, 13))} color={INK.good} arrow width={1.6} />
      <B p={hit} r={8} />
    </Mini>
  );
};
const Straight = ({ go }: { go: number }) => (
  <>
    <L pts={[at(66, 34), at(124, 34)]} color={O} arrow width={1.6} />
    <Ghost p={at(50, 34)} r={8} />
    <B p={at(66, 34)} r={8} id="1" />
    {go !== 0 && <L pts={[at(50, 56), at(50 + go, 56)]} color={C} arrow width={2.6} />}
    <B p={at(50 + go, 34)} r={8} />
  </>
);
export const MiniFollow = () => <Mini label="The cue ball goes on forward after the hit"><Straight go={42} /></Mini>;
export const MiniDraw = () => <Mini label="The cue ball comes back after the hit"><Straight go={-34} /></Mini>;
export const MiniRoll = () => (
  <Mini label="A ball rolling forward without sliding">
    <rect y={56} width={132} height={4} fill="#1d5a38" />
    <B p={at(44, 42)} r={14} />
    <L pts={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => polar(at(44, 42), 150 - i * 16, 20))} color={INK.good} arrow />
    <L pts={[at(68, 42), at(118, 42)]} color={C} arrow />
  </Mini>
);
const MiniHit = ({ out, color, mark }: { out: number; color: string; mark: 'square' | 'arc' }) => {
  const ball = at(64, 48);
  const g = polar(ball, 150, 16);
  return (
    <>
      <L pts={[at(8, g.y), g]} color={C} />
      <L pts={[ball, polar(ball, -30, 48)]} color={O} arrow width={1.6} />
      {mark === 'arc' && <L pts={[g, polar(g, 0, 76)]} dash="4 3" width={1.4} />}
      <L pts={[g, polar(g, out, mark === 'arc' ? 62 : 38)]} color={color} arrow width={2.4} />
      {mark === 'square' ? <Square p={g} deg={-30} size={16} /> : <Arc p={g} r={38} from={0} to={out} />}
      <B p={ball} r={8} id="1" />
      <B p={g} r={8} />
    </>
  );
};
export const MiniStun = () => <Mini label="On a cut, a sliding cue ball leaves almost square to the object ball's path"><MiniHit out={57} color={C} mark="square" /></Mini>;
export const MiniTangent = () => <Mini label="The tangent line, at a right angle to the object ball's path"><MiniHit out={60} color={INK.text} mark="square" /></Mini>;
export const MiniThirty = () => <Mini label="A rolling cue ball turns about 30 degrees from the line it came in on"><MiniHit out={33} color={INK.good} mark="arc" /></Mini>;
export const MiniGhost = () => {
  const ball = at(78, 32);
  const g = polar(ball, 207, 18);
  return (
    <Mini label="A dashed ball touching the object ball on the side away from the pocket">
      <Hole p={at(122, 10)} />
      <L pts={[g, at(118, 12)]} dash="4 3" color={O} />
      <L pts={[at(20, 62), polar(g, 208, 9)]} color={C} />
      <Ghost p={g} r={9} />
      <B p={ball} r={9} id="1" />
      <B p={at(18, 63)} r={8} />
    </Mini>
  );
};
export const MiniThrow = () => {
  const ball = at(66, 44);
  const g = polar(ball, 210, 22);
  return (
    <Mini label="The object ball leaving a little fuller than the line through the two centers">
      <L pts={[at(8, g.y), g]} color={C} />
      <L pts={[ball, polar(ball, 30, 60)]} dash="4 3" width={1.4} />
      <L pts={[ball, polar(ball, 18, 60)]} color={O} arrow width={2.4} />
      <B p={ball} r={11} id="1" />
      <B p={g} r={11} />
    </Mini>
  );
};
export const MiniSquirt = () => (
  <Mini label="With right english the cue ball starts a little to the left of the cue's line">
    <L pts={[at(44, 42), at(126, 42)]} dash="4 3" width={1.4} />
    <L pts={[at(44, 42), at(122, 27)]} color={C} arrow width={2.4} />
    <Cue tip={at(31, 47)} deg={0} len={31} w={6} />
    <B p={at(42, 42)} r={11} />
  </Mini>
);
export const MiniShape = () => (
  <Mini label="The cue ball stopping in an area that makes the next ball easy">
    <Hole p={at(122, 10)} />
    <Hole p={at(122, 68)} />
    <ellipse cx={52} cy={26} rx={20} ry={13} fill={INK.good} opacity={0.35} />
    <L pts={[at(16, 64), at(62.6, 48.9)]} color={C} />
    <L pts={[at(80, 54), at(114, 65)]} color={O} arrow width={1.6} />
    <L pts={[at(62.6, 48.9), at(56, 31)]} color={C} arrow />
    <B p={at(76, 53)} r={7} id="1" />
    <B p={at(94, 17)} r={7} id="2" />
    <Ghost p={at(52, 24)} r={7} />
    <B p={at(16, 64)} r={7} />
  </Mini>
);
export const MiniSafety = () => (
  <Mini label="The cue ball left behind other balls, so the way to the next ball is blocked">
    <L pts={[at(22, 38), at(54, 38)]} color={INK.bad} dash="4 3" />
    <B p={at(16, 38)} r={8} />
    <B p={at(64, 29)} r={8} id="4" />
    <B p={at(64, 46)} r={8} id="7" />
    <B p={at(114, 38)} r={8} id="1" />
  </Mini>
);
export const MiniScratch = () => (
  <Mini label="The cue ball going into a pocket">
    <Hole p={at(116, 14)} />
    <L pts={[at(22, 60), at(109, 18)]} color={INK.bad} arrow />
    <B p={at(20, 61)} r={8} />
  </Mini>
);

// ---- Practice path ---------------------------------------------------------------------------------------------------

export function Roadmap() {
  const stops = ['Stroke', 'Stop', 'Cuts', 'Follow, draw', 'Paths', 'English', 'Banks, kicks', 'Play a table'];
  const spot = (i: number) => at(i < 4 ? 42 + i * 85 : 297 - (i - 4) * 85, i < 4 ? 22 : 90);
  return (
    <Fig h={126} label={`The eight stages in order: ${stops.join(', ')}`}>
      <L pts={[spot(0), spot(3), at(335, 40), at(335, 72), spot(4), spot(7)]} color={INK.felt} width={7} />
      {stops.map((name, i) => (
        <g key={name}>
          <Step p={spot(i)} k={i + 1} />
          <T x={spot(i).x} y={spot(i).y + 26}>{name}</T>
        </g>
      ))}
    </Fig>
  );
}

export function StageStroke() {
  return (
    <Fig h={tableHeight()} label="The cue ball in the middle of the kitchen, sent straight up the table and back to the tip">
      <Table>
        {(p) => {
          const c = p(at(20, 25));
          const end = p(at(98.8, 25)).x;
          return (
            <>
              <L pts={[p(at(25, 0)), p(at(25, 50))]} dash="4 4" width={1.2} />
              <L pts={[at(c.x, c.y - 5), at(end, c.y - 5)]} color={C} arrow />
              <L pts={[at(end, c.y + 5), at(c.x + 12, c.y + 5)]} color={INK.good} arrow />
              <Cue tip={at(c.x - 8, c.y)} deg={0} len={c.x - 8} w={5} />
              <B p={c} r={7} />
              <T x={205} y={c.y - 16}>Straight up the middle</T>
              <T x={205} y={c.y + 24} color={INK.good}>and back to your tip</T>
              <T x={54} y={40} size={11.5}>Kitchen</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

/** A lesson's own setup and the paths it makes. */
function Lesson({ id, x = 0, y = 0, w, win, length = 40, spin, mph, line = C }: { id: string; x?: number; y?: number; w?: number; win?: Win; length?: number; spin?: Spin; mph?: number; line?: string }) {
  const shot = getShot(id)!;
  const g: Guides = play({ balls: shot.balls, aim: shot.aimSpec, mph: mph ?? 1 + 17 * shot.power ** 2, spin: spin ?? shot.spin });
  return (
    <Table x={x} y={y} w={w} win={win}>
      {(p, inch) => {
        const r = ballSize(inch, w && w < 200 ? 3.6 : 5.5);
        const hit = g.ghost;
        const before = hit ? g.paths.cue.slice(0, g.paths.cue.findIndex((q) => Math.hypot(q.x - hit.x, q.y - hit.y) < 1) + 1) : [];
        return (
          <>
            {before.length > 1 && <L pts={trim(before).map(p)} color={C} width={1.8} />}
            {shot.balls.filter((b) => b.id !== 'cue' && (g.paths[b.id]?.length ?? 0) > 2).map((b) => (
              <L key={b.id} pts={trim(g.paths[b.id], 130).map(p)} color={O} arrow width={1.8} />
            ))}
            {length > 0 && afterHit(g, length).length > 2 && <L pts={afterHit(g, length).map(p)} color={line} arrow width={1.8} />}
            {hit && <Ghost p={p(hit)} r={r} />}
            {shot.balls.map((b) => <B key={b.id} p={p(at(b.x, b.y))} r={r} id={b.id} />)}
          </>
        );
      }}
    </Table>
  );
}

export function StageStop() {
  return (
    <Fig h={tableHeight()} label="The Stop Shot setup: a short straight shot where the cue ball stays at the dashed circle">
      <Lesson id="stop-shot" length={0} />
      <T x={170} y={34}>Cue ball stays at the dashed circle</T>
    </Fig>
  );
}

export function StageCuts() {
  const cuts: [string, string][] = [['cut-15', '15°'], ['cut-30', '30°'], ['cut-45-side', '45°'], ['cut-60-thin', '60°']];
  return (
    <Fig h={232} label="The four cut lessons in order: 15, 30, 45 and 60 degrees">
      {cuts.map(([id, name], i) => (
        <g key={id}>
          <T x={(i % 2) * 176 + 82} y={Math.floor(i / 2) * 118 + 13} bold>{name}</T>
          <Lesson id={id} x={(i % 2) * 176} y={Math.floor(i / 2) * 118 + 19} w={164} length={0} />
        </g>
      ))}
    </Fig>
  );
}

export function StageFollowDraw() {
  const zones: [string, number, string][] = [['Draw', 33, INK.bad], ['Stop', 47.7, INK.text], ['Follow', 68, INK.good]];
  return (
    <Fig h={tableHeight()} label="One straight shot with three targets for the cue ball: behind the hit for draw, at the hit for stop, past it for follow">
      <Table>
        {(p, inch) => {
          const r = ballSize(inch, 6);
          return (
            <>
              {zones.map(([name, x, color]) => (
                <g key={name}>
                  <circle cx={p(at(x, 25)).x} cy={p(at(x, 25)).y} r={17} fill={color} opacity={0.32} />
                  <T x={p(at(x, 25)).x} y={p(at(x, 25)).y + 34} color={color} bold>{name}</T>
                </g>
              ))}
              <L pts={[p(at(18, 25)), p(at(45, 25))]} color={C} />
              <B p={p(at(18, 25))} r={r} />
              <B p={at(p(at(47.7, 25)).x + 2 * r, p(at(50, 25)).y)} r={r} id="1" />
              <Ghost p={p(at(47.7, 25))} r={r} />
              <T x={170} y={42}>Pick a target before you shoot</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

export function StagePaths() {
  const shot = getShot('stun-run-through')!;
  const run = (mph: number, sy: number) => play({ balls: shot.balls, aim: shot.aimSpec, mph, spin: { sx: 0, sy } });
  const stun = run(6, -0.43);
  const roll = run(3.5, 0.8);
  return (
    <Fig h={tableHeight()} label="One setup, two paths: sliding along the tangent line, rolling along the 30 degree line">
      <Table>
        {(p, inch) => {
          const r = ballSize(inch, 5.5);
          return (
            <>
              <L pts={[p(at(shot.balls[0].x, shot.balls[0].y)), p(stun.ghost!)]} color={C} />
              <L pts={trim(stun.paths['12'], 60).map(p)} color={O} arrow width={1.8} />
              <L pts={afterHit(stun, 27).map(p)} arrow width={2.6} />
              <L pts={afterHit(roll, 32).map(p)} color={INK.good} arrow width={2.6} />
              {shot.balls.map((b) => <B key={b.id} p={p(at(b.x, b.y))} r={r} id={b.id} />)}
              <B p={p(stun.ghost!)} r={r} opacity={0.7} />
              <T x={196} y={52} anchor="end">Sliding: 90° rule</T>
              <T x={270} y={78} anchor="start" color={INK.good}>{['Rolling:', '30° rule']}</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}

export function StageEnglish() {
  return (
    <Fig h={118} label="The two english lessons: Outside English and Inside English">
      <T x={82} y={13} bold>Outside english</T>
      <Lesson id="outside-english-cut" y={19} w={164} length={60} />
      <T x={258} y={13} bold>Inside english</T>
      <Lesson id="inside-english-cut" x={176} y={19} w={164} length={60} />
    </Fig>
  );
}

export function StageBanks() {
  return (
    <Fig h={118} label="A bank, where the object ball hits a rail first, and a kick, where the cue ball does">
      <T x={82} y={13} bold>Bank</T>
      <Lesson id="bank-cross-side" y={19} w={164} length={0} />
      <T x={258} y={13} bold>Kick</T>
      <KickPicture x={176} y={19} w={164} />
    </Fig>
  );
}

function KickPicture({ x, y, w }: { x: number; y: number; w: number }) {
  const shot = getShot('kick-one-rail')!;
  const g = play({ balls: shot.balls, aim: shot.aimSpec, mph: 1 + 17 * shot.power ** 2, spin: shot.spin });
  const target = shot.balls.find((b) => b.id !== 'cue')!;
  const hit = g.paths.cue.findIndex((q) => Math.hypot(q.x - target.x, q.y - target.y) < 2.6);
  return (
    <Table x={x} y={y} w={w}>
      {(p, inch) => {
        const r = ballSize(inch, 3.6);
        return (
          <>
            <L pts={trim(g.paths.cue.slice(0, hit + 1)).map(p)} color={C} arrow width={1.8} />
            {shot.balls.map((b) => <B key={b.id} p={p(at(b.x, b.y))} r={r} id={b.id} />)}
          </>
        );
      }}
    </Table>
  );
}

/** Three balls that can be run with three stop shots: each one leaves the cue ball straight on the next. */
export function runPlan() {
  const one = at(82, 38);
  const g1 = ghostBallPos(one, pocketAimPoint('TR'));
  const mix = (a: Vec2, b: Vec2, k: number) => at(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
  const two = mix(g1, pocketAimPoint('BM'), 0.5);
  const g2 = ghostBallPos(two, pocketAimPoint('BM'));
  const three = mix(g2, pocketAimPoint('TM'), 0.5);
  const start = mix(g1, one, -9);
  return { start, stops: [g1, g2], balls: [one, two, three], pockets: [pocketAimPoint('TR'), pocketAimPoint('BM'), pocketAimPoint('TM')] };
}

export function StageTable() {
  const { start, stops, balls, pockets } = runPlan();
  return (
    <Fig h={tableHeight()} label="Three balls planned as three stop shots: each stop leaves the cue ball straight behind the next ball">
      <Table>
        {(p, inch) => {
          const r = ballSize(inch, 7.5);
          const from = [start, ...stops];
          return (
            <>
              {balls.map((b, i) => (
                <g key={i}>
                  <L pts={[p(from[i]), p(b)]} color={C} width={1.8} />
                  <L pts={[p(b), p(pockets[i])]} color={O} arrow width={1.8} />
                </g>
              ))}
              {stops.map((s, i) => <Ghost key={i} p={p(s)} r={r} />)}
              {balls.map((b, i) => <B key={i} p={p(b)} r={r} id={String(i + 1)} />)}
              <B p={p(start)} r={r} />
              <T x={24} y={62} anchor="start">{['Three stop shots.', 'Each one leaves the', 'cue ball (dashed)', 'straight on the next.']}</T>
            </>
          );
        }}
      </Table>
    </Fig>
  );
}
