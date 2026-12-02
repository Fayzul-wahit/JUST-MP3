import { AudioEngine } from './AudioEngine';

/**
 * Coordinates track list navigation, automatic completion,
 * crossfade transitions, and playback state over AudioEngine.
 */
export class PlaybackController {
  constructor({
    tracks = [],
    initialIndex = 0,
    initialVolume = 68,
    crossfadeMs = 1500,
    onTrackChange,
    onPlaybackUpdate,
  } = {}) {
    this.tracks = tracks;
    this.currentIndex = Math.min(Math.max(0, initialIndex), Math.max(0, tracks.length - 1));
    this.onTrackChange = onTrackChange;
    this.onPlaybackUpdate = onPlaybackUpdate;

    this.state = {
      isPlaying: false,
      isLoading: false,
      currentTime: 0,
      duration: 0,
      volume: initialVolume,
      isMuted: false,
      error: null,
    };

    this.engine = new AudioEngine({
      crossfadeMs,
      initialVolume: initialVolume / 100,
      onStateChange: (partial) => this._emitState(partial),
      onTimeUpdate: (currentTime) => this._emitState({ currentTime }),
      onDurationChange: (duration) => this._emitState({ duration }),
      onNearEnd: () => this.handleAutoAdvance(),
      onEnded: () => this.handleAutoAdvance(),
      onError: (error) => this._emitState({ error }),
    });

    const initialTrack = this.currentTrack;
    if (initialTrack) {
      this.engine.loadTrack(initialTrack.audio, { autoplay: false });
    }
  }

  get currentTrack() {
    return this.tracks[this.currentIndex] || null;
  }

  _emitState(partial) {
    this.state = { ...this.state, ...partial };
    this.onPlaybackUpdate?.(this.state);
  }

  async play() {
    await this.engine.play();
  }

  pause() {
    this.engine.pause();
  }

  async togglePlay() {
    if (this.state.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  seek(seconds) {
    this.engine.seek(seconds);
  }

  setVolume(percent) {
    const clamped = Math.min(100, Math.max(0, Math.round(percent)));
    this.engine.setVolume(clamped / 100);
    if (this.state.isMuted && clamped > 0) {
      this.engine.setMuted(false);
      this._emitState({ volume: clamped, isMuted: false });
    } else {
      this._emitState({ volume: clamped });
    }
  }

  toggleMute() {
    const nextMuted = !this.state.isMuted;
    this.engine.setMuted(nextMuted);
    this._emitState({ isMuted: nextMuted });
  }

  async selectTrack(index, { crossfade = true, autoplay = true } = {}) {
    if (this.tracks.length === 0) return;

    const safeIndex = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentIndex = safeIndex;
    const track = this.currentTrack;
    this.onTrackChange?.(track, safeIndex);

    if (!track) return;

    if (crossfade) {
      await this.engine.crossfadeTo(track.audio, { autoplay });
    } else {
      this.engine.loadTrack(track.audio, { autoplay });
    }
  }

  async next() {
    if (this.tracks.length === 0) return;
    if (this.tracks.length === 1) {
      // Single track: restart cleanly from 00:00 (preserving play state)
      this.engine.seek(0);
      if (this.state.isPlaying) {
        await this.engine.play();
      }
      return;
    }
    await this.selectTrack(this.currentIndex + 1, {
      crossfade: this.state.isPlaying,
      autoplay: this.state.isPlaying,
    });
  }

  async previous() {
    if (this.tracks.length === 0) return;
    if (this.tracks.length === 1) {
      this.engine.seek(0);
      if (this.state.isPlaying) {
        await this.engine.play();
      }
      return;
    }
    await this.selectTrack(this.currentIndex - 1, {
      crossfade: this.state.isPlaying,
      autoplay: this.state.isPlaying,
    });
  }

  async handleAutoAdvance() {
    if (this.tracks.length === 0) return;
    if (this.tracks.length === 1) {
      this.engine.pause();
      this.engine.seek(0);
      return;
    }
    await this.selectTrack(this.currentIndex + 1, {
      crossfade: true,
      autoplay: true,
    });
  }

  destroy() {
    this.engine.destroy();
  }
}

