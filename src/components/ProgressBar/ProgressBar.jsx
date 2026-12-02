import './ProgressBar.css';

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ProgressBar({ currentTime, duration, onSeek }) {
  const safeDuration = duration > 0 ? duration : 0;
  const clampedTime = Math.min(Math.max(0, currentTime), safeDuration);
  const percentage = safeDuration > 0 ? (clampedTime / safeDuration) * 100 : 0;

  return (
    <section aria-label="Track Progress" className="progress-section">
      <label data-component="ProgressSlider" className="progress-slider-wrapper">
        <span className="sr-only">Track Progress</span>
        <div className="progress-track-container">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${percentage}%` }} />
            <div className="progress-thumb" style={{ display: safeDuration > 0 ? 'block' : 'none' }} />
          </div>
          <input
            type="range"
            min={0}
            max={safeDuration || 100}
            value={clampedTime}
            step={1}
            aria-label="Playback position"
            className="progress-range-input"
            onChange={(event) => onSeek?.(Number(event.target.value))}
          />
        </div>

        <div className="progress-times">
          <span className="progress-time">{formatTime(clampedTime)}</span>
          <span className="progress-time">{formatTime(safeDuration)}</span>
        </div>
      </label>
    </section>
  );
}

