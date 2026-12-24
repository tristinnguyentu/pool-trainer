// Basics library: plain instructional content for the "Learn the basics" section.
// Plain data only, no JSX. Imports nothing (self-contained, like shots.ts). A figure is named by its id in
// src/ui/figures/index.ts.

export type BasicsBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'figure'; id: string; caption: string }
  | { kind: 'term'; term: string; def: string; figure?: string };

export interface BasicsArticle {
  id: string;
  title: string;
  blurb: string;
  body: BasicsBlock[];
  /** Shot ids (from SHOTS) worth trying right after reading this article. */
  relatedShotIds?: string[];
}

export const BASICS_ARTICLES: BasicsArticle[] = [
  // ============================================================
  {
    id: 'stance-posture',
    title: 'Stance & posture',
    blurb: 'How to stand so your body stays still and the cue has room to swing.',
    body: [
      {
        kind: 'p',
        text:
          'A good stance does four jobs: it is stable, it lines you up the same way each time, it ' +
          'leaves room for the cue to swing, and it is comfortable. No single foot position is right ' +
          'for everyone.',
      },
      {
        kind: 'figure',
        id: 'stance-side',
        caption: 'A common stance. Head and body stay still; only the forearm swings.',
      },
      { kind: 'h', text: 'Getting down on the shot' },
      {
        kind: 'list',
        items: [
          'Stand behind the shot and look along the line you want the cue ball to take.',
          'Step in with your feet about shoulder-width apart. Many players put the foot on their ' +
            'cue-hand side on or near the line, with the other foot forward and out to the side.',
          'Bend down onto the line. Go as low as you can while staying comfortable and steady.',
          'Swing the cue a few times. If it brushes your hip or your elbow has to move out, shift ' +
            'your feet and start again.',
        ],
      },
      {
        kind: 'figure',
        id: 'stance-feet',
        caption: 'One common foot position, for a right-handed player. Left-handed is the mirror image.',
      },
      { kind: 'h', text: 'Find your vision center' },
      {
        kind: 'p',
        text:
          'Your vision center is the head position from which a straight line looks straight. It may ' +
          'be under one eye or somewhere between the two, and it is not always under the dominant ' +
          'eye. You find it by testing.',
      },
      {
        kind: 'figure',
        id: 'vision-center',
        caption: 'A player facing you, down on the shot. Try each position and keep the one where straight shots look straight.',
      },
      {
        kind: 'list',
        items: [
          'Set up a straight stop shot and shoot it several times.',
          'Move your head slightly to one side and shoot it several more times.',
          'Keep the position where the shot looks straight and the ball goes in. Put your head ' +
            'there on every shot.',
        ],
      },
      { kind: 'h', text: 'Where to look' },
      {
        kind: 'list',
        items: [
          'Look at the object ball as you get down, then at the cue ball.',
          'Check the cue ball during your practice swings, and check your tip position one last ' +
            'time.',
          'Look at the object ball before the final swing and keep your eyes there.',
        ],
      },
      {
        kind: 'figure',
        id: 'eye-order',
        caption: 'The yellow ring is where your eyes go.',
      },
      { kind: 'h', text: 'Staying down' },
      {
        kind: 'p',
        text:
          'Keep your head and body still until the cue has finished moving. If you rise during the ' +
          'swing, the tip can hit the cue ball somewhere you did not aim. Try holding your finish ' +
          'for one second after every shot.',
      },
    ],
    relatedShotIds: ['stop-shot'],
  },

  // ============================================================
  {
    id: 'grip-bridge',
    title: 'Grip & bridge',
    blurb: 'How to hold the cue with your back hand and guide it with your front hand.',
    body: [
      {
        kind: 'p',
        text:
          'Your back hand swings the cue. Your front hand, called the bridge, guides it.',
      },
      { kind: 'h', text: 'The grip' },
      {
        kind: 'p',
        text:
          'Let the cue rest in your fingers with almost no squeeze. Any pressure comes from the ' +
          'thumb and forefinger, and the other fingers rest or curl lightly. A loose grip usually ' +
          'helps the cue travel straight.',
      },
      {
        kind: 'figure',
        id: 'grip-hold',
        caption: 'The back hand of a right-handed player, seen from outside.',
      },
      {
        kind: 'p',
        text:
          'Hold the cue where your forearm is square to it when the tip is at the cue ball. The tip ' +
          'then moves straight along the cue’s line as it hits. If you hold it too far forward, the ' +
          'tip is moving down at the hit; too far back, and it is moving up.',
      },
      {
        kind: 'figure',
        id: 'grip-angle',
        caption: 'Your arm from the side, at the moment of the hit.',
      },
      { kind: 'h', text: 'Open and closed bridge' },
      {
        kind: 'list',
        items: [
          'Open bridge: the cue slides in the V between your thumb and forefinger. You see along ' +
            'the cue easily, and it suits most shots.',
          'Closed bridge: a finger loops over the cue. It is useful for some low hits along a ' +
            'rail, where an open bridge does not work well.',
        ],
      },
      {
        kind: 'figure',
        id: 'bridge-types',
        caption: 'The left hand of a right-handed player, as you see it looking down.',
      },
      {
        kind: 'p',
        text:
          'Press the bridge hand firmly on the cloth and keep it still until the shot is over.',
      },
      { kind: 'h', text: 'When the cue ball is near a rail' },
      {
        kind: 'p',
        text:
          'Put your bridge hand on top of the rail and let the cue slide along it. Keep the cue as ' +
          'level as the rail allows. You may not be able to reach the lower part of the cue ball, so ' +
          'choose a shot that does not need it.',
      },
      {
        kind: 'figure',
        id: 'rail-bridge',
        caption: 'Near a rail you can only reach the upper part of the cue ball.',
      },
      { kind: 'h', text: 'Bridge length' },
      {
        kind: 'p',
        text:
          'Bridge length is the distance from your bridge hand to the cue ball. Many players use ' +
          'somewhere around 6 to 10 inches.',
      },
      {
        kind: 'list',
        items: [
          'Shorter: the tip lands closer to where you aimed. Good for soft shots.',
          'Longer: more room for a smooth, fast swing, but the tip is harder to place. Good for ' +
            'power shots.',
        ],
      },
      {
        kind: 'figure',
        id: 'bridge-length',
        caption: 'Seen from above. The red mark is how far the tip lands from center.',
      },
    ],
  },

  // ============================================================
  {
    id: 'the-stroke',
    title: 'The stroke',
    blurb: 'A smooth swing that sends the tip to the spot you aimed at.',
    body: [
      {
        kind: 'p',
        text:
          'The cue ball responds to three things: where the tip hits it, how fast the cue is moving, ' +
          'and the direction and tilt of the cue. A good stroke makes all three come out as you ' +
          'planned.',
      },
      { kind: 'h', text: 'A simple swing' },
      {
        kind: 'p',
        text:
          'Many players use a pendulum stroke: the forearm swings from the elbow and the upper arm ' +
          'stays still. It has few moving parts, which makes it a good place to start.',
      },
      {
        kind: 'list',
        items: [
          'Set: stop with the tip close to the cue ball. Check your aim and where the tip is ' +
            'pointing.',
          'Back: draw the cue back slowly and smoothly.',
          'Through: let the cue pick up speed smoothly into the ball.',
          'Finish: let the cue run on through, then hold still.',
        ],
      },
      {
        kind: 'figure',
        id: 'stroke-steps',
        caption: 'Tap each step. The elbow, marked in yellow, stays in one place and only the forearm swings.',
      },
      { kind: 'h', text: 'Do you need a pause?' },
      {
        kind: 'p',
        text:
          'Stopping briefly at the back of the swing can keep you from rushing forward. It is not ' +
          'required. A slow backswing may help you more.',
      },
      { kind: 'h', text: 'What follow-through does' },
      {
        kind: 'p',
        text:
          'The tip touches the cue ball for only about a thousandth of a second. The ball is gone ' +
          'before the follow-through happens, so the follow-through cannot add spin or power. It is ' +
          'still worth watching, because a smooth, straight finish usually means a smooth, straight ' +
          'hit.',
      },
      {
        kind: 'figure',
        id: 'contact-time',
        caption: 'The dashed circle is where the cue ball was.',
      },
      { kind: 'h', text: 'Common faults' },
      {
        kind: 'list',
        items: [
          'Jabbing: stopping the cue at the ball. You may be slowing down before the hit.',
          'Steering: turning the cue during the swing to fix your aim. Stand up and aim again ' +
            'instead.',
          'Lifting: raising your head or shoulders before the shot is over.',
          'Squeezing: tightening your hand as you swing forward, which can pull the cue off line.',
        ],
      },
      {
        kind: 'p',
        text:
          'To test your stroke, shoot straight stop shots. If the cue ball drifts sideways after the ' +
          'hit, either your aim or your tip position was off to one side.',
      },
      {
        kind: 'figure',
        id: 'stop-drift',
        caption: 'Straight stop shots from above. The way the cue ball drifts tells you which side of the object ball you hit.',
      },
    ],
    relatedShotIds: ['stop-shot', 'stun-run-through'],
  },

  // ============================================================
  {
    id: 'aiming-basics',
    title: 'Aiming basics',
    blurb: 'The ghost ball, the contact point, and how much of the ball to hit.',
    body: [
      {
        kind: 'p',
        text:
          'To pot a ball, the cue ball has to be in one exact spot when it touches the object ball. ' +
          'That spot is called the ghost ball.',
      },
      { kind: 'h', text: 'The ghost ball' },
      {
        kind: 'list',
        items: [
          'Draw a line in your mind from the pocket through the center of the object ball and out ' +
            'the other side.',
          'Picture a ball on that line, touching the object ball on the side away from the pocket. ' +
            'That is the ghost ball.',
          'Send the center of the cue ball to the center of the ghost ball.',
        ],
      },
      {
        kind: 'figure',
        id: 'ghost-steps',
        caption: '1: line from the pocket. 2: ghost ball on that line. 3: cue ball to the ghost ball.',
      },
      {
        kind: 'p',
        text:
          'At the table, point the tip of your cue at the cloth on that line, half a ball (just over ' +
          'an inch) back from the edge of the object ball. That marks the ghost ball’s center. In ' +
          'this app it is the dashed circle you see when guides are on.',
      },
      { kind: 'h', text: 'The contact point' },
      {
        kind: 'p',
        text:
          'The two balls touch at one point, and the object ball leaves along the line through both ' +
          'centers. On a cut, do not aim the center of the cue ball at the contact point. That hits ' +
          'the ball too full.',
      },
      {
        kind: 'figure',
        id: 'contact-point',
        caption: 'The red dot is the contact point. The dashed circle is where the cue ball really ends up.',
      },
      { kind: 'h', text: 'How much of the ball to hit' },
      {
        kind: 'p',
        text:
          'You can also describe a cut by how much of the object ball the cue ball covers as you ' +
          'look along the aim line.',
      },
      {
        kind: 'list',
        items: [
          'Full: straight in. Aim center to center.',
          'Three-quarter ball: about a 14° cut. Aim halfway between the center and the edge.',
          'Half ball: a 30° cut. Aim the center of the cue ball at the edge of the object ball.',
          'Quarter ball: about a 49° cut. Aim outside the edge by half a ball radius.',
          'Eighth ball: about a 61° cut. Aim outside the edge by three quarters of a ball radius.',
        ],
      },
      {
        kind: 'figure',
        id: 'fullness-strip',
        caption: 'What you see looking down the aim line, for a cut to the left.',
      },
      {
        kind: 'p',
        text:
          'Start with the half-ball hit, since the edge is easy to see. Then judge other cuts as ' +
          'thinner or fuller than that.',
      },
      {
        kind: 'figure',
        id: 'cut-explorer',
        caption: 'Drag the slider, or tap a hit, to see how much of the ball to cover.',
      },
      { kind: 'h', text: 'Why a good aim can still miss' },
      {
        kind: 'p',
        text:
          'The balls rub as they touch, and that drags the object ball slightly toward the cue ' +
          'ball’s line. This is called throw. It makes a cut come out a little full, so aim slightly ' +
          'thinner, most of all on slow cuts near half ball. The spin article says more.',
      },
      {
        kind: 'figure',
        id: 'throw-picture',
        caption: 'Throw pulls the object ball toward the way the cue ball was going.',
      },
      {
        kind: 'p',
        text:
          'The Cut Shots lessons go through 15°, 30°, 45° and 60° cuts in order.',
      },
    ],
    relatedShotIds: ['cut-15', 'cut-30'],
  },

  // ============================================================
  {
    id: 'spin-explained',
    title: 'Spin, explained simply',
    blurb: 'What follow, draw and english do, and what the cloth does to them.',
    body: [
      {
        kind: 'p',
        text:
          'Spin comes from where the tip hits the cue ball. High gives follow, low gives draw, and ' +
          'left or right gives english, which is sidespin.',
      },
      {
        kind: 'p',
        text:
          'Stay within half the distance from the center to the edge, in any direction. Past that, ' +
          'the tip is likely to slip off, which is a miscue.',
      },
      {
        kind: 'figure',
        id: 'tip-map',
        caption: 'The cue ball as you see it from behind. Keep the tip inside the dashed ring.',
      },
      { kind: 'h', text: 'The cloth changes spin' },
      {
        kind: 'p',
        text:
          'A cue ball hit in the center starts out sliding. The cloth rubs on it and it begins to ' +
          'roll forward. Backspin wears off the same way: first it fades to a slide, then it turns ' +
          'to roll.',
      },
      {
        kind: 'p',
        text:
          'So what matters is the spin the cue ball has when it reaches the object ball, not the ' +
          'spin you gave it.',
      },
      {
        kind: 'figure',
        id: 'spin-fades',
        caption: 'The arrow shows which way the ball is turning as it moves right, along 6 feet of cloth.',
      },
      {
        kind: 'list',
        items: [
          'Close or firm: the cue ball arrives with most of its spin.',
          'Far or soft: the cue ball has time to roll, wherever you hit it.',
        ],
      },
      {
        kind: 'figure',
        id: 'spin-explorer',
        caption: 'Pick a speed and a tip height. The yellow line is where backspin runs out.',
      },
      { kind: 'h', text: 'Follow, draw and stop' },
      {
        kind: 'list',
        items: [
          'Follow: the cue ball is rolling or has topspin at contact, and goes on forward.',
          'Draw: it still has backspin at contact, and comes back.',
          'Stop: it is sliding with no roll at contact. On a straight shot it stops. On a cut this ' +
            'is called stun, and the cue ball leaves almost square to the object ball’s path.',
        ],
      },
      {
        kind: 'figure',
        id: 'stop-follow-draw',
        caption: 'Straight shots hit above center, below center and very low. Dashed circles show the start and the hit.',
      },
      {
        kind: 'p',
        text:
          'To stop the cue ball you usually hit below center. A center hit stops it only when the ' +
          'balls are close or the shot is firm.',
      },
      { kind: 'h', text: 'English' },
      {
        kind: 'p',
        text:
          'English does most of its work at a cushion. Running english turns the ball the way it ' +
          'would roll along the rail, so it comes off wider and keeps more speed. Reverse english ' +
          'usually brings it off straighter and slower.',
      },
      {
        kind: 'figure',
        id: 'rail-english',
        caption: 'The same shot into a rail with three kinds of english.',
      },
      {
        kind: 'p',
        text:
          'With a level cue, english does not bend the cue ball’s path after it leaves the object ' +
          'ball. It has two side effects before that.',
      },
      {
        kind: 'list',
        items: [
          'Squirt: the cue ball starts slightly to the side opposite your english. Hit right, and ' +
            'it starts a little left.',
          'Swerve: if the cue is tilted, the path then curves back toward the side you hit. Slow ' +
            'shots curve sooner.',
        ],
      },
      {
        kind: 'figure',
        id: 'squirt-swerve',
        caption: 'Right english: squirt sends the ball left at first, and swerve brings it back.',
      },
      { kind: 'h', text: 'Throw' },
      {
        kind: 'p',
        text:
          'When the balls touch, friction drags the object ball toward the direction the cue ball’s ' +
          'surface is moving. On a cut without english, that is toward the cue ball’s line, so the ' +
          'shot comes out fuller than you aimed. Aim slightly thinner.',
      },
      {
        kind: 'list',
        items: [
          'Largest: slow, sliding hits near half ball. The most you normally see is about 1 inch ' +
            'for each foot the ball travels.',
          'Smaller: firmer cuts, and shots with follow or draw.',
          'Outside english, on the side away from the cut: the right amount cancels throw, and ' +
            'more reverses it.',
          'Inside english, on the same side as the cut: adds to throw on slight cuts. It never ' +
            'cancels it.',
        ],
      },
      {
        kind: 'figure',
        id: 'throw-english',
        caption: 'The dashed line is where the object ball should go.',
      },
      {
        kind: 'p',
        text:
          'A fresh chalk mark between the balls can cause much more throw than usual. Wipe the cue ' +
          'ball when you have it in hand.',
      },
      { kind: 'h', text: 'What to learn first' },
      {
        kind: 'p',
        text:
          'Get your stroke steady. Then learn stop, follow and draw. Add english only when a shot ' +
          'needs it, because every bit of it changes your aim.',
      },
    ],
    relatedShotIds: ['stop-shot', 'follow-shot', 'draw-shot'],
  },

  // ============================================================
  {
    id: 'cue-ball-paths',
    title: 'Where the cue ball goes',
    blurb: 'How to predict the cue ball’s path after it hits a ball, and use it to avoid a scratch.',
    body: [
      {
        kind: 'p',
        text:
          'You can predict the cue ball’s path by asking one question: is it sliding, rolling or ' +
          'spinning backward when it hits the object ball?',
      },
      { kind: 'h', text: 'One idea, four shots' },
      {
        kind: 'p',
        text:
          'The cloth is always pushing the cue ball toward a forward roll. What it is doing at the ' +
          'moment of contact decides the shot.',
      },
      {
        kind: 'list',
        items: [
          'Stop: sliding with no roll, on a straight shot. The cue ball stops.',
          'Stun: sliding with no roll, on a cut. The cue ball leaves almost square to the object ' +
            'ball’s path.',
          'Follow: rolling forward. The cue ball bends forward of the stun path.',
          'Draw: still spinning backward. The cue ball bends back from the stun path.',
        ],
      },
      {
        kind: 'figure',
        id: 'three-paths',
        caption: 'The same cut played three ways.',
      },
      {
        kind: 'p',
        text:
          'A longer or softer shot gives the cloth more time. To keep the cue ball sliding, hit ' +
          'lower or firmer as the distance grows.',
      },
      { kind: 'h', text: 'The 90° rule: sliding' },
      {
        kind: 'p',
        text:
          'If the cue ball is sliding at contact, it leaves at 90° to the object ball’s path. That ' +
          'direction is called the tangent line. It works for any cut. Expect the path to be a few ' +
          'degrees forward of it.',
      },
      {
        kind: 'list',
        items: [
          'Find the ghost ball, the spot the cue ball fills at contact.',
          'Look from there to the pocket. That is the object ball’s path.',
          'Turn a right angle from that path, to the side the cue ball will go. That is the ' +
            'tangent line.',
        ],
      },
      {
        kind: 'figure',
        id: 'ninety-rule',
        caption: '1: ghost ball. 2: the object ball’s path. 3: a right angle from it.',
      },
      { kind: 'h', text: 'The 30° rule: rolling' },
      {
        kind: 'p',
        text:
          'If the cue ball is rolling at contact, it leaves at about 30° from the line it came in ' +
          'on. Note that this is measured from the cue ball’s own line, not from the object ball’s ' +
          'path.',
      },
      {
        kind: 'p',
        text:
          'It works for any hit from quarter ball to three-quarter ball, which covers a great many ' +
          'shots. At half ball it is about 34°. Fuller and thinner hits than that range turn the cue ' +
          'ball less.',
      },
      {
        kind: 'figure',
        id: 'turn-chart',
        caption: 'The turn stays near 30° for most hits. Very full and very thin hits turn less.',
      },
      {
        kind: 'list',
        items: [
          'Make a relaxed V with your first two fingers, like a peace sign. For most people that ' +
            'is close to 30°.',
          'Hold it over the ghost ball and point one finger along the line the cue ball is ' +
            'traveling.',
          'Turn your hand so the other finger is on the side the cue ball will go. That finger ' +
            'shows its path.',
        ],
      },
      {
        kind: 'figure',
        id: 'thirty-rule',
        caption: 'One finger on the cue ball’s line. The other shows where a rolling cue ball goes.',
      },
      { kind: 'h', text: 'In between' },
      {
        kind: 'p',
        text:
          'A cue ball that has only started to roll goes between the two lines. If you cannot tell ' +
          'which it will be, plan for anything between them.',
      },
      { kind: 'h', text: 'What speed changes' },
      {
        kind: 'p',
        text:
          'The cue ball always sets off along the tangent line, then bends as its spin takes hold. ' +
          'On a firm shot it runs farther along the tangent line before it bends. The final ' +
          'direction can be the same, but the whole path is shifted over.',
      },
      {
        kind: 'figure',
        id: 'speed-shift',
        caption: 'A rolling cue ball at three speeds. All three end up going nearly the same way.',
      },
      {
        kind: 'p',
        text:
          'Speed also changes what arrives. A soft shot from far away will be rolling almost ' +
          'wherever you hit it.',
      },
      { kind: 'h', text: 'Use it at the table' },
      {
        kind: 'list',
        items: [
          'Before you get down, find both lines: tangent for sliding, 30° for rolling.',
          'See if either one leads to a pocket. That is your scratch.',
          'Choose the line that is safe or that leads toward your next ball.',
          'For the tangent line, hit low enough or firm enough to keep the cue ball sliding. For ' +
            'the 30° line, hit above center or play softly.',
          'Watch where the cue ball goes. If it was forward of your line, it had more roll than ' +
            'you thought.',
        ],
      },
      {
        kind: 'figure',
        id: 'scratch-check',
        caption: 'The same cut twice. Rolling, the cue ball scratches in the corner. Sliding, it stays on the table.',
      },
      {
        kind: 'p',
        text:
          'On a long, soft shot you get the 30° line wherever you hit the ball, because it has time ' +
          'to roll. Try the same cut both ways and mark where the cue ball finishes.',
      },
    ],
    relatedShotIds: ['stun-run-through', 'rolling-30', 'stop-shot', 'cut-30', 'force-follow', 'draw-position', 'carom-tangent'],
  },

  // ============================================================
  {
    id: 'equipment-chalk',
    title: 'Equipment & chalk',
    blurb: 'Choosing a cue, looking after the tip, chalking, and what the table changes.',
    body: [
      {
        kind: 'p',
        text:
          'You do not need expensive gear. You need a straight cue, a tip in good shape and chalk.',
      },
      { kind: 'h', text: 'Cue weight' },
      {
        kind: 'p',
        text:
          'Use the weight that feels most comfortable. A 19-ounce cue is common and a good place to ' +
          'start. A heavier cue gives the ball more speed for the same cue speed, but it is harder ' +
          'to swing fast. Pick one and stay with it.',
      },
      { kind: 'h', text: 'The tip' },
      {
        kind: 'list',
        items: [
          'Shape: keep it rounded, about the curve of a dime. A rounded tip is better for hits ' +
            'away from center.',
          'Hardness: this does not change how much spin you can get. A soft tip holds chalk better ' +
            'and gives slightly less speed. A hard tip lasts longer.',
        ],
      },
      {
        kind: 'figure',
        id: 'tip-shapes',
        caption: 'Three tips from the side. Hold a dime against yours to compare.',
      },
      { kind: 'h', text: 'Chalk' },
      {
        kind: 'p',
        text:
          'Chalk helps the tip grip the ball. Without it, the tip slips off on anything far from ' +
          'center.',
      },
      {
        kind: 'list',
        items: [
          'Chalk before every shot.',
          'Look at the tip and check that all of it is covered. Many players brush the chalk on ' +
            'instead of grinding the cube around.',
          'Wipe chalk marks off the cue ball when you have it in hand. A mark between two balls ' +
            'can throw a shot off line.',
        ],
      },
      {
        kind: 'figure',
        id: 'chalking',
        caption: 'Use the hollow side of the cube, and stop when the whole tip is blue.',
      },
      {
        kind: 'figure',
        id: 'chalk-cover',
        caption: 'Look straight at the end of the tip.',
      },
      {
        kind: 'p',
        text:
          'If you still miscue, you are probably hitting too far from center.',
      },
      { kind: 'h', text: 'Using a house cue' },
      {
        kind: 'list',
        items: [
          'Look along it, or roll it on the table, to check that it is straight.',
          'Check that the tip is rounded, firmly attached and takes chalk.',
          'Pick one that slides easily through your bridge hand. If your hand is sticky, a glove ' +
            'can help.',
        ],
      },
      {
        kind: 'figure',
        id: 'cue-check',
        caption: 'Roll the cue on the table and watch it from the side.',
      },
      { kind: 'h', text: 'Reading the table' },
      {
        kind: 'p',
        text:
          'This app shows a 9-foot table, with a playing surface of 100 by 50 inches. An 8-foot ' +
          'table is 92 by 46. Many bar tables are 7 feet.',
      },
      {
        kind: 'figure',
        id: 'table-sizes',
        caption: 'On a smaller table, every shot is shorter.',
      },
      {
        kind: 'list',
        items: [
          'Slick cloth, often new: the cue ball slides farther before it rolls, so draw is easier.',
          'Cushions: they differ from table to table. Shoot a few banks to see how yours come off.',
          'Speed: roll a ball up the table and back before you play, and see how far it goes.',
        ],
      },
      {
        kind: 'figure',
        id: 'cloth-speed',
        caption: 'The same center hit on two cloths.',
      },
    ],
  },

  // ============================================================
  {
    id: 'etiquette-rules',
    title: 'Etiquette & rules basics',
    blurb: 'Common fouls, how to behave at the table, and how to rack.',
    body: [
      {
        kind: 'p',
        text:
          'Rules differ. This article names two sets: WPA, the world rules, and CSI, which runs the ' +
          'BCAPL and USAPL leagues. Bars, homes and other leagues have their own, so agree on the ' +
          'rules before you start.',
      },
      { kind: 'h', text: 'Common fouls' },
      {
        kind: 'p',
        text:
          'In both sets, the usual penalty is ball in hand: your opponent places the cue ball ' +
          'anywhere on the table. Fouls on the break can be different.',
      },
      {
        kind: 'list',
        items: [
          'Scratch: the cue ball goes into a pocket.',
          'Wrong ball first: the cue ball hits a ball you are not allowed to hit first.',
          'No rail: after the cue ball hits a legal ball, some ball must be potted or reach a ' +
            'rail. It can be the cue ball or any other ball.',
          'Double hit: the tip hits the cue ball twice. This happens easily when the cue ball is ' +
            'very close to the object ball.',
          'Ball off the table: knocking the cue ball or an object ball off the table.',
        ],
      },
      {
        kind: 'figure',
        id: 'fouls',
        caption: 'Four fouls to watch for.',
      },
      { kind: 'h', text: 'Where the two sets differ' },
      {
        kind: 'list',
        items: [
          'Touching a ball by accident: under WPA, touching any ball is a foul. Under CSI, ' +
            'touching the cue ball is a foul, but moving one object ball is not, unless it affects ' +
            'the shot.',
          'A ball frozen to a rail: under WPA, it counts as reaching a rail if it leaves that rail ' +
            'and comes back. Under CSI, it has to reach a different rail or touch another ball ' +
            'first.',
        ],
      },
      {
        kind: 'figure',
        id: 'frozen-rail',
        caption: 'The same shot, judged by the two sets of rules.',
      },
      { kind: 'h', text: '8-ball' },
      {
        kind: 'p',
        text:
          'One player has the solids (1 to 7) and the other the stripes (9 to 15). Pot your whole ' +
          'group, then the 8. The table is open after the break, which means groups are not decided ' +
          'until someone legally pots a ball.',
      },
      {
        kind: 'figure',
        id: 'groups',
        caption: 'A solid is one color all over. A stripe has a colored band on white.',
      },
      {
        kind: 'list',
        items: [
          'Calling shots: under both sets, you name the ball and pocket when the shot is not ' +
            'obvious. CSI says banks, kicks and combinations are never obvious.',
          'The 8 on the break: this does not win or lose under either set. The breaker can have ' +
            'the 8 put back on its spot or break again. If the breaker also fouled, the opponent can ' +
            'break again or take ball in hand with the 8 back on its spot. Under WPA the cue ball ' +
            'must then go behind the head string, and under CSI it can go anywhere.',
          'Losing on the 8: you lose if you pot it too early, pot it on a foul, pot it in the ' +
            'wrong pocket or knock it off the table. The break is an exception.',
        ],
      },
      { kind: 'h', text: '9-ball' },
      {
        kind: 'p',
        text:
          'The cue ball must hit the lowest-numbered ball first. You do not have to pot the balls in ' +
          'order. Potting the 9 on a legal shot wins, even by a combination.',
      },
      {
        kind: 'p',
        text:
          'Push out: on the shot right after the break, a player may say “push out” and play the cue ' +
          'ball anywhere, without having to hit a ball or a rail. The opponent then chooses who ' +
          'shoots next. Both sets have this rule.',
      },
      {
        kind: 'figure',
        id: 'push-out',
        caption: 'How a push out goes.',
      },
      { kind: 'h', text: 'Racking' },
      {
        kind: 'p',
        text:
          'Press the balls together so they all touch, then lift the rack away without moving them. ' +
          'The foot spot is the marked spot at the end where you rack.',
      },
      {
        kind: 'list',
        items: [
          '8-ball: a triangle with the front ball on the foot spot and the 8 in the middle of the ' +
            'third row. Put a solid in one back corner and a stripe in the other.',
          '9-ball: a diamond with the 1 in front and the 9 in the middle. WPA puts the 9 on the ' +
            'foot spot. CSI puts the 1 there.',
        ],
      },
      {
        kind: 'figure',
        id: 'rack-eight',
        caption: 'An 8-ball rack.',
      },
      {
        kind: 'figure',
        id: 'rack-nine',
        caption: 'A 9-ball rack under each set of rules.',
      },
      { kind: 'h', text: 'Table manners' },
      {
        kind: 'list',
        items: [
          'Stand still and out of the shooter’s line of sight.',
          'Wait for every ball to stop before you shoot. Shooting while a ball is moving is a ' +
            'foul.',
          'If a hit looks close, agree before the shot on someone to watch it.',
          'Keep drinks and chalk dust off the cloth, and do not sit on the rails.',
        ],
      },
      {
        kind: 'figure',
        id: 'where-to-stand',
        caption: 'The red area is what the shooter sees while aiming.',
      },
    ],
  },

  // ============================================================
  {
    id: 'glossary',
    title: 'Glossary',
    blurb: 'Thirty terms you will hear at a pool table, in plain words.',
    body: [
      {
        kind: 'figure',
        id: 'table-map',
        caption: 'The parts of a table. In the small pictures below, blue is the cue ball’s path and yellow is the object ball’s.',
      },
      { kind: 'term', term: 'Cue ball', def: 'The white ball, the one you hit with the cue.' },
      { kind: 'term', term: 'Object ball', def: 'Any ball other than the cue ball. Often it means the one you are trying to pot.' },
      { kind: 'term', term: 'Pocket', def: 'One of the six openings the balls drop into. There are four corner pockets and two side pockets.' },
      { kind: 'term', term: 'Rail / cushion', def: 'The raised edge around the table. The cushion is the rubber part the balls bounce off, and its front edge is called the nose.' },
      { kind: 'term', term: 'Diamond', def: 'One of the marks along the rails, also called a sight. They sit a few inches behind the nose of the cushion, so aiming at a diamond is not the same as aiming at the nose in front of it.' },
      { kind: 'term', term: 'Kitchen', def: 'The quarter of the table at the end you break from. The line that marks it off is the head string.' },
      { kind: 'term', term: 'Break', def: 'The first shot of a game, which scatters the racked balls.', figure: 'term-break' },
      { kind: 'term', term: 'Rack', def: 'The frame used to set up the balls, the group of balls it makes, or one game.', figure: 'term-rack' },
      { kind: 'term', term: 'Cut shot', def: 'A shot where the cue ball hits the object ball off center, so the two leave in different directions.', figure: 'term-cut' },
      { kind: 'term', term: 'Bank', def: 'A shot where the object ball hits a rail on its way to the pocket.', figure: 'term-bank' },
      { kind: 'term', term: 'Kick', def: 'A shot where the cue ball hits a rail before it hits an object ball.', figure: 'term-kick' },
      { kind: 'term', term: 'Long / short', def: 'How a ball comes off a rail. Long means wider than the mirror angle, and short means straighter back.', figure: 'term-long-short' },
      { kind: 'term', term: 'Carom', def: 'A shot where a ball glances off one ball and goes on to hit another ball or a pocket.', figure: 'term-carom' },
      { kind: 'term', term: 'Combination', def: 'A shot where the cue ball sends one object ball into another to pot it.', figure: 'term-combination' },
      { kind: 'term', term: 'English', def: 'Sidespin, from hitting the cue ball left or right of center. It mainly changes how the ball comes off a rail.', figure: 'term-english' },
      { kind: 'term', term: 'Running english', def: 'Sidespin that turns the ball the way it would roll along the rail. The ball comes off wider and keeps more speed. The opposite is reverse english.', figure: 'term-running' },
      { kind: 'term', term: 'Follow', def: 'A shot where the cue ball is rolling or has topspin when it hits, so it goes on forward.', figure: 'term-follow' },
      { kind: 'term', term: 'Draw', def: 'A shot where the cue ball still has backspin when it hits, so it comes back.', figure: 'term-draw' },
      { kind: 'term', term: 'Natural roll', def: 'Rolling with no sliding. A cue ball reaches this on its own if it travels far enough.', figure: 'term-roll' },
      { kind: 'term', term: 'Stun', def: 'A hit where the cue ball is sliding, with no forward or backward roll, at contact. On a straight shot it stops. On a cut it leaves near the tangent line.', figure: 'term-stun' },
      { kind: 'term', term: 'Tangent line', def: 'The line at 90° to the object ball’s path, starting from the ghost ball. A sliding cue ball leaves close to it.', figure: 'term-tangent' },
      { kind: 'term', term: '30° rule', def: 'A rolling cue ball leaves at about 30° from the line it came in on, for hits from quarter ball to three-quarter ball.', figure: 'term-thirty' },
      { kind: 'term', term: 'Ghost ball', def: 'The spot the cue ball must fill at contact to send the object ball where you want.', figure: 'term-ghost' },
      { kind: 'term', term: 'Throw', def: 'A small change in the object ball’s direction, caused by friction between the balls. On a plain cut it makes the shot come out fuller.', figure: 'term-throw' },
      { kind: 'term', term: 'Squirt / deflection', def: 'The cue ball starting off slightly to the side opposite your english.', figure: 'term-squirt' },
      { kind: 'term', term: 'Position play / shape', def: 'Choosing where the cue ball stops so the next shot is easy.', figure: 'term-shape' },
      { kind: 'term', term: 'Safety', def: 'A shot meant to leave your opponent a hard shot, not to pot a ball.', figure: 'term-safety' },
      { kind: 'term', term: 'Scratch', def: 'Putting the cue ball in a pocket, which is a foul.', figure: 'term-scratch' },
      { kind: 'term', term: 'Run out', def: 'Potting all the balls you need without missing a turn.' },
      { kind: 'term', term: 'Miscue', def: 'A bad hit where the tip slips off the cue ball. The usual causes are hitting too far from center and poor chalking.', figure: 'term-miscue' },
    ],
  },

  // ============================================================
  {
    id: 'practice-path',
    title: 'A practice path',
    blurb: 'What to learn first, and which lessons in this app go with each stage.',
    body: [
      {
        kind: 'p',
        text:
          'Work through these stages roughly in order. Move on when you can do a stage most of the ' +
          'time, and come back to earlier ones to warm up.',
      },
      {
        kind: 'figure',
        id: 'roadmap',
        caption: 'The eight stages in order.',
      },
      { kind: 'h', text: '1. A straight stroke' },
      {
        kind: 'p',
        text:
          'Put the cue ball in the middle of the kitchen, the end you break from. Shoot it straight ' +
          'up the table so it comes back to your tip. If it comes back to one side, you either aimed ' +
          'off line or hit it left or right of center.',
      },
      {
        kind: 'figure',
        id: 'stage-stroke',
        caption: 'If you hit it straight, it comes back along the same line.',
      },
      { kind: 'h', text: '2. Stop shots' },
      {
        kind: 'p',
        text:
          'Learn to stop the cue ball on a short, straight shot. Then move back and hit lower or ' +
          'firmer to keep it sliding. Use the Stop Shot lesson, then the Stop ladder in the Practice ' +
          'section to find the longest distance you can do it from.',
      },
      {
        kind: 'figure',
        id: 'stage-stop',
        caption: 'The Stop Shot lesson.',
      },
      { kind: 'h', text: '3. Cuts' },
      {
        kind: 'p',
        text:
          'Use the Cut Shots lessons in order: 15°, 30°, 45°, 60°. Say how much of the ball you plan ' +
          'to hit before each shot, then see whether you were right.',
      },
      {
        kind: 'figure',
        id: 'stage-cuts',
        caption: 'The four Cut Shots lessons.',
      },
      { kind: 'h', text: '4. Follow and draw' },
      {
        kind: 'p',
        text:
          'Pick a spot for the cue ball before each shot and see how close you get. Use the Follow ' +
          'Shot, Draw Shot and Draw for Position lessons. The Follow ladder and Draw ladder in the ' +
          'Practice section show how far away you can keep control.',
      },
      {
        kind: 'figure',
        id: 'stage-follow-draw',
        caption: 'Three targets for the cue ball on one straight shot.',
      },
      { kind: 'h', text: '5. Where the cue ball goes' },
      {
        kind: 'p',
        text:
          'Read “Where the cue ball goes” and learn the 90° and 30° rules. Then play Stun and the ' +
          'Tangent Line and The 30° Rule from the same setup. From here on, call the cue ball’s path before every shot.',
      },
      {
        kind: 'figure',
        id: 'stage-paths',
        caption: 'Both lessons use this setup.',
      },
      { kind: 'h', text: '6. English' },
      {
        kind: 'p',
        text:
          'Add sidespin once your stop, follow and draw are steady. Start with a small amount and ' +
          'watch what it does at the rail and to your aim. Use the two english lessons in Spin & ' +
          'English.',
      },
      {
        kind: 'figure',
        id: 'stage-english',
        caption: 'The two english lessons.',
      },
      { kind: 'h', text: '7. Banks and kicks' },
      {
        kind: 'p',
        text:
          'Start each one from the mirror line, then learn how your table differs from it. Keep the ' +
          'speed the same while you learn. Use the Bank Shots and Kick Shots lessons.',
      },
      {
        kind: 'figure',
        id: 'stage-banks',
        caption: 'Bank: the object ball hits a rail first. Kick: the cue ball does.',
      },
      { kind: 'h', text: '8. Playing a table' },
      {
        kind: 'p',
        text:
          'Throw out three balls and take ball in hand. Plan the order and where the cue ball should ' +
          'stop each time, then try to run them. Add a ball when you can do it often. The Advanced ' +
          'lessons add combinations, caroms and balls frozen to a rail.',
      },
      {
        kind: 'figure',
        id: 'stage-table',
        caption: 'An example plan for three balls.',
      },
    ],
    relatedShotIds: ['stop-shot', 'cut-15', 'draw-position', 'stun-run-through', 'outside-english-cut', 'bank-cross-side', 'kick-one-rail', 'combo-basic'],
  },
];

export function getBasicsArticle(id: string): BasicsArticle | undefined {
  return BASICS_ARTICLES.find((a) => a.id === id);
}
