interface BallsMovedProps {
  onReset: () => void;
}

export function BallsMoved({ onReset }: BallsMovedProps) {
  return (
    <div className="practice-moved" role="status">
      <p>The balls have moved, so this is a different shot. Reset to log it.</p>
      <button type="button" className="btn" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
