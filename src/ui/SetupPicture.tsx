import { BALL_COLORS, BALL_R, DIAMOND_IN, FELT, GUIDES, isStripe, POCKETS, TABLE } from '../engine/constants';
import type { BallPos } from '../engine/types';

const FRAME = 5.5;
/** Drawn larger than life so the ball numbers can be read on a phone. */
const R = 3;

interface SetupPictureProps {
  balls: BallPos[];
  /** A ladder counts from the right end only, and its balls sit on one line. */
  ladder?: boolean;
}

/** The table seen from above, with the diamonds numbered and each ball's lines to them. */
export function SetupPicture({ balls, ladder = false }: SetupPictureProps) {
  const { W, H } = TABLE;
  const across = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ n, x: ladder ? W - n * DIAMOND_IN : n * DIAMOND_IN }));
  const up = [1, 2, 3].map((n) => ({ n, y: H - n * DIAMOND_IN }));
  // Ladder balls stay below the middle, so a phone gets just that half, larger.
  const top = ladder ? H / 2 - 3 : -FRAME;
  const halves = [...Array(8).keys()].map((n) => (n + 0.5) * DIAMOND_IN);

  return (
    <svg
      className={ladder ? 'setup-picture setup-picture-wide' : 'setup-picture'}
      viewBox={`${-FRAME} ${top} ${W + 2 * FRAME} ${H + FRAME - top}`}
      role="img"
      aria-label={`The ${ladder ? 'bottom half of the ' : ''}table from above, with the balls in place and the diamonds numbered`}
    >
      <rect x={-FRAME} y={-FRAME} width={W + 2 * FRAME} height={H + 2 * FRAME} rx={2.5} fill={FELT.wood} />
      <rect width={W} height={H} fill={FELT.cloth} />
      {POCKETS.map((p) => (
        <circle key={p.id} cx={p.x} cy={H - p.y + (p.x === W / 2 ? (p.y === 0 ? 2.6 : -2.6) : 0)} r={3} fill={FELT.pocket} />
      ))}

      <g fill={FELT.diamond}>
        {across.filter(({ n }) => n !== 4).map(({ n, x }) => <Mark key={n} x={x} y={-FRAME / 2} />)}
        {up.map(({ n, y }) => <Mark key={n} x={W + FRAME / 2} y={y} />)}
        {ladder && up.map(({ n, y }) => <Mark key={n} x={-FRAME / 2} y={y} />)}
      </g>
      <g stroke={FELT.diamond} strokeWidth={0.4} opacity={0.7}>
        {halves.map((x) => <line key={x} x1={x} x2={x} y1={H + 0.4} y2={H + 2} />)}
        {!ladder && halves.slice(0, 4).map((y) => <line key={y} x1={-0.4} x2={-2} y1={y} y2={y} />)}
      </g>
      <g className="setup-numbers">
        {across.map(({ n, x }) => <text key={n} x={x} y={H + FRAME / 2 + 0.2}>{n}</text>)}
        {!ladder && up.map(({ n, y }) => <text key={n} x={-FRAME / 2} y={y}>{n}</text>)}
      </g>

      {ladder && (
        <line x1={W} y1={H} x2={0} y2={H / 2} stroke={GUIDES.ghost} strokeWidth={0.6} strokeDasharray="0.6 1.4" />
      )}
      {balls.map((ball) => {
        const color = ball.id === 'cue' ? GUIDES.aim : GUIDES.object;
        return (
          <g key={ball.id} stroke={color} strokeWidth={0.6} strokeDasharray="1.8 1.2">
            <line x1={ball.x} y1={H - ball.y} x2={ball.x} y2={H} />
            {!ladder && ball.y - BALL_R > 0.05 && <line x1={ball.x} y1={H - ball.y} x2={0} y2={H - ball.y} />}
          </g>
        );
      })}
      {balls.map((ball) => {
        const y = H - Math.min(H - R, Math.max(R, ball.y));
        const color = BALL_COLORS[ball.id];
        return (
          <g key={ball.id}>
            <circle cx={ball.x} cy={y} r={R} fill={isStripe(ball.id) ? BALL_COLORS.cue : color} />
            {isStripe(ball.id) && <circle cx={ball.x} cy={y} r={R - 0.5} fill="none" stroke={color} strokeWidth={1} />}
            {ball.id !== 'cue' && (
              <>
                {!isStripe(ball.id) && <circle cx={ball.x} cy={y} r={2.1} fill={BALL_COLORS.cue} />}
                <text className="setup-ball" x={ball.x} y={y + 0.1}>{ball.id}</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Mark({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 1.1}l1.1 1.1l-1.1 1.1l-1.1 -1.1z`} />;
}
