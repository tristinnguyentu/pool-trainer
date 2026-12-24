# Pool Trainer — Module Contract Spec

A browser app for visualizing practical pool shots (cuts, banks, kicks, spin/english, combos)
from two synchronized angles: a **top-down** table view and a **cue view** (perspective from
behind the cue ball, sighting down the shot line).

**Stack:** Vite + React + TypeScript (strict), `<canvas>` for both views. Vitest for tests.
Engine modules share table geometry and typed scene contracts.

## Stack (Vite/React/TS layout)

- Build tooling: Vite (`vite.config.ts`, dev server on port 5174), TypeScript project references
  (`tsconfig.json` → `tsconfig.app.json` for `src/`, `tsconfig.node.json` for `vite.config.ts`),
  strict mode on. `npm run dev` / `build` / `preview` / `test` map to `vite` / `tsc -b && vite
  build` / `vite preview` / `vitest run`.
- `src/engine/types.ts` — shared TS interfaces/types for the data shapes below (`Ball`, `Spin`,
  `Aim`, `AimSpec`, `ShotDef`, `Scene`, `Guides`, `SimEvent`, `SimResult`, `Frame`, `View`).
- `src/engine/constants.ts` — table, pockets, cushion segments and palette.
- `src/engine/physics.ts` — aiming and deterministic mechanics.
- `src/engine/shots.ts` — shot library. Engine modules import constants and types;
  physics and shots do not import each other.
- `src/render/topdown.ts`, `src/render/cueview.ts` — canvas renderers.
- `src/main.tsx` — React entry point; `src/ui/` holds controls, playback and canvas hosts.
- `tests/shots.test.ts` — Vitest shot audit (every shot in `SHOTS` pots its intended target;
  determinism check; stop-shot check).
