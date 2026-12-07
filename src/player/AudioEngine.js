const DEFAULT_CROSSFADE_MS = 1500;

function formatMediaError(audioElement) {
  const err = audioElement?.error;
  if (!err) return 'Unable to play this audio file.';
  switch (err.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      return 'Audio playback was interrupted.';
    case MediaError.MEDIA_ERR_NETWORK:
      return 'A network or file-read error occurred while loading the MP3.';
    case MediaError.MEDIA_ERR_DECODE:
      return 'This MP3 file could not be decoded.';
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return 'Audio file not found or format is not supported. Check public/songs/.';
    default:
      return 'Unable to load or play this audio file.';
  }
}

/**
 * Dual-deck HTMLAudioElement engine supporting real playback, seeking,
 * master volume/mute, error reporting, and smooth 1.5s crossfade transitions.
 */
export class AudioEngine {
  constructor({
    crossfadeMs = DEFAULT_CROSSFADE_MS,
    initialVolume = 0.68,
    onStateChange,
    onTimeUpdate,
    onDurationChange,
    onNearEnd,
    onEnded,
    onError,
  } = {}) {
    this.crossfadeMs = crossfadeMs;
    this.masterVolume = Math.min(1, Math.max(0, initialVolume));
    this.isMuted = false;

    this.callbacks = {
      onStateChange,
      onTimeUpdate,
      onDurationChange,
      onNearEnd,
      onEnded,
      onError,
    };

    this.decks = {
      A: new Audio(),
      B: new Audio(),
    };
    this.decks.A.preload = 'metadata';
    this.decks.B.preload = 'metadata';

    this.activeDeckKey = 'A';
    this.isCrossfading = false;
    this.nearEndTriggeredForSrc = null;
    this.crossfadeRafId = null;
    this.crossfadeTimerId = null;
    this.cleanupFns = [];

    this._attachDeckListeners('A');
    this._attachDeckListeners('B');
  }

  get activeDeck() {
    return this.decks[this.activeDeckKey];
  }

  get inactiveDeckKey() {
    return this.activeDeckKey === 'A' ? 'B' : 'A';
  }

  get inactiveDeck() {
    return this.decks[this.inactiveDeckKey];
  }

  get effectiveVolume() {
    return this.isMuted ? 0 : this.masterVolume;
  }

  _attachDeckListeners(deckKey) {
    const deck = this.decks[deckKey];

    const onPlay = () => {
      if (deckKey !== this.activeDeckKey) return;
      this.callbacks.onStateChange?.({ isPlaying: true, isLoading: false });
    };

    const onPause = () => {
      if (deckKey !== this.activeDeckKey || this.isCrossfading) return;
      this.callbacks.onStateChange?.({ isPlaying: false });
    };

    const onWaiting = () => {
      if (deckKey !== this.activeDeckKey) return;
      this.callbacks.onStateChange?.({ isLoading: true });
    };

    const onCanPlay = () => {
      if (deckKey !== this.activeDeckKey) return;
      this.callbacks.onStateChange?.({ isLoading: false });
    };

    const onLoadedMetadata = () => {
      if (deckKey !== this.activeDeckKey) return;
      const dur = Number.isFinite(deck.duration) ? deck.duration : 0;
      this.callbacks.onDurationChange?.(dur);
    };

    const onTimeUpdate = () => {
      if (deckKey !== this.activeDeckKey) return;
      const currentTime = deck.currentTime || 0;
      const duration = Number.isFinite(deck.duration) ? deck.duration : 0;
      this.callbacks.onTimeUpdate?.(currentTime);

      const fadeSec = this.crossfadeMs / 1000;
      if (
        !this.isCrossfading &&
        duration > fadeSec * 2 &&
        duration - currentTime <= fadeSec &&
        this.nearEndTriggeredForSrc !== deck.src
      ) {
        this.nearEndTriggeredForSrc = deck.src;
        this.callbacks.onNearEnd?.();
      }
    };

    const onEnded = () => {
      if (deckKey !== this.activeDeckKey || this.isCrossfading) return;
      this.callbacks.onEnded?.();
    };

    const onError = () => {
      if (deckKey !== this.activeDeckKey && !this.isCrossfading) return;
      this.callbacks.onStateChange?.({ isPlaying: false, isLoading: false });
      this.callbacks.onError?.(formatMediaError(deck));
    };

    deck.addEventListener('play', onPlay);
    deck.addEventListener('pause', onPause);
    deck.addEventListener('waiting', onWaiting);
    deck.addEventListener('canplay', onCanPlay);
    deck.addEventListener('loadedmetadata', onLoadedMetadata);
    deck.addEventListener('timeupdate', onTimeUpdate);
    deck.addEventListener('ended', onEnded);
    deck.addEventListener('error', onError);

    this.cleanupFns.push(() => {
      deck.removeEventListener('play', onPlay);
      deck.removeEventListener('pause', onPause);
      deck.removeEventListener('waiting', onWaiting);
      deck.removeEventListener('canplay', onCanPlay);
      deck.removeEventListener('loadedmetadata', onLoadedMetadata);
      deck.removeEventListener('timeupdate', onTimeUpdate);
      deck.removeEventListener('ended', onEnded);
      deck.removeEventListener('error', onError);
    });
  }

  _cancelCrossfade() {
    this.isCrossfading = false;
    if (this.crossfadeRafId !== null) {
      window.cancelAnimationFrame(this.crossfadeRafId);
      this.crossfadeRafId = null;
    }
    if (this.crossfadeTimerId !== null) {
      window.clearTimeout(this.crossfadeTimerId);
      this.crossfadeTimerId = null;
    }
    this.activeDeck.volume = this.effectiveVolume;
  }

