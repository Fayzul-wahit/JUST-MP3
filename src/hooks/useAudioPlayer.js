import { useCallback, useEffect, useRef, useState } from 'react';
import { SONGS } from '../data/songs';
import { PlaybackController } from '../player/PlaybackController';

const FAVOURITES_STORAGE_KEY = 'just-mp3:favourites';

function loadFavourites() {
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function useAudioPlayer(tracks = SONGS) {
  const controllerRef = useRef(null);
  const spinUpTimerRef = useRef(null);
  const hasLoadedAudio = useRef(false);

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isSpinningUp, setIsSpinningUp] = useState(false);
  const [playback, setPlayback] = useState({
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    volume: 68,
    isMuted: false,
    error: null,
  });
  const [favourites, setFavourites] = useState(loadFavourites);

  useEffect(() => {
    const controller = new PlaybackController({
      tracks,
      initialIndex: 0,
      initialVolume: 68,
      crossfadeMs: 1500,
      onTrackChange: (_track, index) => {
        setCurrentTrackIndex(index);
        setIsSpinningUp(true);

        // Place a short (<1s) mechanical cluck sound at public/sounds/vinyl-cluck.mp3
        const cluck = new Audio(`${import.meta.env.BASE_URL}sounds/vinyl-cluck.mp3`);
        cluck.volume = 0.6;
        cluck.play().catch(() => {});

        if (spinUpTimerRef.current !== null) {
          window.clearTimeout(spinUpTimerRef.current);
        }
        spinUpTimerRef.current = window.setTimeout(() => {
          setIsSpinningUp(false);
          spinUpTimerRef.current = null;
        }, 900);
      },
      onPlaybackUpdate: (nextState) => {
        setPlayback({ ...nextState });
      },
    });

    controllerRef.current = controller;

    if (tracks.length > 0 && tracks[0]?.audio) {
      controller.engine.loadTrack(tracks[0].audio, { autoplay: false });
      hasLoadedAudio.current = true;
    }

    return () => {
      if (spinUpTimerRef.current !== null) {
        window.clearTimeout(spinUpTimerRef.current);
        spinUpTimerRef.current = null;
      }
      controller.destroy();
      controllerRef.current = null;
    };
  }, [tracks]);

  const currentTrack = tracks[currentTrackIndex] || null;
  const isFavourite = currentTrack ? Boolean(favourites[currentTrack.id]) : false;

  const togglePlay = useCallback(() => {
    if (!hasLoadedAudio.current && currentTrack) {
      hasLoadedAudio.current = true;
      controllerRef.current?.selectTrack(currentTrackIndex, {
        crossfade: false,
        autoplay: true,
      });
      return;
    }
    controllerRef.current?.togglePlay();
  }, [currentTrack, currentTrackIndex]);

  const next = useCallback(() => {
    hasLoadedAudio.current = true;
    controllerRef.current?.next();
  }, []);

  const previous = useCallback(() => {
    hasLoadedAudio.current = true;
    controllerRef.current?.previous();
  }, []);

  const seek = useCallback((seconds) => {
    controllerRef.current?.seek(seconds);
  }, []);

  const setVolume = useCallback((nextPercent) => {
    controllerRef.current?.setVolume(nextPercent);
  }, []);

  const toggleMute = useCallback(() => {
    controllerRef.current?.toggleMute();
  }, []);

  const toggleFavourite = useCallback(() => {
    if (!currentTrack) return;
    setFavourites((prev) => {
      const updated = {
        ...prev,
        [currentTrack.id]: !prev[currentTrack.id],
      };
      try {
        window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota or private-mode errors
      }
      return updated;
    });
  }, [currentTrack]);

  return {
    currentTrack,
    currentTrackIndex,
    isPlaying: playback.isPlaying,
    isSpinningUp,
    isLoading: playback.isLoading,
    currentTime: playback.currentTime,
    duration: playback.duration,
    volume: playback.volume,
    isMuted: playback.isMuted,
    error: playback.error,
    isFavourite,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleFavourite,
  };
}

