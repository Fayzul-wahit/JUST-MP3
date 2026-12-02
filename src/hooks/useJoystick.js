import { useCallback, useEffect, useRef, useState } from 'react';

const HOLD_DELAY_MS = 220;
const DRAG_THRESHOLD_PX = 22;
const MAX_KNOB_OFFSET_PX = 14;
const CIRCULAR_RADIUS_MIN_PX = 28;
const ANGLE_STEP_RAD = 0.14;

function normalizeAngleDelta(delta) {
  let wrapped = delta;
  while (wrapped > Math.PI) wrapped -= 2 * Math.PI;
  while (wrapped < -Math.PI) wrapped += 2 * Math.PI;
  return wrapped;
}

/**
 * Milestone 1 Joystick UI state & pointer gesture preview hook.
 * Distinguishes tap (Play/Pause) from press-and-hold (expanded joystick + volume UI feedback).
 */
export function useJoystick({
  volume,
  onTogglePlay,
  onChangeVolume,
  onNext,
  onPrevious,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAdjustingVolume, setIsAdjustingVolume] = useState(false);
  const [activeDirection, setActiveDirection] = useState(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const holdTimerRef = useRef(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const pointerStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    expanded: false,
    trackActionTriggered: false,
    lastAngle: null,
    lastVerticalY: 0,
  });

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const resetGesture = useCallback(() => {
    clearHoldTimer();
    pointerStateRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      expanded: false,
      trackActionTriggered: false,
      lastAngle: null,
      lastVerticalY: 0,
    };
    setIsExpanded(false);
    setIsAdjustingVolume(false);
    setActiveDirection(null);
    setKnobOffset({ x: 0, y: 0 });
  }, [clearHoldTimer]);

  useEffect(() => () => clearHoldTimer(), [clearHoldTimer]);

  const onPointerDown = useCallback(
    (event) => {
      if (event.button !== undefined && event.button !== 0) return;

      const state = pointerStateRef.current;
      state.active = true;
      state.pointerId = event.pointerId;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.expanded = false;
      state.trackActionTriggered = false;
      state.lastAngle = null;
      state.lastVerticalY = event.clientY;

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if synthetic event does not support pointer capture
      }

      clearHoldTimer();
      holdTimerRef.current = window.setTimeout(() => {
        if (!pointerStateRef.current.active) return;
        pointerStateRef.current.expanded = true;
        setIsExpanded(true);
      }, HOLD_DELAY_MS);
    },
    [clearHoldTimer]
  );

  const onPointerMove = useCallback(
    (event) => {
      const state = pointerStateRef.current;
      if (!state.active || state.pointerId !== event.pointerId) return;

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const distance = Math.hypot(dx, dy);

      // Cancel tap if user drags before hold timer finishes; expand immediately if moved past threshold
      if (!state.expanded) {
        if (distance > DRAG_THRESHOLD_PX) {
          clearHoldTimer();
          state.expanded = true;
          setIsExpanded(true);
        } else {
          return;
        }
      }

      const clampedScale = distance > 0 ? Math.min(1, MAX_KNOB_OFFSET_PX / distance) : 0;
      setKnobOffset({
        x: Math.round(dx * clampedScale),
        y: Math.round(dy * clampedScale),
      });

      // Circular volume adjustment when orbiting outside inner deadzone
      if (distance >= CIRCULAR_RADIUS_MIN_PX) {
        const currentAngle = Math.atan2(dy, dx);
        if (state.lastAngle !== null) {
          const delta = normalizeAngleDelta(currentAngle - state.lastAngle);
          if (Math.abs(delta) >= ANGLE_STEP_RAD) {
            const step = delta > 0 ? 2 : -2;
            const nextVol = Math.min(100, Math.max(0, volumeRef.current + step));
            volumeRef.current = nextVol;
            onChangeVolume?.(nextVol);
            setIsAdjustingVolume(true);
            setActiveDirection(delta > 0 ? 'up' : 'down');
            state.lastAngle = currentAngle;
            return;
          }
        } else {
          state.lastAngle = currentAngle;
        }
      } else {
        state.lastAngle = null;
      }

      if (distance < DRAG_THRESHOLD_PX) {
        setActiveDirection(null);
        return;
      }

      // Cardinal direction detection
      if (Math.abs(dx) > Math.abs(dy)) {
        const dir = dx > 0 ? 'right' : 'left';
        setActiveDirection(dir);
        if (!state.trackActionTriggered) {
          state.trackActionTriggered = true;
          if (dir === 'right') onNext?.();
          if (dir === 'left') onPrevious?.();
        }
      } else {
        const dir = dy < 0 ? 'up' : 'down';
        setActiveDirection(dir);
        setIsAdjustingVolume(true);

        const moveY = state.lastVerticalY - event.clientY;
        if (Math.abs(moveY) >= 6) {
          const deltaVol = moveY > 0 ? 2 : -2;
          const nextVol = Math.min(100, Math.max(0, volumeRef.current + deltaVol));
          volumeRef.current = nextVol;
          onChangeVolume?.(nextVol);
          state.lastVerticalY = event.clientY;
        }
      }
    },
    [clearHoldTimer, onChangeVolume, onNext, onPrevious]
  );

  const onPointerUp = useCallback(
    (event) => {
      const state = pointerStateRef.current;
      if (!state.active || state.pointerId !== event.pointerId) return;

      const wasExpanded = state.expanded;
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      resetGesture();

      // Only toggle Play/Pause on clean tap, never after long-press expansion
      if (!wasExpanded) {
        onTogglePlay?.();
      }
    },
    [onTogglePlay, resetGesture]
  );

  const onPointerCancel = useCallback(() => {
    resetGesture();
  }, [resetGesture]);

  const adjustVolumeStep = useCallback(
    (delta) => {
      const nextVol = Math.min(100, Math.max(0, volumeRef.current + delta));
      volumeRef.current = nextVol;
      onChangeVolume?.(nextVol);
      setIsAdjustingVolume(true);
      setActiveDirection(delta >= 0 ? 'up' : 'down');
    },
    [onChangeVolume]
  );

  return {
    isExpanded,
    isAdjustingVolume,
    activeDirection,
    volume,
    knobOffset,
    adjustVolumeStep,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  };
}