  _stopDeck(deck) {
    deck.pause();
    try {
      deck.currentTime = 0;
    } catch {
      // Ignore if metadata is not loaded yet
    }
  }

  loadTrack(src, { autoplay = false } = {}) {
    this._cancelCrossfade();
    this._stopDeck(this.inactiveDeck);
    this.nearEndTriggeredForSrc = null;

    if (!src || typeof src !== 'string' || !src.trim()) {
      this._stopDeck(this.activeDeck);
      this.callbacks.onError?.('Audio source URL is missing or invalid.');
      return;
    }

    const deck = this.activeDeck;
    deck.pause();
    deck.src = src;
    deck.volume = this.effectiveVolume;
    deck.load();

    this.callbacks.onTimeUpdate?.(0);
    this.callbacks.onDurationChange?.(0);
    this.callbacks.onError?.(null);

    if (autoplay) {
      this.play();
    } else {
      this.callbacks.onStateChange?.({ isPlaying: false, isLoading: false });
    }
  }

  async play() {
    const deck = this.activeDeck;
    if (!deck.src) {
      this.callbacks.onError?.('No audio track loaded.');
      return false;
    }

    deck.volume = this.effectiveVolume;
    try {
      await deck.play();
      this.callbacks.onError?.(null);
      return true;
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.callbacks.onError?.('Tap Play to start audio playback.');
      } else if (err?.name !== 'AbortError') {
        this.callbacks.onError?.('Unable to play this MP3 file.');
      }
      this.callbacks.onStateChange?.({ isPlaying: false, isLoading: false });
      return false;
    }
  }

  pause() {
    this._cancelCrossfade();
    this._stopDeck(this.inactiveDeck);
    this.activeDeck.pause();
    this.callbacks.onStateChange?.({ isPlaying: false });
  }

  seek(seconds) {
    const deck = this.activeDeck;
    if (!deck.src || !Number.isFinite(deck.duration) || deck.duration <= 0) return;
    const clamped = Math.min(Math.max(0, seconds), deck.duration);
    deck.currentTime = clamped;
    this.callbacks.onTimeUpdate?.(clamped);

    // Allow near-end crossfade to re-arm if user seeks back earlier in track
    if (deck.duration - clamped > this.crossfadeMs / 1000 + 0.5) {
      this.nearEndTriggeredForSrc = null;
    }
  }

  setVolume(volume01) {
    this.masterVolume = Math.min(1, Math.max(0, volume01));
    if (!this.isCrossfading) {
      this.activeDeck.volume = this.effectiveVolume;
    }
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (!this.isCrossfading) {
      this.activeDeck.volume = this.effectiveVolume;
    }
  }

  /**
   * Crossfades from the active deck to `nextSrc` on the inactive deck.
   * If the active deck is paused, performs an immediate clean switch instead.
   */
  async crossfadeTo(nextSrc, { autoplay = true } = {}) {
    if (!nextSrc) {
      this.callbacks.onError?.('No audio path configured for the next track.');
      return;
    }

    const outgoingDeck = this.activeDeck;
    const shouldCrossfade =
      autoplay && !outgoingDeck.paused && Boolean(outgoingDeck.src) && this.crossfadeMs > 0;

    if (!shouldCrossfade) {
      this.loadTrack(nextSrc, { autoplay });
      return;
    }

    if (this.isCrossfading) {
      this._cancelCrossfade();
      this._stopDeck(this.inactiveDeck);
    }

    const incomingKey = this.inactiveDeckKey;
    const incomingDeck = this.decks[incomingKey];

    this.isCrossfading = true;
    this.nearEndTriggeredForSrc = null;
    incomingDeck.pause();
    incomingDeck.src = nextSrc;
    incomingDeck.currentTime = 0;
    incomingDeck.volume = 0;
    incomingDeck.load();

    // Switch active deck immediately so UI time/duration track the incoming song
    this.activeDeckKey = incomingKey;
    this.callbacks.onTimeUpdate?.(0);
    this.callbacks.onDurationChange?.(0);
    this.callbacks.onError?.(null);

    const playPromise = incomingDeck.play();
    let timeoutId = null;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = window.setTimeout(() => reject(new Error('PlayTimeout')), 8000);
    });

    try {
      await Promise.race([playPromise, timeoutPromise]);
    } catch (err) {
      this._cancelCrossfade();
      this._stopDeck(outgoingDeck);
      if (err?.message === 'PlayTimeout' || err?.name === 'AbortError') {
        this.loadTrack(nextSrc, { autoplay: true });
        return;
      }
      this.callbacks.onError?.('Unable to crossfade to the next MP3 file.');
      this.callbacks.onStateChange?.({ isPlaying: false, isLoading: false });
      return;
    } finally {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    }

    const startTime = performance.now();
    const durationMs = this.crossfadeMs;

    const finishCrossfade = () => {
      this._cancelCrossfade();
      this._stopDeck(outgoingDeck);
      incomingDeck.volume = this.effectiveVolume;
    };

    const step = (now) => {
      if (!this.isCrossfading) {
        outgoingDeck.pause();
        outgoingDeck.volume = 0;
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / durationMs));
      const targetVol = this.effectiveVolume;

      outgoingDeck.volume = Math.max(0, targetVol * (1 - progress));
      incomingDeck.volume = Math.min(1, targetVol * progress);

      if (progress < 1) {
        this.crossfadeRafId = window.requestAnimationFrame(step);
      } else {
        finishCrossfade();
      }
    };

    this.crossfadeRafId = window.requestAnimationFrame(step);
  }

  destroy() {
    this._cancelCrossfade();
    this._stopDeck(this.decks.A);
    this._stopDeck(this.decks.B);
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}