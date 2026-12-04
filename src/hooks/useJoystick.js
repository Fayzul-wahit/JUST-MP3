import { useCallback, useEffect, useRef, useState } from 'react';

const TAP_MAX_DURATION_MS = 200;
const TAP_MAX_MOVE_PX = 10;
const HOLD_DELAY_MS = 310;
const DIRECTION_LOCK_THRESHOLD_PX = 18;
const MAX_KNOB_OFFSET_PX = 14;
const VOLUME_STEP_PERCENT = 10;

/**
 * Signature Gesture Joystick hook.
 * - Short tap (<200ms, <10px): toggles Play/Pause only.
 * - Long press (>300ms): expands joystick without triggering Play/Pause.
 * - Drag >= 18px: locks a single direction; fades/disables the other 3.
 * - Pointer release: executes locked action once, collapses, and resets state.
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
  const [previewVolume, setPreviewVolume] = useState(volume);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const holdTimerRef = useRef(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const callbacksRef = useRef({
    onTogglePlay,
    onChangeVolume,
    onNext,
    onPrevious,
  });
  callbacksRef.current = {
    onTogglePlay,
    onChangeVolume,
    onNext,
    onPrevious,
  };

  const gestureRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    maxDistance: 0,
    expanded: false,
    lockedDirection: null,
    targetVolume: volume,
    actionExecuted: false,
  });

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const resetGesture = useCallback(() => {
    clearHoldTimer();
    gestureRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      startTime: 0,
      maxDistance: 0,
      expanded: false,
      lockedDirection: null,
      targetVolume: volumeRef.current,
      actionExecuted: false,
    };
    setIsExpanded(false);
    setIsAdjustingVolume(false);
    setActiveDirection(null);
    setPreviewVolume(volumeRef.current);
    setKnobOffset({ x: 0, y: 0 });
  }, [clearHoldTimer]);

  const handleGlobalPointerMove = useCallback((event) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerId !== event.pointerId) return;

    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;
    const distance = Math.hypot(dx, dy);
    if (distance > g.maxDistance) {
      g.maxDistance = distance;
    }

    // Cancel pending tap if user moves past 10px before hold completes
    if (!g.expanded) {
      return;
    }

    const clampedScale = distance > 0 ? Math.min(1, MAX_KNOB_OFFSET_PX / distance) : 0;
    setKnobOffset({
      x: Math.round(dx * clampedScale),
      y: Math.round(dy * clampedScale),
    });

    // Lock exactly one direction once drag crosses >= 18px (>= 15px threshold)
    if (!g.lockedDirection && distance >= DIRECTION_LOCK_THRESHOLD_PX) {
      const dir =
        Math.abs(dx) >= Math.abs(dy)
          ? dx > 0
            ? 'right'
            : 'left'
          : dy < 0
            ? 'up'
            : 'down';

      g.lockedDirection = dir;
      setActiveDirection(dir);

      if (dir === 'up' || dir === 'down') {
        const delta = dir === 'up' ? VOLUME_STEP_PERCENT : -VOLUME_STEP_PERCENT;
        const nextVol = Math.min(100, Math.max(0, volumeRef.current + delta));
        g.targetVolume = nextVol;
        setPreviewVolume(nextVol);
        setIsAdjustingVolume(true);
      } else {
        setIsAdjustingVolume(false);
      }
    }
  }, []);

  const detachWindowListeners = useCallback(() => {
    window.removeEventListener('pointermove', handleGlobalPointerMove);
    window.removeEventListener('pointerup', handleGlobalPointerUp);
    window.removeEventListener('pointercancel', handleGlobalPointerCancel);
  }, [handleGlobalPointerMove]);

  function handleGlobalPointerUp(event) {
    const g = gestureRef.current;
    if (!g.active || g.pointerId !== event.pointerId) return;

    const elapsed = Date.now() - g.startTime;
    const wasExpanded = g.expanded;
    const locked = g.lockedDirection;
    const maxDist = g.maxDistance;
    const targetVol = g.targetVolume;
    const alreadyExecuted = g.actionExecuted;

    g.actionExecuted = true;
    detachWindowListeners();
    resetGesture();

    if (alreadyExecuted) return;

    if (!wasExpanded) {
      // Short tap only: < 200ms and < 10px movement
      if (elapsed < TAP_MAX_DURATION_MS && maxDist < TAP_MAX_MOVE_PX) {
        callbacksRef.current.onTogglePlay?.();
      }
      return;
    }

    // Long press released: execute locked direction action once (never Play/Pause)
    if (locked === 'right') {
      callbacksRef.current.onNext?.();
    } else if (locked === 'left') {
      callbacksRef.current.onPrevious?.();
    } else if (locked === 'up' || locked === 'down') {
      callbacksRef.current.onChangeVolume?.(targetVol);
    }
  }

  function handleGlobalPointerCancel(event) {
    const g = gestureRef.current;
    if (!g.active || (event && g.pointerId !== event.pointerId)) return;
    detachWindowListeners();
    resetGesture();
  }

  useEffect(
    () => () => {
      clearHoldTimer();
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerCancel);
    },
    [clearHoldTimer, handleGlobalPointerMove]
  );

  const onPointerDown = useCallback(
    (event) => {
      if (event.isPrimary === false) return;
      if (event.button !== undefined && event.button !== 0) return;
      if (gestureRef.current.active) return;

      clearHoldTimer();

      gestureRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTime: Date.now(),
        maxDistance: 0,
        expanded: false,
        lockedDirection: null,
        targetVolume: volumeRef.current,
        actionExecuted: false,
      };

      window.addEventListener('pointermove', handleGlobalPointerMove);
      window.addEventListener('pointerup', handleGlobalPointerUp);
      window.addEventListener('pointercancel', handleGlobalPointerCancel);

      holdTimerRef.current = window.setTimeout(() => {
        const g = gestureRef.current;
        if (!g.active) return;
        g.expanded = true;
        setIsExpanded(true);
      }, HOLD_DELAY_MS);
    },
    [clearHoldTimer, handleGlobalPointerMove]
  );

  const adjustVolumeStep = useCallback((delta) => {
    const nextVol = Math.min(100, Math.max(0, volumeRef.current + delta));
    volumeRef.current = nextVol;
    callbacksRef.current.onChangeVolume?.(nextVol);
    setPreviewVolume(nextVol);
    setIsAdjustingVolume(true);
    setActiveDirection(delta >= 0 ? 'up' : 'down');
  }, []);

  return {
    isExpanded,
    isAdjustingVolume,
    activeDirection,
    displayVolume: isAdjustingVolume ? previewVolume : volume,
    knobOffset,
    adjustVolumeStep,
    pointerHandlers: {
      onPointerDown,
    },
  };
}