- `src/engine/mirror.ts` — mirror-system walkthrough geometry: `mirrorWalkthrough(scene, guides)`
  returns `MirrorWalkthrough | null` (non-null only for aimSpec kinds `bank`/`kick`): the phantom
  target (the guides' mirror point), the phantom pocket center (banks), the bank/kick point where
  the subject→phantom line crosses the rail line, and the perpendicular rail distance. `View`
  has an optional `mirror: { data, step: 1..5 }` field; when set, `renderTopDown` zooms out to
  fit the real table plus the ghosted mirror table folded over the bank rail and draws cumulative
  construction layers per step (1 goal → 2 phantom + equal distances → 3 straight line + bank
  point → 4 folded path + equal-angle arcs → 5 normal aiming guides). Ball dragging is disabled
  while a walkthrough is active. UI: `src/ui/MirrorWalkthroughPanel.tsx` (step dots, captions,
  Back/Next/Exit), tested by `tests/mirror.test.ts`.

## Units & coordinates

- World units: **inches**. Playing surface `TABLE.W = 100` (x, long axis) × `TABLE.H = 50` (y). 9-ft table.
- Origin bottom-left of the playing surface; +x right, +y up (renderers flip y for canvas as needed).
- Ball radius `BALL_R = 1.125`.
- For the 3D cue view: z is up; ball centers sit at z = BALL_R; the cloth is z = 0.
- Angles: radians, standard math convention (0 = +x, CCW positive).

## Core data shapes

```js
// A ball
{ vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, id: 'cue' | '1'..'15', x, y, pocketed: false }

// scene — the single source of truth held by the React UI
scene = {
  balls: [Ball, ...],                    // cue ball always present, id 'cue'
  shot,                                  // the active ShotDef from shots.ts (see below)
  aim: {
    angleOffsetDeg: 0,                   // user nudge, added to the resolved aim angle
    power: 0.55,                         // 0..1, quadratic speed mapping
    spin: { sx: 0, sy: 0 },             // sx: side english, -1(left tip)..+1(right tip)
  },                                     // sy: vertical, -1(draw/bottom)..+1(follow/top)
}

// ShotDef — one entry in the shot library
{
  id: 'cut-30',
  name: '30° Cut to the Corner',
  category: 'Cut Shots',                 // grouping key for the sidebar
  difficulty: 2,                         // 1..5
  description: '1–3 sentence overview of the shot and why it matters.',
  tips: ['aiming tip', 'common mistake', 'feel cue'],   // 2–4 strings
  balls: [ {id:'cue', x:25, y:25}, {id:'3', x:60, y:32} ],
  aimSpec: { ... },                      // see Aim specs
  spin: { sx: 0, sy: 0 },               // recommended starting spin
  power: 0.5,                            // recommended starting power
}

// Aim specs (resolved to a cue-ball direction by physics.resolveAimAngle)
{ kind: 'angle',  angle: 1.23 }                          // explicit radians
{ kind: 'pocket', ball: '3', pocket: 'TR' }              // ghost-ball aim: send ball to pocket
{ kind: 'bank',   ball: '3', rail: 'top', pocket: 'BR' } // one-rail bank via mirror system
{ kind: 'kick',   ball: '3', rail: 'bottom' }            // cue ball kicks off rail into ball
{ kind: 'combo',  first: '2', second: '9', pocket: 'TR' }// cue -> first -> second -> pocket
```

Pocket ids: `BL BM BR TL TM TR` (bottom-left/middle/right, top-...), see `POCKETS` in constants.

## `src/engine/physics.ts` — required exports

```js
export function aimAngle(scene)      // resolveAimAngle(scene.shot.aimSpec, scene.balls, scene.aim.spin, scene.aim.power)
                                     //   + scene.aim.angleOffsetDeg * PI/180
export function resolveAimAngle(aimSpec, balls, spin?, power = 0.5)  // -> radians (ignores user offset)
export function ghostBallPos(ball, targetPoint)  // -> {x,y}: ball.pos - 2R * normalize(target - ball.pos)
export function mirrorPoint(p, rail) // reflect point over rail line ('top'|'bottom'|'left'|'right')
                                     // rail lines are inset by BALL_R: e.g. 'top' is y = TABLE.H - BALL_R
export function computeGuides(scene) // -> Guides (below)
export function simulate(scene)      // -> { frames, events, duration }
```

### Aim resolution

`resolveAimAngle(spec, balls, spin, power)` returns the cue ball's launch direction.
`aimAngle(scene)` adds the user's nudge. An explicit angle specifies the direction
in which the cue ball leaves the tip; there is no squirt or swerve with the level cue.

Pocket and combination searches start at ghost-ball geometry; bank and kick searches
start at the equal-angle mirror line. Short, event-driven simulations solve the signed
miss at the target plane. Target-path extensions make the numerical residual continuous
across pocket jaws; every proposed pot is verified with the complete pocket geometry.
When the centre of the mouth rattles, lines 0.35 and 0.7 inches to either side are tried.
A kick solves for a full contact after the requested rail. An unsuccessful search returns
the geometric line. Power and spin participate in the search.

`cueSpeedMph(power) = 1 + 17 power²`, clamped to 1–18 mph.
`powerForMph(mph)` is the clamped inverse. One mph is 17.6 inches per second.

### Guides

```js
computeGuides(scene) -> {
  aimAngle,                    // final radians incl. user offset
  ghost: {x,y} | null,         // ghost-ball center at predicted first cue->ball contact (from sim)
  firstContactBall: id | null,
  cutAngleDeg: number | null,  // cue travel direction versus contact normal
  fraction: number | null,     // hit fullness = 1 - sin(cut), clamp 0..1
  paths: { [ballId]: [{x,y}, ...] },  // predicted polylines (from an internal sim run), only balls that moved
  aimOffMirrorDeg: number | null, // signed solved line minus mirror line, CCW positive
  reboundOffMirrorDeg: number | null, // settled outgoing incidence minus incoming incidence
  bankGuide: { mirror: {x,y}, rail } | null,  // only for kind 'bank'/'kick': the mirror construction point
  pocketed: [ballId, ...],     // balls predicted to drop
  events: [...],               // same shape as simulate() events
}
```

Implement by running the simulation internally (record polyline points every frame, and exact
contact info analytically at the moment of first cue-ball/object-ball collision).

### Simulation model

All mechanics use inches, seconds, radians and equal ball masses. Balls carry `vx`, `vy`
and three spin components `wx`, `wy`, `wz`. Scene position inputs may omit these fields;
recorded frames include them. Simulation is pure and deterministic, with a 40-second cap,
60 Hz playback frames, and exact integration between motion transitions and impacts.

- Gravity is 386.1 in/s². Cloth sliding friction is 0.2, rolling friction is 0.01,
  and vertical-axis spin decays at 10 rad/s².
- Cloth contact slip is `(vx - R wy, vy + R wx)`. Sliding acceleration is
  `-mu_s g unit(slip)`; angular acceleration is `(5 ay/(2R), -5 ax/(2R), 0)`.
  Slip direction is fixed and its magnitude falls at `7 mu_s g / 2`. Integration splits
  exactly at natural roll, with no slip reversal. Rolling deceleration is `mu_r g`;
  rolling spin stays consistent with velocity until rest. Every ball uses these rules.
- Tip offsets describe a disk of recommended radius `R/2`. Each axis produces spin ratio
  `wR/v = 1.25 offset`; `sy = 0.8` launches natural roll. Inputs are clamped to the disk.
  The horizontal spin vector is perpendicular to travel; positive `sx` gives positive `wz`.
- Ball-ball normal restitution is 0.95. Tangential contact speed includes both balls'
  three-dimensional spin. Friction is `0.009951 + 0.108 exp(-1.088 speed)` with speed in m/s.
  Tangential impulse is limited by both Coulomb friction and `slip/7`, preventing slip
  reversal. Equal opposite linear impulses and their torques act on both balls. Vertical
  friction changes horizontal spin; vertical translation and hop are omitted.
- Cushion impulses use Han 2005 with contact height `1.27R`, restitution 0.78 and friction
  0.20. Nose segments, jaw endpoints and pocket facings all use the same spin-aware law.
  These constants fit the reference's travel figures within the published parameter ranges.
  Rebounds depend on the arriving spin and velocity; they are not constrained to mirror angles.
- Each motion phase has constant planar acceleration. Ball-pair and jaw-point impact times
  are roots of the relative quadratic trajectory's squared distance; cushion-segment and
  shelf crossings are quadratic roots. All contacts are processed in time order. Playback
  frames sample these trajectories, so grazing contacts cannot tunnel between frames.
- Corner mouths are 4.5 inches between jaws; side mouths are 5.06 inches. Corner facings are
  142 degrees and side facings 104 degrees. A ball drops when its centre crosses the shelf
  line, 1.6 inches behind a corner mouth or 0.2 behind a side mouth. Balls can strike a jaw
  or facing and rattle back onto the cloth. There is no circular capture region.
- Simulation ends when every unpocketed ball's translation and spin stop, or at the cap.
  A centre hit acquires roll on cloth, so straight stop shots require stun at contact.
- Events are `{t,type:'ball-ball',a,b}`, `{t,type:'rail',ball,rail}` and
  `{t,type:'pocket',ball,pocket}`. Contact events also expose `energyBefore` and `energyAfter`
  in equal-mass units, including rotational energy.

### Mirror lessons

`mirrorWalkthrough` is pure equal-angle geometry. The mirror is a starting line, with
real cushions returning a ball at about the same angle. `aimOffMirrorDeg` measures the
signed correction to the cue launch line for kicks and the object's departure line for
banks. `reboundOffMirrorDeg` compares the first cushion's incoming incidence to its
outgoing incidence after regaining roll, without intervening contacts. Positive means
longer than mirror. The walkthrough's last caption gives it as output from this app's model; table
cushions differ, so players must find their own correction.

## Renderer contract (both views)

```js
// topdown.ts
export function renderTopDown(ctx, view)
// cueview.ts
export function renderCueView(ctx, view)

view = {
  scene,            // current scene (aim, spin, shot)
  guides,           // computeGuides result, or null
  balls,            // positions to draw (animation frame or scene.balls)
  animating: bool,  // true while a shot is playing back
  showGuides: bool,
  cssW, cssH,       // canvas size in CSS px; ctx is already DPR-scaled — draw in CSS px
}
```

Renderers must not mutate the view. `ctx` comes pre-scaled (the canvas host does
`canvas.width = cssW*dpr; ctx.setTransform(dpr,0,0,dpr,0,0)`), so draw using cssW/cssH.
Clear/paint your full canvas each call. Use colors from `constants.js` (`FELT`, `BALL_COLORS`,
`GUIDES`) so both views look consistent.

### Top-down view

- Fit the table (plus wood rails ~ 5% margin) into cssW×cssH, centered, preserving aspect.
- Draw: wood frame, cushions outside the playing surface, felt, sight diamonds, 6 pockets, balls (solids filled, 9–15 with a
  white stripe band, small number label; cue ball white with a subtle spin-dot showing sx/sy offset).
- Guides when `showGuides && !animating`:
  - cue aim line from cue ball to `guides.ghost` (white, dashed),
  - ghost ball: dashed circle outline at `guides.ghost`,
  - predicted paths: `guides.paths` polylines — cue ball path in `GUIDES.cue`, object balls in `GUIDES.object`,
  - tangent line hint: short line through ghost perpendicular to line of centers (`GUIDES.tangent`),
  - bank/kick construction: dashed line to `guides.bankGuide.mirror` + a small marker (in `GUIDES.bank`).
- During animation, draw balls at `view.balls`, no guides, but leave faint trails (optional).

Cushion noses bound the full 100 × 50 inch playing surface. Sights sit 3.69 inches
behind each nose, with three on each end rail. Pocket openings use the physics jaws and
facings. A frozen ball is visible touching the nose. Hit-testing uses the render transform.

### Cue view (perspective)

Full 3D pinhole projection (world → camera → screen), camera:

- `aimDir` from `guides.aimAngle` (fall back to +x). Eye = cue ball center − aimDir·18", at z = 11".
- Look-at = cue ball center + aimDir·30", z = BALL_R. Up = +z. Vertical FOV 40°;
  focal `f = (cssH/2) / tan(FOV/2)`. Cull points behind the camera.
- Draw order: room backdrop (dark gradient), felt quad (project 4 table corners; also project and
  draw rails/cushions as quads), pockets (dark ellipses), guide lines projected on the cloth
  (aim line, predicted paths — same colors as top-down), then balls back-to-front as billboarded
  circles: screen radius = `f * BALL_R / dist`, radial-gradient shading, number/stripe hint,
  ghost ball as a dashed outline circle (this makes the overlap/fullness visually obvious).
- Cue stick when `!animating`: a tapered wooden line entering from the bottom of the screen toward
  the cue ball, its tip offset from ball center by `(sx * 0.5 * r_screen, -sy * 0.5 * r_screen)`
  — i.e. the tip visually shows the english contact point. Small chalk-blue tip.
- The view is interactive, not just a picture. `cueViewProjection(camera, cssW, cssH, zoom)` exports
  the pointer-facing inverse of the render camera — `ballAt` (table → screen + on-screen radius) and
  `tableAt` (screen → the table point under it, by meeting the eye ray with the plane through the
  ball centers) — so hit-testing and dragging use exactly the transform the pixels were drawn with.
  `tests/cueview.test.ts` pins the round trip. Dragging a ball moves it; dragging the felt sights
  left and right, mapping horizontal pixels to `angleOffsetDeg` at `1/f` radians per pixel so the
  world turns with the finger. Both the eye and the aim are derived from the balls, so `View.cameraLock`
  pins the camera for the duration of a ball drag and the view settles on release.
- Impact line: an object ball departs along the line through the ghost ball's center and its own.
  Those centers are one ball-width apart — a few pixels on a phone — so both renderers draw that
  line dashed in `GUIDES.object`, carried `IMPACT_TAIL_IN` (10") back behind the ghost, running into
  the solid path at the ball. Same line, drawn long enough to see the contact it explains.
- HUD (bottom-left, small text): cut angle + fullness, e.g. `Cut 32° · ¾ ball`, from guides.
- During animation, hide stick/ghost/aim line and re-render balls each frame (camera stays fixed
  at the pre-shot position).

## `src/engine/shots.ts`

```js
export const SHOTS = [ShotDef, ...]   // ~20 shots, ordered by category then difficulty
export function getShot(id)
export function buildScene(shotDef)   // deep-copies balls, returns a fresh scene object
                                       // with aim = {angleOffsetDeg:0, power: shot.power, spin: {...shot.spin}}
```

Required coverage (categories in this order):

1. **Fundamentals** — stop shot (stun), follow, draw (straight-in shots showing cue-ball control).
2. **Cut Shots** — ~15°, 30°, 45°, and a thin (~60°+) cut; at least one to a side pocket.
3. **Spin & English** — outside english cut, inside english cut, draw for position, force follow,
   stun run-through; descriptions must explain throw and the tangent line.
4. **Bank Shots** — cross-side bank, cross-corner bank, long-rail bank, bank with running english.
5. **Kick Shots** — one-rail kick to a full hit, kick to the opposite end.
6. **Advanced** — combination (combo aimSpec), carom off the tangent line (use kind 'pocket' with
   spin and position a second ball on the tangent path), frozen-to-rail object ball.

Geometry rules: keep every setup honest — the object ball must have a clear straight line to its
target (no blocking balls), cue ball never frozen to a cushion (keep ≥ 4" clear unless the shot is
about that), all coordinates within `[BALL_R, TABLE.W-BALL_R] × [BALL_R, TABLE.H-BALL_R]`, and no
two balls overlapping. Prefer cut angles ≤ 60°, bank entry angles ≤ 45°. Write descriptions/tips
like a good instructor: what to look at, how to aim it, the classic miss.

## UI and playback

- Layout: header bar (app name + current shot name/difficulty); left sidebar listing shots grouped
  by category (click to load; active state); center column with BOTH canvases — top-down on top,
  cue view below (each keeps a sensible aspect, together filling the column); right panel with:
  - Play / Reset buttons (space = play/replay, R = reset),
  - power slider (0–100%) with a plain power word and cue-ball mph,
  - spin widget: a drawn cue-ball face (canvas or div) where clicking/dragging sets (sx, sy).
    A dashed ring halfway to the edge marks the miscue limit, where the offset is 1;
    show the contact dot; double-click to re-center,
  - aim nudge slider ±8° (arrow keys ← → nudge 0.25°) + a small readout + "re-center" button,
  - guide toggle checkbox,
  - shot info card: description, tips list, difficulty pips,
  - live readout of predicted outcome from guides (e.g. "3 ball → top-right pocket ✓" when
    guides.pocketed includes the target, else "misses — adjust aim").
- The React UI owns `scene`, recomputes `computeGuides` on ANY input change (cheap enough), and renders
  both views. Animation: on Play run `simulate(scene)` once, then play frames against
  `requestAnimationFrame` wall-clock (0.5×/1×/2× speed select), passing frame balls into `view.balls`;
  when done leave the final positions until Reset.
- Ball dragging on the top-down canvas in practice: pointer-down hit-test (in table coords),
  drag cue/object balls to new legal positions, guides update live. Cursor feedback.
- Dark, polished UI: felt-green accents, readable typography, no frameworks. Responsive enough
  for a 1280×800 window without horizontal scroll.
- DPR-correct canvas sizing on resize (ResizeObserver or window resize).
- App must boot with the first shot loaded and guides visible.

## Responsive & touch layout

The trainer is meant to be usable at the table, phone in hand, so every feature has to
survive a 320px-wide screen and a fingertip. Breakpoints live in
`src/ui/hooks/useMediaQuery.ts` and must stay in sync with the media queries in
`src/styles.css` — CSS owns layout, the hook owns which chrome React renders.

| Mode | Matches | Layout |
|---|---|---|
| wide | > 1099px | sidebar ǀ views ǀ right panel (three columns) |
| medium | ≤ 1099px | views ǀ right panel; sidebar becomes an off-canvas drawer |
| compact | ≤ 859px, or ≤ 1099px and ≤ 560px tall | single column: views above, docked transport below, controls in a collapsible sheet |
| rail | compact and landscape | dock moves to a right-hand rail, the two views sit side by side |

- **Shot library**: a drawer on medium/compact — hamburger in the header, backdrop, Escape or
  a selection closes it. `inert` + `visibility: hidden` keep it out of the focus order when shut.
- **Dock**: stays in normal flow at every size. Opening the sheet shrinks the view area rather
  than covering it, so the canvases refit (via their ResizeObserver) instead of hiding behind an
  overlay. Play/Reset/outcome live in the always-visible action bar; the sheet holds everything
  else and is capped so the focused view keeps enough height to draw the table full-width.
- **Sheet destinations** (compact): the sheet holds two — **Aim & spin** (the controls) and
  **Lesson** (the shot's description and tips, plus the mirror walkthrough). *Both are named in
  the action bar*, not one behind the other: a single toggle labelled with whichever half you
  opened last leaves the other with no entry point on screen, so a phone reading "Aim & spin"
  gives no sign the lesson text exists. A tap shows that half; tapping the half already showing
  closes the sheet, which is how the pair still works as an open/close toggle. The
  open sheet names itself in its header and offers Done. Choosing a shot from the library opens
  it on Lesson, since picking a lesson is a request to be taught it; the desktop panel stacks
  both because it has the room. Lesson gets a taller sheet, bounded by `calc(100dvh - 385px)` so
  the diagram the text refers to keeps ~150px; on a portrait screen 600px tall or less the bound
  is `calc(100dvh - 370px)`, which leaves it ~120px.
- **View tabs** (compact) drive the same `maximized` state as the desktop maximize buttons.
  Opening the sheet focuses the bird's-eye view (a phone cannot show two stacked views *and* the
  sheet); closing it hands the split back unless the user picked a view meanwhile. The mirror
  walkthrough opens on Lesson (where the bar renames that half **Walkthrough**), so a walkthrough
  stays a shot you can also re-aim and replay — the controls are one tap away, not lost.
- **Article diagrams**: every Basics article explains its ideas with drawings beside the text. In
  `src/content/basics.ts` a `figure` block, or a glossary term's `figure`, names a drawing by id, and
  `src/ui/figures/index.ts` maps the id to an inline SVG component. Blue is the cue ball's path and
  yellow the object ball's. The follow, draw, stop, tangent-line, 30°, speed, scratch, rebound and
  english-throw diagrams take their paths or angles from the engine; the rest are drawn by hand or
  from a formula, and an angle too small to see is enlarged and labelled as such. Close-up hands
  are realistic pictures, the bridges as the player sees their own hand; whole people and shoes are
  painted. All of them are in `src/assets/figures/`, generated with Codex image generation, show a
  right-handed player, and sit inside the SVG, which draws every label, angle and measured distance
  itself. A hand has four fingers and one thumb, in natural proportion, is never stretched to fit,
  and holds the cue the way the text beside it says. The cut, cloth and stroke diagrams are
  interactive. Labels show at 11px or more on a 375px phone.
- **Article photos**: `src/ui/basicsMedia.ts` gives an article a photo only where it shows something
  the drawings do not, with its license credit under it.
- **Section pager**: `src/ui/SectionPager.tsx` in the header steps through the pages of the section
  on screen — the articles under The Basics, or the shots sharing the current shot's category —
  without opening the library. Paging stays inside the section; the counter and the disabled arrows
  mark its edges. On a phone the header drops the hamburger's label and the difficulty pips to pay
  for it, both of which are repeated elsewhere.
- **Controls that stay put**: a control must not move out from under the finger that just pressed
  it. The zoom cluster is right-anchored with the reset chip *first*, so it grows leftwards when it
  appears instead of shoving −/+ aside, and the chip has a fixed width and tabular figures so its
  label cannot resize it. `.app` pins a `minmax(0, 1fr)` column for the same reason: an implicit
  auto column sizes to its content, so a wide header would push the app past the viewport rather
  than being made to shrink — and `body { overflow: hidden }` hides that from `scrollWidth`, so
  check element widths against `innerWidth` instead.
- **Canvas gestures**: both canvases set `touch-action: none` and track pointers by id — one
  finger drags a ball (preserving the grab offset) or pans when zoomed, two fingers pinch-zoom
  anchored on the midpoint. Ball hit-testing uses `max(BALL_R * 1.6, 24px / scale)` so the grab
  target is fingertip-sized at any zoom.
- **Touch affordances**: 44px minimum targets, ± steppers on the aim nudge (the phone equivalent
  of ← →), a "Center tip" button (the equivalent of double-clicking the spin face), 16px selects
  so iOS does not zoom on focus, and gesture wording in the hint bar when the pointer is coarse.
- `100dvh` sizing plus `env(safe-area-inset-*)` padding and `viewport-fit=cover`; the body never
  scrolls or rubber-bands (`overscroll-behavior: none`).

## Real-table practice

The player places the balls on a real table, shoots, records the result, and is shown what to work on next. The main
use is a phone in one hand beside the table.

**Diamonds.** The table is 8 x 4 diamonds, so one diamond is 12.5" here and the same share of any 7, 8 or 9 ft table.
Long rails have marks at 1 to 7 (4 is the side pocket), end rails at 1 to 3. Every lesson ball sits on a quarter diamond
or touching the bottom rail, so its setup reads exactly: "2¾ across, 1½ up", counted from the left end and the bottom
rail. Straight lessons stay within 1° of straight.

**Setup picture** (`src/ui/SetupPicture.tsx`). Every lesson and ladder card draws its setup from above: the diamonds
numbered, half marks between them, and a dashed line from each ball to the numbers it is counted by. It shows where the
balls go even after a shot is played or a ball is dragged. Balls are drawn larger than life so their numbers can be read
on a phone. A ladder's picture shows the bottom half of the table, numbers the long rail from the right end and draws
the line its balls sit on.

**Lesson sets.** Every shot in `SHOTS` has a card with its setup, what counts as a make, and a count out of 5, 10, 15 or
20. A dragged ball makes it a different shot, so logging is blocked until Reset.

**Ladders** (`src/practice/ladders.ts`). Progressive practice as devised by Bob Jewett, with the rule as Dr. Dave
Alciatore gives it in Billiards Digest, May 2012. The stop and follow targets are this app's own.

- Each make moves the cue ball back 1 diamond until the first miss. A miss moves it 0.5 closer; every later make moves
  it back 0.5. The position stays between the ladder's start and 7.
- A set is 10 shots. The score is the position after the tenth.
- All balls sit on the line from the bottom-right pocket to the left end's middle diamond. Position n is
  `x = 100 - 12.5n, y = 12.5n / 4`.
- State is always replayed from the list of results, so Undo drops the last one.
- Each rung is an ordinary `ShotDef` whose id is the ladder's id. At every rung, half steps included, the sim must
  meet the ladder's make criterion. Spin is fixed per ladder; cue-ball speed is a function of the rung.

| Ladder | Object ball at | Cue ball starts at | Cue ball target |
|---|---|---|---|
| Stop | 1 | 2 | stops within half a diamond of the hit |
| Follow | 2 | 3 | rolls on past diamond 1 |
| Draw | 0.5 | 1 | comes back past diamond 1 |

**Practice plan** (`src/practice/plan.ts`). Three different items: the ladder finished longest ago (never first), the
easiest lesson not logged yet, and the lesson with the lowest make rate over its last 3 sets. Once every lesson is
logged, the second is the next weakest; before any is logged, the third is the next easiest.

**Stored data.** `src/practice/` is pure: the clock, ids and storage are passed in. `src/ui/hooks/usePracticeLog.ts`
supplies them.

| localStorage key | Holds |
|---|---|
| `pool-trainer:practice-log` | `{ v: 1, entries: Entry[] }` |
| `pool-trainer:ladders-in-progress` | `{ v: 1, runs: { [ladderId]: { uid, results } } }` |
| `pool-trainer:practice-log:unreadable-<ms>` | the original text of a damaged log |

- An `Entry` has a `uid`, a time `at`, an item `id` and a `kind`: `set` (`made`, `of`) or `ladder` (`score`, `shots`).
  Logs merge by `uid`, so a backup restores without doubling anything.
- Storage is read again before each write. Data with a higher `v` is never written. A damaged or partly damaged log is
  copied aside before the first write, and if the copy fails nothing is written.
- A save that fails is said on screen, stays in the list, and goes along with the next save that works.
- A ladder's run is stored after every shot, and its `uid` becomes the entry's. The entry is saved before the run is
  cleared; on load, a run already in the log is dropped and a finished one that is not gets saved.

**Placement.** The practice card comes first in the lesson cards, and gives way to a running mirror
walkthrough on a phone. On a 375x667 screen with the sheet open, the setup,
the make criterion and the log buttons are visible together without scrolling. Card text is at least 15px, the next cue
ball position at least 22px, and Made it / Missed at least 56px tall. The Practice plan page takes the center column
like an article, with no dock on a phone and no section pager; trainer shortcuts do nothing there. In a practice card,
Space presses the focused button instead of playing the shot.

## On the phone

The app is used beside a real table, where the signal is poor and the phone locks between shots.

**Offline** (`src/sw/sw.js`, production builds only). A plugin in `vite.config.ts` writes `sw.js` with every built file,
its integrity hash and a version over all of them, under any `--base`.

- Install caches the whole list or nothing, bypassing the HTTP cache, so one cache holds one version.
- A page load revalidates with the network, and takes the cached `index.html` on failure, a non-OK answer or after 3 s. Built files
  come from the cache first. Nothing fetched later is written into a cache.
- A new version waits until every window of the old one has closed. Activating deletes only this app's older
  `pool-trainer-*` caches.

**Install.** `public/manifest.webmanifest` and the icons make it a standalone Home Screen app. Outside standalone, the
Practice plan page says how to install and why to do it before logging, with a button where the browser offers one.
The first saved result asks the browser to persist storage.

**Backup.** On a touch device that can share a file, Download backup opens the share sheet. Cancelling does nothing; a
failure downloads instead.

**Screen on.** While a lesson or ladder is open and visible, a screen wake lock is held until 10 minutes after the last
touch, and taken again on the next touch or return to the page. The "Keep screen on" switch on the Practice plan page is
on by default, remembered in `pool-trainer:keep-screen-on`, and absent where the browser has no wake lock.

**Layout.** The sheet and dock follow the compact layout. In the sheet, Made it / Missed and the set's log row stick to
its foot, with the cue ball position clear above them at 375x553 and 320x568. A touch phone zooms by pinching: its
canvases show only the reset chip, at the top right, so no control covers the corner pocket.

**Undo.** A lesson's last logged set can be taken back after a reload ("Undo last"). Having used it, no earlier set is
offered until the next save or reload.
