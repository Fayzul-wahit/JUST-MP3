import { useCallback, useEffect, useRef, useState } from 'react';

const HOLD_DELAY_MS = 220;
const DRAG_THRESHOLD_PX = 18;
const MAX_KNOB_OFFSET_PX = 14;
const VERTICAL_STEP_PX = 5;   // pixels of drag needed per 1% volume step

export function useJoystick({
  volume,
  onTogglePlay,
  onChangeVolume,
  onNext,
  onPrevious,
}) {
  const [isExpanded, setIsExpanded]           = useState(false);
  const [isAdjustingVolume, setIsAdjustingVolume] = useState(false);
  const [activeDirection, setActiveDirection]  = useState(null);
  const [knobOffset, setKnobOffset]            = useState({ x: 0, y: 0 });
  const [isCancelled, setIsCancelled]          = useState(false);

  const holdTimerRef = useRef(null);

  // Always mirrors the latest volume prop — never written manually
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  // Stable callback refs — never go stale inside useCallback
  const onChangeVolumeRef = useRef(onChangeVolume);
  onChangeVolumeRef.current = onChangeVolume;
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;
  const onPreviousRef = useRef(onPrevious);
  onPreviousRef.current = onPrevious;
  const onTogglePlayRef = useRef(onTogglePlay);
  onTogglePlayRef.current = onTogglePlay;

  const pointerStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    expanded: false,
    cancelled: false,
    trackActionTriggered: false,
    lastVerticalY: 0,
    lockedDirection: null,   // once a direction locks, it stays locked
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
      cancelled: false,
      trackActionTriggered: false,
      lastVerticalY: 0,
      lockedDirection: null,
    };
    setIsExpanded(false);
    setIsAdjustingVolume(false);
    setActiveDirection(null);
    setKnobOffset({ x: 0, y: 0 });
    setIsCancelled(false);
  }, [clearHoldTimer]);

  useEffect(() => () => clearHoldTimer(), [clearHoldTimer]);

  // Safe volume change — reads ref (always current), calls player
  const changeVolume = useCallback((delta) => {
    const next = Math.min(100, Math.max(0, volumeRef.current + delta));
    onChangeVolumeRef.current?.(next);
  }, []);

  const onPointerDown = useCallback((event) => {
    if (event.button !== undefined && event.button !== 0) return;

    const state = pointerStateRef.current;
    state.active             = true;
    state.pointerId          = event.pointerId;
    state.startX             = event.clientX;
    state.startY             = event.clientY;
    state.expanded           = false;
    state.cancelled          = false;
    state.trackActionTriggered = false;
    state.lastVerticalY      = event.clientY;
    state.lockedDirection    = null;

    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* ignore */ }

    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      if (!pointerStateRef.current.active) return;
      pointerStateRef.current.expanded = true;
      setIsExpanded(true);
    }, HOLD_DELAY_MS);
  }, [clearHoldTimer]);

  const onPointerMove = useCallback((event) => {
    const state = pointerStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const dx       = event.clientX - state.startX;
    const dy       = event.clientY - state.startY;
    const distance = Math.hypot(dx, dy);

    // Expand on fast drag even before hold timer fires
    if (!state.expanded) {
      if (distance > DRAG_THRESHOLD_PX) {
        clearHoldTimer();
        state.expanded = true;
        setIsExpanded(true);
      } else {
        return;
      }
    }

    // Move the knob visual (clamped)
    const scale = distance > 0 ? Math.min(1, MAX_KNOB_OFFSET_PX / distance) : 0;
    setKnobOffset({ x: Math.round(dx * scale), y: Math.round(dy * scale) });

    // ── Cancel zone: return to center ───────────────────────────────
    if (distance < DRAG_THRESHOLD_PX) {
      state.cancelled = true;
      state.lockedDirection = null;
      setActiveDirection(null);
      setIsAdjustingVolume(false);
      setIsCancelled(true);
      return;
    }

    state.cancelled = false;
    setIsCancelled(false);

    // ── Lock direction on first meaningful move ──────────────────────
    if (!state.lockedDirection) {
      state.lockedDirection = Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy < 0 ? 'up' : 'down');
    }

    const dir = state.lockedDirection;
    setActiveDirection(dir);

    // ── Execute action based on locked direction ─────────────────────
    if (dir === 'right' || dir === 'left') {
      // Track skip — fires once per gesture
      setIsAdjustingVolume(false);
      if (!state.trackActionTriggered) {
        state.trackActionTriggered = true;
        if (dir === 'right') onNextRef.current?.();
        else onPreviousRef.current?.();
      }
    } else {
      // Volume — continuous while dragging up/down
      setIsAdjustingVolume(true);
      const moveY = state.lastVerticalY - event.clientY;
      if (Math.abs(moveY) >= VERTICAL_STEP_PX) {
        // Every VERTICAL_STEP_PX pixels = 1% volume
        const steps = Math.trunc(moveY / VERTICAL_STEP_PX);
        changeVolume(steps);                        // steps is +N or -N
        state.lastVerticalY = event.clientY;
      }
    }
  }, [clearHoldTimer, changeVolume]);

  const onPointerUp = useCallback((event) => {
    const state = pointerStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const wasExpanded = state.expanded;
    const wasCancelled = state.cancelled;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch { /* ignore */ }

    resetGesture();

    // Tap = play/pause; expanded but cancelled = no action; expanded = action already fired
    if (!wasExpanded && !wasCancelled) {
      onTogglePlayRef.current?.();
    }
  }, [resetGesture]);

  const onPointerCancel = useCallback(() => {
    resetGesture();
  }, [resetGesture]);

  const adjustVolumeStep = useCallback((delta) => {
    changeVolume(delta);
    setIsAdjustingVolume(true);
    setActiveDirection(delta >= 0 ? 'up' : 'down');
  }, [changeVolume]);

  return {
    isExpanded,
    isAdjustingVolume,
    activeDirection,
    isCancelled,
    volume,
    knobOffset,
    adjustVolumeStep,
    pointerHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  };
}