import './VolumeIndicator.css';

const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function VolumeIndicator({ volume }) {
  const clamped = Math.min(100, Math.max(0, Math.round(volume)));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <svg
      data-component="VolumeIndicator"
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="volume-arc-svg"
    >
      <circle cx="50" cy="50" r={RADIUS} className="volume-arc-track" />
      <circle
        cx="50"
        cy="50"
        r={RADIUS}
        className="volume-arc-fill"
        strokeDasharray={CIRCUMFERENCE.toFixed(1)}
        strokeDashoffset={offset.toFixed(1)}
      />
    </svg>
  );
}

