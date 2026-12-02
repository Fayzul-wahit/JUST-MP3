import { VolumeIndicator } from '../VolumeIndicator/VolumeIndicator';
import './Joystick.css';

export function Joystick({
  isPlaying,
  isExpanded,
  isAdjustingVolume,
  activeDirection,
  volume,
  knobOffset,
  pointerHandlers,
  onTogglePlay,
  onStepPrevious,
  onStepNext,
  onAdjustVolume,
}) {
  const volumeIcon = volume === 0 ? 'volume_off' : activeDirection === 'down' ? 'volume_down' : 'volume_up';

  return (
    <section
      aria-label={isExpanded ? 'Expanded Gesture Joystick' : 'Playback Control'}
      className="joystick-section"
    >
      {!isExpanded ? (
        <div data-component="GestureJoystick" className="joystick-normal-wrap">
          <button
            type="button"
            aria-label={isPlaying ? 'Pause playback (hold for joystick controls)' : 'Play playback (hold for joystick controls)'}
            aria-pressed={isPlaying}
            className="neu-knob-lg joystick-center-btn"
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onTogglePlay?.();
              }
            }}
            {...pointerHandlers}
          >
            <span
              className="material-symbols-outlined is-filled joystick-play-icon"
              aria-hidden="true"
            >
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
      ) : (
        <div
          data-component="GestureJoystick"
          className="joystick-orbit joystick-orbit-enter"
          onContextMenu={(event) => event.preventDefault()}
          {...pointerHandlers}
        >
          {/* Top: Volume Up */}
          <div className="joystick-slot-top">
            <button
              type="button"
              data-component="DirectionalControl"
              aria-label={activeDirection === 'up' ? 'Increasing volume' : 'Increase volume'}
              aria-pressed={activeDirection === 'up'}
              onClick={() => onAdjustVolume?.(5)}
              className={`joystick-satellite joystick-satellite-enter ${
                activeDirection === 'up' ? 'neu-satellite-active is-active' : 'neu-satellite'
              }`}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                volume_up
              </span>
            </button>
          </div>

          {/* Left: Previous Track */}
          <div className="joystick-slot-left">
            <button
              type="button"
              data-component="DirectionalControl"
              aria-label="Previous track"
              aria-pressed={activeDirection === 'left'}
              onClick={onStepPrevious}
              className={`joystick-satellite joystick-satellite-enter ${
                activeDirection === 'left' ? 'neu-satellite-active is-active' : 'neu-satellite'
              }`}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                skip_previous
              </span>
            </button>
          </div>

          {/* Center: Held Play/Pause Knob or Volume Feedback */}
          <div className="joystick-slot-center">
            {isAdjustingVolume ? <VolumeIndicator volume={volume} /> : null}

            <div
              role={isAdjustingVolume ? 'status' : 'button'}
              tabIndex={0}
              aria-label={
                isAdjustingVolume
                  ? `Volume ${Math.round(volume)} percent`
                  : isPlaying
                    ? 'Pause playback (joystick held)'
                    : 'Play playback (joystick held)'
              }
              className={`joystick-held-knob ${
                isAdjustingVolume ? 'neu-knob-held neu-knob-held--volume' : 'neu-knob-held'
              }`}
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
            >
              {isAdjustingVolume ? (
                <>
                  <span className="material-symbols-outlined volume-readout-icon" aria-hidden="true">
                    {volumeIcon}
                  </span>
                  <span className="volume-readout-value">{Math.round(volume)}%</span>
                </>
              ) : (
                <span
                  className="material-symbols-outlined is-filled joystick-held-icon"
                  aria-hidden="true"
                >
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              )}
            </div>
          </div>

          {/* Right: Next Track */}
          <div className="joystick-slot-right">
            <button
              type="button"
              data-component="DirectionalControl"
              aria-label="Next track"
              aria-pressed={activeDirection === 'right'}
              onClick={onStepNext}
              className={`joystick-satellite joystick-satellite-enter ${
                activeDirection === 'right' ? 'neu-satellite-active is-active' : 'neu-satellite'
              }`}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                skip_next
              </span>
            </button>
          </div>

          {/* Bottom: Volume Down */}
          <div className="joystick-slot-bottom">
            <button
              type="button"
              data-component="DirectionalControl"
              aria-label={activeDirection === 'down' ? 'Decreasing volume' : 'Decrease volume'}
              aria-pressed={activeDirection === 'down'}
              onClick={() => onAdjustVolume?.(-5)}
              className={`joystick-satellite joystick-satellite-enter ${
                activeDirection === 'down' ? 'neu-satellite-active is-active' : 'neu-satellite'
              }`}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                volume_down
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

