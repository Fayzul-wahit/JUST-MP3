import { VolumeIndicator } from '../VolumeIndicator/VolumeIndicator';
import './Joystick.css';

export function Joystick({
  isPlaying,
  isExpanded,
  isAdjustingVolume,
  activeDirection,
  isCancelled,
  volume,
  knobOffset,
  pointerHandlers,
  onTogglePlay,
  onStepPrevious,
  onStepNext,
  onAdjustVolume,
}) {
  const volumeIcon =
    volume === 0 ? 'volume_off'
    : activeDirection === 'down' ? 'volume_down'
    : 'volume_up';

  // A satellite is faded when another direction is locked and it isn't that one
  const dimmed = (dir) =>
    activeDirection !== null && activeDirection !== dir && !isCancelled
      ? ' is-dimmed'
      : '';

  const satelliteClass = (dir) => {
    const active = activeDirection === dir && !isCancelled;
    return `joystick-satellite joystick-satellite-enter${active ? ' neu-satellite-active is-active' : ' neu-satellite'}${dimmed(dir)}`;
  };

  return (
    <section
      aria-label={isExpanded ? 'Expanded Gesture Joystick' : 'Playback Control'}
      className="joystick-section"
    >
      {!isExpanded ? (
        <div data-component="GestureJoystick" className="joystick-normal-wrap">
          <button
            type="button"
            aria-label={isPlaying ? 'Pause (hold for joystick)' : 'Play (hold for joystick)'}
            aria-pressed={isPlaying}
            className="neu-knob-lg joystick-center-btn"
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTogglePlay?.();
              }
            }}
            {...pointerHandlers}
          >
            <span className="material-symbols-outlined is-filled joystick-play-icon" aria-hidden="true">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
      ) : (
        <div
          data-component="GestureJoystick"
          className="joystick-orbit joystick-orbit-enter"
          onContextMenu={(e) => e.preventDefault()}
          {...pointerHandlers}
        >
          {/* Top — Volume Up */}
          <div className="joystick-slot-top">
            <button
              type="button"
              aria-label="Increase volume"
              aria-pressed={activeDirection === 'up'}
              onClick={() => onAdjustVolume?.(5)}
              className={satelliteClass('up')}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                volume_up
              </span>
            </button>
          </div>

          {/* Left — Previous */}
          <div className="joystick-slot-left">
            <button
              type="button"
              aria-label="Previous track"
              aria-pressed={activeDirection === 'left'}
              onClick={onStepPrevious}
              className={satelliteClass('left')}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                skip_previous
              </span>
            </button>
          </div>

          {/* Centre — held knob / volume readout / cancel indicator */}
          <div className="joystick-slot-center">
            {isAdjustingVolume && !isCancelled ? <VolumeIndicator volume={volume} /> : null}

            <div
              role={isAdjustingVolume ? 'status' : 'button'}
              tabIndex={0}
              aria-label={
                isCancelled
                  ? 'Release to cancel'
                  : isAdjustingVolume
                  ? `Volume ${Math.round(volume)} percent`
                  : isPlaying
                  ? 'Pause (joystick held)'
                  : 'Play (joystick held)'
              }
              className={`joystick-held-knob${isCancelled ? ' is-cancel' : isAdjustingVolume ? ' neu-knob-held neu-knob-held--volume' : ' neu-knob-held'}`}
              style={{ transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)` }}
            >
              {isCancelled ? (
                <span className="material-symbols-outlined joystick-cancel-icon" aria-hidden="true">
                  close
                </span>
              ) : isAdjustingVolume ? (
                <>
                  <span className="material-symbols-outlined volume-readout-icon" aria-hidden="true">
                    {volumeIcon}
                  </span>
                  <span className="volume-readout-value">{Math.round(volume)}%</span>
                </>
              ) : (
                <span className="material-symbols-outlined is-filled joystick-held-icon" aria-hidden="true">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              )}
            </div>
          </div>

          {/* Right — Next */}
          <div className="joystick-slot-right">
            <button
              type="button"
              aria-label="Next track"
              aria-pressed={activeDirection === 'right'}
              onClick={onStepNext}
              className={satelliteClass('right')}
            >
              <span className="material-symbols-outlined joystick-satellite-icon" aria-hidden="true">
                skip_next
              </span>
            </button>
          </div>

          {/* Bottom — Volume Down */}
          <div className="joystick-slot-bottom">
            <button
              type="button"
              aria-label="Decrease volume"
              aria-pressed={activeDirection === 'down'}
              onClick={() => onAdjustVolume?.(-5)}
              className={satelliteClass('down')}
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