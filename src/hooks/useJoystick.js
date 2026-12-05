import { useCallback, useEffect, useRef, useState } from 'react';

const HOLD_DELAY_MS    = 220;
const DRAG_THRESHOLD_PX = 18;
const MAX_KNOB_OFFSET_PX = 14;

// How many pixels of vertical drag = 1% volume change
// Lower = more sensitive. 3px per 1% feels natural.
const PX_PER_PERCENT = 3;

export function useJoystick({
  volume,
  onTogglePlay,
  onChangeVolume,
  onNext,
  onPrevious,
}) {
  const [isExpanded,       setIsExpanded]       = useState(false);
  const [isAdjustingVolume,setIsAdjustingVolume]= useState(false);
  const [activeDirection,  setActiveDirection]  = useState(null);
  const [knobOffset,       setKnobOffset]       = useState({ x: 0, y: 0 });
  const [isCancelled,      setIsCancelled]      = useState(false);

  const holdTimerRef = useRef(null);

  // Always mirrors latest React volume (0-100). Never written manually.
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  // Stable callback refs — never stale inside useCallback
  const onChangeVolumeRef = useRef(onChangeVolume);
  onChangeVolumeRef.current = onChangeVolume;
  const onNextRef     = useRef(onNext);     onNextRef.current     = onNext;
  const onPreviousRef = useRef(onPrevious); onPreviousRef.current = onPrevious;
  const onTogglePlayRef = useRef(onTogglePlay); onTogglePlayRef.current = onTogglePlay;

  const pointerStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    expanded: false,
    cancelled: false,
    lockedDirection: null,  // locked once, never changes mid-gesture
    trackActionQueued: null, // 'next' | 'previous' | null — fires on release
    // Volume tracking — absolute position relative to drag start
    volumeAtDragStart: 0,   // volume when up/down drag began
    dragStartY: 0,          // clientY when up/down drag began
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
      lockedDirection: null,
      trackActionQueued: null,
      volumeAtDragStart: 0,
      dragStartY: 0,
    };
    setIsExpanded(false);
    setIsAdjustingVolume(false);
    setActiveDirection(null);
    setKnobOffset({ x: 0, y: 0 });
    setIsCancelled(false);
  }, [clearHoldTimer]);

  useEffect(() => () => clearHoldTimer(), [clearHoldTimer]);

  const onPointerDown = useCallback((event) => {
    if (event.button !== undefined && event.button !== 0) return;

    const state          = pointerStateRef.current;
    state.active         = true;
    state.pointerId      = event.pointerId;
    state.startX         = event.clientX;
    state.startY         = event.clientY;
    state.expanded       = false;
    state.cancelled      = false;
    state.lockedDirection      = null;
    state.trackActionQueued    = null;
    state.volumeAtDragStart    = 0;
    state.dragStartY           = 0;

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

    // Knob visual follows finger (clamped)
    const scale = distance > 0 ? Math.min(1, MAX_KNOB_OFFSET_PX / distance) : 0;
    setKnobOffset({ x: Math.round(dx * scale), y: Math.round(dy * scale) });

    // ── Cancel zone: return near centre ─────────────────────────────
    if (distance < DRAG_THRESHOLD_PX) {
      state.cancelled = true;
      setActiveDirection(null);
      setIsAdjustingVolume(false);
      setIsCancelled(true);
      return;
    }
    state.cancelled = false;
    setIsCancelled(false);

    // ── Lock direction once on first meaningful move ─────────────────
    if (!state.lockedDirection) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        state.lockedDirection = dx > 0 ? 'right' : 'left';
      } else {
        state.lockedDirection = dy < 0 ? 'up' : 'down';
        // Record where volume tracking starts
        state.volumeAtDragStart = volumeRef.current;
        state.dragStartY        = event.clientY;
      }
    }

    const dir = state.lockedDirection;
    setActiveDirection(dir);

    // ── Left / Right: queue track action, do NOT fire yet ───────────
    if (dir === 'left' || dir === 'right') {
      setIsAdjustingVolume(false);
      // Just queue it — fires on pointer up
      state.trackActionQueued = dir === 'right' ? 'next' : 'previous';
      return;
    }

    // ── Up / Down: volume via ABSOLUTE position from drag start ─────
    // This avoids the "steps accumulate wrong" problem entirely.
    // Total drag distance from where the up/down lock happened → direct % mapping.
    setIsAdjustingVolume(true);

    const totalDragPx = state.dragStartY - event.clientY; // positive = dragged up
    // Map: every PX_PER_PERCENT pixels = 1%
    const deltaPercent = totalDragPx / PX_PER_PERCENT;
    const newVol = Math.min(100, Math.max(0, Math.round(state.volumeAtDragStart + deltaPercent)));

    if (newVol !== volumeRef.current) {
      onChangeVolumeRef.current?.(newVol);
    }
  }, [clearHoldTimer]);

  const onPointerUp = useCallback((event) => {
    const state = pointerStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const wasExpanded       = state.expanded;
    const wasCancelled      = state.cancelled;
    const queuedAction      = state.trackActionQueued;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch { /* ignore */ }

    resetGesture();

    if (!wasExpanded) {
      // Clean tap → play/pause
      onTogglePlayRef.current?.();
      return;
    }

    if (wasCancelled) return; // returned to centre → cancel, do nothing

    // Fire queued track action on release
    if (queuedAction === 'next')     onNextRef.current?.();
    if (queuedAction === 'previous') onPreviousRef.current?.();
    // Volume was applied live during move, nothing extra needed
  }, [resetGesture]);

  const onPointerCancel = useCallback(() => {
    resetGesture();
  }, [resetGesture]);

  const adjustVolumeStep = useCallback((delta) => {
    const next = Math.min(100, Math.max(0, volumeRef.current + delta));
    onChangeVolumeRef.current?.(next);
    setIsAdjustingVolume(true);
    setActiveDirection(delta >= 0 ? 'up' : 'down');
  }, []);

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