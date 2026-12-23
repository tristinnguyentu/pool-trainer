// Shot library — data + teaching content.
// Imports ONLY from ./constants.ts. No cross-imports of physics/topdown/cueview.

import type { Scene, ShotDef } from './types';

export const SHOTS: ShotDef[] = [
  // ============================================================
  // 1. FUNDAMENTALS — stun, follow, draw on a dead-straight shot
  // ============================================================
  {
    id: 'stop-shot',
    name: 'Stop Shot (Stun)',
    category: 'Fundamentals',
    difficulty: 1,
    description:
      'A straight shot where the cue ball stops at the spot where it hits the object ball. It ' +
      'stops only if it is sliding, not rolling, at that moment. You use it to leave the cue ' +
      'ball in a place you can predict.',
    tips: [
      'Hit about a third of the way down from the center to the edge. The cloth starts the cue ball rolling on the way, and that ' +
        'low hit cancels the roll.',
      'From farther back, hit lower or firmer. The longer or softer the shot, the more roll ' +
        'the cue ball picks up.',
      'Watch the cue ball after the hit. If it creeps forward, it was rolling, so go lower or ' +
        'firmer; if it comes back, do the opposite.',
      'If it drifts sideways, the hit was not quite straight or your tip was left or right of ' +
        'center.',
    ],
    balls: [
      { id: 'cue', x: 35.43, y: 23.58 },
      { id: '1', x: 62, y: 14 },
    ],
    aimSpec: { kind: 'pocket', ball: '1', pocket: 'BR' },
    spin: { sx: 0, sy: -0.63 },
    power: 0.485,
  },
  {
    id: 'follow-shot',
    name: 'Follow Shot',
    category: 'Fundamentals',
    difficulty: 1,
    description:
      'A straight shot where the cue ball rolls on after the object ball. Use it when the next ' +
      'ball is farther up the table.',
    tips: [
      'Hit a little above center. That is often enough, and a small offset makes speed easier ' +
        'to control.',
      'Go no higher than halfway from the center to the top edge. Past that, the tip is likely ' +
        'to slip off.',
      'Set the distance with speed. A straight hit takes most of the cue ball’s speed, so it ' +
        'rolls on only a short way.',
      'Hit too hard and the cue ball can follow the 2 into the pocket. Start soft and add ' +
        'speed.',
    ],
    balls: [
      { id: 'cue', x: 35.43, y: 26.42 },
      { id: '2', x: 62, y: 36 },
    ],
    aimSpec: { kind: 'pocket', ball: '2', pocket: 'TR' },
    spin: { sx: 0, sy: 0.6 },
    power: 0.343,
  },
  {
    id: 'draw-shot',
    name: 'Draw Shot',
    category: 'Fundamentals',
    difficulty: 2,
    description:
      'A straight shot where the cue ball comes back toward you. It must still be spinning ' +
      'backward when it reaches the object ball. Use it when the next ball is behind the shot.',
    tips: [
      'Hit below center with the cue as level as you can. Raising the back of the cue takes ' +
        'away draw.',
      'Go no lower than halfway from the center to the bottom edge. Past that, the tip is ' +
        'likely to slip off.',
      'For more draw, hit a little lower or firmer. The cloth wears backspin off on the way, ' +
        'so long and soft shots lose the most.',
      'If the cue ball stops dead, the backspin ran out just as it arrived. Move closer or hit ' +
        'firmer.',
    ],
    balls: [
      { id: 'cue', x: 64.57, y: 23.58 },
      { id: '3', x: 38, y: 14 },
    ],
    aimSpec: { kind: 'pocket', ball: '3', pocket: 'BL' },
    spin: { sx: 0, sy: -0.75 },
    power: 0.542,
  },

  // ============================================================
  // 2. CUT SHOTS — 15°, 30°, 45° (side), thin 60°
  // ============================================================
  {
    id: 'cut-15',
    name: '15° Cut to the Corner',
    category: 'Cut Shots',
    difficulty: 1,
    description:
      'A slight cut, close to a three-quarter-ball hit: the cue ball covers about three quarters ' +
      'of the object ball as you look at it. Start here to learn the ghost ball, the spot the ' +
      'cue ball must fill at contact.',
    tips: [
      'Picture a ball touching the 4, on the far side from the pocket and in line with it. ' +
        'Send the center of the cue ball to the center of that ball.',
      'Check your aim line: it passes about halfway between the center and the edge of the 4.',
      'Hit about a quarter of the way down from the center, so the cue ball slides into the 4. It then leaves almost ' +
        'square to the 4’s path.',
    ],
    balls: [
      { id: 'cue', x: 55.48, y: 16.64 },
      { id: '4', x: 78, y: 30 },
    ],
    aimSpec: { kind: 'pocket', ball: '4', pocket: 'TR' },
    spin: { sx: 0, sy: -0.45 },
    power: 0.514,
  },
  {
    id: 'cut-30',
    name: '30° Cut to the Corner',
    category: 'Cut Shots',
    difficulty: 2,
    description:
      'A 30° cut is a half-ball hit: the cue ball covers half of the object ball as you look at ' +
      'it. It is the easiest cut to picture, so use it to judge thinner and fuller ones.',
    tips: [
      'Aim the center of the cue ball at the outside edge of the 5. That is a half-ball hit.',
      'Check it against the ghost ball, the spot the cue ball fills at contact. Both should ' +
        'give the same line.',
      'If the 5 keeps missing on the full side, aim slightly thinner. Friction between the ' +
        'balls, called throw, is near its largest at this angle on a slow, sliding hit.',
      'Hit low enough that the cue ball slides into the 5. If it is rolling, it heads for the top-right corner, and that is a scratch.',
    ],
    balls: [
      { id: 'cue', x: 28.85, y: 39.2 },
      { id: '5', x: 60, y: 32 },
    ],
    aimSpec: { kind: 'pocket', ball: '5', pocket: 'BR' },
    spin: { sx: 0, sy: -0.55 },
    power: 0.542,
  },
  {
    id: 'cut-45-side',
    name: '45° Cut to the Side Pocket',
    category: 'Cut Shots',
    difficulty: 3,
    description:
      'A 45° cut into a side pocket, a little fuller than a quarter-ball hit. The side pocket is ' +
      'wider than a corner, but this ball comes at it from an angle, and that makes the opening ' +
      'play smaller.',
    tips: [
      'Aim the center of the cue ball just outside the edge of the 6, by a little less than ' +
        'half the ball’s radius.',
      'Read the miss. Too full and the 6 goes to the far side of the pocket; too thin and it ' +
        'hits the cushion before the pocket.',
      'Check where the cue ball is going. Sliding, it leaves almost square to the 6’s path; ' +
        'rolling, it heads toward the bottom-right corner.',
    ],
    balls: [
      { id: 'cue', x: 14.37, y: 39.33 },
      { id: '6', x: 38, y: 40 },
    ],
    aimSpec: { kind: 'pocket', ball: '6', pocket: 'TM' },
    spin: { sx: 0, sy: 0 },
    power: 0.297,
  },
  {
    id: 'cut-60-thin',
    name: 'Thin 60° Cut',
    category: 'Cut Shots',
    difficulty: 4,
    description:
      'A thin cut that clips about an eighth of the object ball. The object ball leaves with ' +
      'only about half of the cue ball’s speed, and the cue ball keeps most of its own.',
    tips: [
      'Aim the center of the cue ball outside the edge of the 7, by about three quarters of ' +
        'the ball’s radius. Trust that line and stay down.',
      'Hit it firmer than a full shot of the same length. The 7 gets only about half the ' +
        'speed.',
      'Plan for the cue ball first. It is still moving fast when it reaches the top rail.',
    ],
    balls: [
      { id: 'cue', x: 26.64, y: 19.3 },
      { id: '7', x: 22, y: 40 },
    ],
    aimSpec: { kind: 'pocket', ball: '7', pocket: 'TL' },
    spin: { sx: 0, sy: 0 },
    power: 0.542,
  },

  // ============================================================
  // 3. SPIN & ENGLISH — outside/inside cut, draw position,
  //    force follow, stun, 30° rule
  // ============================================================
  {
    id: 'outside-english-cut',
    name: 'Outside English on a Cut',
    category: 'Spin & English',
    difficulty: 3,
    description:
      'English is sidespin. Outside english is on the side away from the direction of the cut: ' +
      'the 8 goes left, so you hit right of center. It can cancel throw, the friction that drags ' +
      'an object ball toward the cue ball’s line, and it changes how the cue ball leaves the ' +
      'rail.',
    tips: [
      'Use a little. The right amount lets the two balls roll off each other like gears, so ' +
        'there is no throw and you can aim at the ghost ball.',
      'With more than that, the throw reverses and the 8 goes thinner. Aim slightly fuller to ' +
        'allow for it.',
      'Watch the cue ball at the bottom rail. Right english sends it off wider to the left and ' +
        'keeps its speed up.',
      'Expect the cue ball to start slightly left of where the cue points. This is called ' +
        'squirt, and every cue has its own amount.',
    ],
    balls: [
      { id: 'cue', x: 52, y: 34 },
      { id: '8', x: 60, y: 22 },
    ],
    aimSpec: { kind: 'pocket', ball: '8', pocket: 'BR' },
    spin: { sx: 0.45, sy: 0 },
    power: 0.383,
  },
  {
    id: 'inside-english-cut',
    name: 'Inside English on a Cut',
    category: 'Spin & English',
    difficulty: 3,
    description:
      'Inside english is sidespin on the same side as the cut: the 9 goes right, so you hit ' +
      'right of center. It does not cancel throw. You use it for what the cue ball does at the ' +
      'rail.',
    tips: [
      'Aim slightly thinner than the ghost ball. Throw still drags the 9 toward the cue ball’s ' +
        'line, so it comes out full.',
      'Watch the cue ball at the top rail. Right english pushes it to the right as it comes ' +
        'off.',
      'Expect the cue ball to start slightly left of where the cue points. Learn how much your ' +
        'own cue does this.',
      'Use it only when you need that rail path. The same shot without english is easier to ' +
        'pot.',
    ],
    balls: [
      { id: 'cue', x: 52, y: 8 },
      { id: '9', x: 70, y: 34 },
    ],
    aimSpec: { kind: 'pocket', ball: '9', pocket: 'TR' },
    spin: { sx: 0.45, sy: 0 },
    power: 0.383,
  },
  {
    id: 'draw-position',
    name: 'Draw for Position',
    category: 'Spin & English',
    difficulty: 3,
    description:
      'A nearly straight pot where you bring the cue ball back for the next shot. The skill is ' +
      'choosing how far it comes back.',
    tips: [
      'Pick a spot for the cue ball before you get down. Judge the shot by how close you ' +
        'finish.',
      'Hit low enough and firm enough that the backspin lasts to the 10. Distance and slow ' +
        'speed both wear it off.',
      'For a medium draw, try a lower hit at an easier speed. That is easier to control than a ' +
        'hard hit nearer the center.',
      'Watch the path. The cue ball starts out sideways, almost square to the 10’s path, then ' +
        'bends back.',
    ],
    balls: [
      { id: 'cue', x: 50.82, y: 24.37 },
      { id: '10', x: 30, y: 12 },
    ],
    aimSpec: { kind: 'pocket', ball: '10', pocket: 'BL' },
    spin: { sx: 0, sy: -0.75 },
    power: 0.542,
  },
  {
    id: 'force-follow',
    name: 'Force Follow',
    category: 'Spin & English',
    difficulty: 3,
    description:
      'A firm shot with a lot of topspin. The cue ball first runs sideways, almost square to the ' +
      'object ball’s path, then bends forward. Use it to send the cue ball a long way after a ' +
      'nearly full hit.',
    tips: [
      'Hit above center, but no higher than halfway to the top edge. Past that, the tip is ' +
        'likely to slip off.',
      'Allow for the bend. The harder you hit, the farther the cue ball runs sideways before ' +
        'it turns forward.',
      'Keep the cue as level as you can.',
      'Try it at medium speed first. A softer shot turns forward sooner and is easier to ' +
        'place.',
    ],
    balls: [
      { id: 'cue', x: 48.04, y: 35.09 },
      { id: '11', x: 74, y: 38 },
    ],
    aimSpec: { kind: 'pocket', ball: '11', pocket: 'TR' },
    spin: { sx: 0, sy: 0.85 },
    power: 0.642,
  },
  {
    id: 'stun-run-through',
    name: 'Stun and the Tangent Line',
    category: 'Spin & English',
    difficulty: 2,
    description:
      'Stun means the cue ball is sliding, with no forward or backward roll, when it hits. On a ' +
      'cut it then leaves along the tangent line, which is square to the object ball’s path. ' +
      'Knowing that line tells you where the cue ball will go.',
    tips: [
      'Find the line before you shoot. Start at the ghost ball and look at a right angle to ' +
        'the 12’s path to the pocket.',
      'Hit about a quarter of the way down from the center, and lower from farther back, so the cue ball is still ' +
        'sliding at contact.',
      'Expect the real path to be a few degrees forward of square. If it bends forward much ' +
        'more, the cue ball was rolling.',
      'Change only the speed and shoot again. A softer hit arrives with some roll and bends ' +
        'forward; a firmer one holds the line.',
    ],
    balls: [
      { id: 'cue', x: 30.49, y: 13.53 },
      { id: '12', x: 58, y: 18 },
    ],
    aimSpec: { kind: 'pocket', ball: '12', pocket: 'BR' },
    spin: { sx: 0, sy: -0.43 },
    power: 0.542,
  },
  {
    id: 'rolling-30',
    name: 'The 30° Rule',
    category: 'Spin & English',
    difficulty: 2,
    description:
      'This is the same setup as the tangent line lesson, but the cue ball is rolling when it hits. A rolling cue ball leaves at ' +
      'about 30° from the line it came in on. Most soft shots roll, so you will use this rule often.',
    tips: [
      'Hold a relaxed V with your first two fingers over the ghost ball. Point one finger along the cue ball’s line, and the other shows ' +
        'where it will go.',
      'Hit above center so the cue ball is rolling from the start.',
      'The rule works from a quarter-ball hit to a three-quarter-ball hit. Fuller or thinner than that, the cue ball turns less.',
      'Play the tangent line lesson from the same spot and mark where each cue ball goes. The space between is what your tip height controls.',
    ],
    balls: [
      { id: 'cue', x: 30.49, y: 13.53 },
      { id: '12', x: 58, y: 18 },
    ],
    aimSpec: { kind: 'pocket', ball: '12', pocket: 'BR' },
    spin: { sx: 0, sy: 0.8 },
    power: 0.383,
  },

  // ============================================================
  // 4. BANK SHOTS — cross-side, cross-corner, long-rail, running english
  // ============================================================
  {
    id: 'bank-cross-side',
    name: 'Cross-Table Bank to the Side',
    category: 'Bank Shots',
    difficulty: 3,
    description:
      'The object ball bounces off the bottom rail and crosses the table into the top side ' +
      'pocket. The mirror line gives you a place to start: the ball leaves the rail at about the ' +
      'angle it arrived. Speed, roll and spin then move it.',
    tips: [
      'Picture the pocket as far below the rail as it is above it. Aim the 13 at that mirror ' +
        'pocket.',
      'Measure from where the center of the ball turns, one ball radius out from the cushion’s ' +
        'nose. The diamonds sit farther back, so a line to a diamond is a different line.',
      'Miss to the right and the bank ran long, so send the 13 into the rail a little farther ' +
        'left. Miss to the left and do the opposite.',
      'Use the same speed every time while you learn. A firmer bank usually comes off ' +
        'straighter, and a softer one wider.',
    ],
    balls: [
      { id: 'cue', x: 35.5, y: 33.5 },
      { id: '13', x: 35, y: 12 },
    ],
    aimSpec: { kind: 'bank', ball: '13', rail: 'bottom', pocket: 'TM' },
    spin: { sx: 0, sy: 0 },
    power: 0.485,
  },
  {
    id: 'bank-cross-corner',
    name: 'Cross-Corner Bank',
    category: 'Bank Shots',
    difficulty: 3,
    description:
      'A one-rail bank off the top rail into the bottom-right corner. The mirror line is where ' +
      'you start, and your table’s cushions tell you the rest.',
    tips: [
      'Picture the corner pocket the same distance beyond the top rail, and aim the 14 at it. ' +
        'Measure from one ball radius out from the cushion’s nose.',
      'If the 14 hits the right rail first, the bank ran long. Send it into the top rail a ' +
        'little sooner.',
      'If it hits the bottom rail first, the bank came up short. Send it into the top rail a ' +
        'little later.',
      'Keep your speed the same from shot to shot. A change of speed changes the angle.',
    ],
    balls: [
      { id: 'cue', x: 42, y: 14 },
      { id: '14', x: 60, y: 35 },
    ],
    aimSpec: { kind: 'bank', ball: '14', rail: 'top', pocket: 'BR' },
    spin: { sx: 0, sy: 0 },
    power: 0.514,
  },
  {
    id: 'bank-long-rail',
    name: 'Long Bank off the End Rail',
    category: 'Bank Shots',
    difficulty: 4,
    description:
      'The object ball bounces off the left end rail and runs the length of the table to the ' +
      'bottom-right corner. After the rail it travels about eight diamonds, so a small error in ' +
      'the angle grows.',
    tips: [
      'Picture the corner pocket the same distance beyond the left rail, and aim the 15 at it. ' +
        'Measure from one ball radius out from the cushion’s nose.',
      'Hit it firmly enough to run the full length. The 15 loses speed at the cushion.',
      'If it hits the bottom rail before the corner, it ran long. Aim higher on the left rail.',
      'If it hits the right rail above the corner, it came up short. Aim lower on the left ' +
        'rail.',
    ],
    balls: [
      { id: 'cue', x: 34.31, y: 39.01 },
      { id: '15', x: 14, y: 30 },
    ],
    aimSpec: { kind: 'bank', ball: '15', rail: 'left', pocket: 'BR' },
    spin: { sx: 0, sy: -0.7 },
    power: 0.542,
  },
  {
    id: 'bank-running-english',
    name: 'Bank with Running English',
    category: 'Bank Shots',
    difficulty: 4,
    description:
      'Running english is spin that turns a ball the way it would roll along the rail, and it ' +
      'makes the bank longer. The cue ball can pass a little spin to the object ball, always in ' +
      'the opposite direction. You use it when the plain bank comes up short.',
    tips: [
      'Learn the plain bank first. Add spin only to change an angle you already know.',
      'The 1 moves left along the bottom rail, so running spin comes from left english on the ' +
        'cue ball. Right english does the opposite and shortens the bank.',
      'The cut itself gives the 1 some spin the wrong way. A little left english only cancels ' +
        'that, and more makes the bank run.',
      'Only a little spin passes to the 1, and this app’s model barely shows the change. Test it on your table: shoot the plain bank, then add left english at the same speed.',
    ],
    balls: [
      { id: 'cue', x: 83.11, y: 36.6 },
      { id: '1', x: 70, y: 14 },
    ],
    aimSpec: { kind: 'bank', ball: '1', rail: 'bottom', pocket: 'TL' },
    spin: { sx: -0.5, sy: 0 },
    power: 0.569,
  },

  // ============================================================
  // 5. KICK SHOTS — one-rail full hit, kick to the opposite end
  // ============================================================
  {
    id: 'kick-one-rail',
    name: 'One-Rail Kick (Full Hit)',
    category: 'Kick Shots',
    difficulty: 3,
    description:
      'On a kick, the cue ball hits a rail before it hits the object ball. You need it when ' +
      'another ball blocks the straight path. Here the path is open, so you can learn the angle.',
    tips: [
      'Picture the 2 the same distance below the bottom rail, and aim the cue ball at it. ' +
        'Measure from one ball radius out from the cushion’s nose.',
      'Use that line as a start. A cue ball that is rolling at the rail comes off wider than ' +
        'one that is sliding.',
      'If the cue ball comes off too wide, hit the rail a little nearer to you. If it comes ' +
        'off too straight, hit it farther away.',
      'Keep the tip on the center line, left to right. Sidespin changes the angle off the ' +
        'rail.',
    ],
    balls: [
      { id: 'cue', x: 30, y: 15 },
      { id: '2', x: 70, y: 35 },
    ],
    aimSpec: { kind: 'kick', ball: '2', rail: 'bottom' },
    spin: { sx: 0, sy: 0 },
    power: 0.454,
  },
  {
    id: 'kick-opposite-end',
    name: 'Kick to the Opposite End',
    category: 'Kick Shots',
    difficulty: 4,
    description:
      'A long kick off the top rail to a ball near the top-right corner. The cue ball travels ' +
      'about six diamonds to the rail and only a few inches after it, so where it meets the rail ' +
      'matters most.',
    tips: [
      'Picture the 3 the same distance above the top rail, and aim the cue ball at it. Measure ' +
        'from one ball radius out from the cushion’s nose.',
      'Pick the exact spot on the rail and watch whether you hit it. Over this distance, a ' +
        'small aiming error moves that spot a lot.',
      'Use enough speed that some ball still reaches a rail after the hit. If none does and ' +
        'nothing is potted, it is a foul.',
      'Avoid sidespin. It changes both the start of the path and the angle off the rail.',
    ],
    balls: [
      { id: 'cue', x: 15, y: 10 },
      { id: '3', x: 85, y: 45 },
    ],
    aimSpec: { kind: 'kick', ball: '3', rail: 'top' },
    spin: { sx: 0, sy: 0 },
    power: 0.542,
  },

  // ============================================================
  // 6. ADVANCED — combination, carom off the tangent line, frozen rail
  // ============================================================
  {
    id: 'combo-basic',
    name: 'Basic Combination',
    category: 'Advanced',
    difficulty: 4,
    description:
      'The cue ball sends the 4 into the 12, and the 12 goes in the corner. A small error on the ' +
      'first ball grows on the second, so look for combinations that are short and nearly ' +
      'straight.',
    tips: [
      'Work backward. Find the spot the 4 must fill to send the 12 to the pocket, then aim the ' +
        '4 at that spot.',
      'Then aim the cue ball at the 4 as if that spot were its pocket.',
      'Leave out sidespin. It throws the 4 off line, and the 12 multiplies the error.',
      'If the 12 misses on the full side, aim the 4 slightly thinner. Throw is stronger on ' +
        'slow shots.',
    ],
    balls: [
      { id: 'cue', x: 36.27, y: 28.67 },
      { id: '4', x: 60.13, y: 24.91 },
      { id: '12', x: 80, y: 15 },
    ],
    aimSpec: { kind: 'combo', first: '4', second: '12', pocket: 'BR' },
    spin: { sx: 0, sy: 0 },
    power: 0.454,
  },
  {
    id: 'carom-tangent',
    name: 'Carom off the Tangent Line',
    category: 'Advanced',
    difficulty: 5,
    description:
      'The 5 goes in the top-right corner, and the cue ball glances off it into the 13. It works ' +
      'because a cue ball that is sliding at contact leaves along the tangent line, almost ' +
      'square to the 5’s path.',
    tips: [
      'Hit about a quarter of the way down from the center, so the cue ball is sliding, not rolling, when it reaches the ' +
        '5.',
      'If the cue ball passes the 13 on the side nearer the top-right corner, it was rolling. ' +
        'Hit lower or firmer.',
      'If it passes on the other side, it still had backspin. Hit a little higher.',
      'Expect to hit the 13 slightly off center. The real path is a few degrees forward of ' +
        'square.',
    ],
    balls: [
      { id: 'cue', x: 27.09, y: 31.85 },
      { id: '5', x: 55, y: 30 },
      { id: '13', x: 59.43, y: 14.46 },
    ],
    aimSpec: { kind: 'pocket', ball: '5', pocket: 'TR' },
    spin: { sx: 0, sy: -0.55 },
    power: 0.514,
  },
  {
    id: 'frozen-rail',
    name: 'Frozen-to-the-Rail Cut',
    category: 'Advanced',
    difficulty: 3,
    description:
      'The object ball is touching the bottom rail, and you cut it along the rail to the corner. What decides the shot is whether you hit the ball or the rail first.',
    tips: [
      'On a soft, rolling shot like this one there is little throw, so hitting the 6 and the rail almost together can work.',
      'On a firmer shot where the cue ball slides, throw pushes the 6 into the rail and it can bounce out. Without sidespin, touch the rail just before the 6.',
      'If the 6 comes off the rail, look at where the cue ball landed first. Move that spot a little and try again.',
      'When you come in at a steep angle to the rail, inside english helps. Here that is left of center, and it carries the cue ball along the rail toward the 6.',
    ],
    balls: [
      { id: 'cue', x: 60, y: 12 },
      { id: '6', x: 78, y: 1.125 },
    ],
    aimSpec: { kind: 'pocket', ball: '6', pocket: 'BR' },
    spin: { sx: 0, sy: 0 },
    power: 0.383,
  },
];

export function getShot(id: string): ShotDef | undefined {
  return SHOTS.find((s) => s.id === id);
}

/**
 * Deep-copies a ShotDef's balls into a fresh scene. No shared references with the ShotDef.
 */
export function buildScene(shotDef: ShotDef): Scene {
  return {
    balls: shotDef.balls.map((b) => ({ id: b.id, x: b.x, y: b.y, pocketed: false })),
    shot: shotDef,
    aim: {
      angleOffsetDeg: 0,
      power: shotDef.power,
      spin: { sx: shotDef.spin.sx, sy: shotDef.spin.sy },
    },
  };
}
