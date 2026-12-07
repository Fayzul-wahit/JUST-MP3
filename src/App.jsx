import { useState } from 'react';
import { SONGS } from './data/songs';
import { Turntable } from './components/Turntable/Turntable';
import { SongInfo } from './components/SongInfo/SongInfo';
import { ProgressBar } from './components/ProgressBar/ProgressBar';
import { Joystick } from './components/Joystick/Joystick';
import { NavigationMenu } from './components/NavigationMenu/NavigationMenu';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useJoystick } from './hooks/useJoystick';
import './App.css';

export function App() {
  const player = useAudioPlayer(SONGS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState('home');

  const joystick = useJoystick({
    volume: player.volume,
    onTogglePlay: player.togglePlay,
    onChangeVolume: player.setVolume,
    onNext: player.next,
    onPrevious: player.previous,
  });

  const currentTrack = player.currentTrack || {
    title: 'No Track Loaded',
    artist: 'JUST MP3',
    album: '',
    artwork: null,
  };

  return (
    <div className="app-viewport">
      <div className="player-shell">
        <div className={`player-shell-content${menuOpen ? ' is-blurred' : ''}`}>
          {/* Top Header with Brand Mark & Circular Hamburger Menu */}
          <header className="app-header">
            <div className="brand-mark">
              <span className="brand-dot" />
              <span className="brand-label">JUST MP3</span>
            </div>

            <button
              type="button"
              data-component="NavigationMenu"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="neu-surface icon-btn hamburger-btn"
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </header>

          {activePage === 'home' ? (
            <>
              <main
                className={`player-stage${
                  joystick.isExpanded ? ' is-joystick-expanded' : ''
                }`}
              >
                <Turntable
                  artwork={currentTrack.artwork}
                  title={currentTrack.title}
                  isPlaying={player.isPlaying}
                  isSpinningUp={player.isSpinningUp}
                  isCompact={joystick.isExpanded}
                />

                <SongInfo
                  artist={currentTrack.artist}
                  title={currentTrack.title}
                  album={currentTrack.album}
                  isFavourite={player.isFavourite}
                  isMuted={player.isMuted}
                  onToggleFavourite={player.toggleFavourite}
                  onToggleMute={player.toggleMute}
                />

                {player.error ? (
                  <p role="alert" className="player-error-banner">
                    {player.error}
                  </p>
                ) : null}

                <ProgressBar
                  currentTime={player.currentTime}
                  duration={player.duration}
                  onSeek={player.seek}
                />

                <Joystick
                  isPlaying={player.isPlaying}
                  isExpanded={joystick.isExpanded}
                  isAdjustingVolume={joystick.isAdjustingVolume}
                  activeDirection={joystick.activeDirection}
                  isCancelled={joystick.isCancelled}
                  volume={player.isMuted ? 0 : player.volume}
                  knobOffset={joystick.knobOffset}
                  pointerHandlers={joystick.pointerHandlers}
                  onTogglePlay={player.togglePlay}
                  onStepPrevious={player.previous}
                  onStepNext={player.next}
                  onAdjustVolume={joystick.adjustVolumeStep}
                />
              </main>

              {/* Minimal Bottom Upward Chevron Handle */}
              <footer className="player-footer">
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  onClick={() => setMenuOpen(true)}
                  className="footer-handle-btn"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    keyboard_arrow_up
                  </span>
                </button>
              </footer>
            </>
          ) : null}

          {activePage === 'settings' ? (
            <main className="stage-panel neu-surface">
              <div className="stage-panel-header">
                <h1 className="stage-panel-title">Settings</h1>
              </div>
              <div className="stage-setting-row">
                <span>Crossfade Duration</span>
                <span className="stage-setting-value">1.5s</span>
              </div>
              <div className="stage-setting-row">
                <span>Playback Speed</span>
                <span className="stage-setting-value">33 RPM</span>
              </div>
              <div className="stage-setting-row">
                <span>Master Volume</span>
                <span className="stage-setting-value">
                  {player.isMuted ? 'Muted' : `${player.volume}%`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('home')}
                className="neu-surface stage-back-btn"
              >
                Back to Player
              </button>
            </main>
          ) : null}

          {activePage === 'about' ? (
            <main className="stage-panel neu-surface">
              <div className="stage-panel-header">
                <h1 className="stage-panel-title">About JUST MP3</h1>
              </div>
              <p className="stage-panel-copy">
                JUST MP3 is a vintage-inspired local MP3 player crafted around tactile vinyl
                playback and the signature press-and-hold gesture joystick.
              </p>
              <div className="stage-setting-row">
                <span>Release</span>
                <span className="stage-setting-value">Stage 1</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('home')}
                className="neu-surface stage-back-btn"
              >
                Back to Player
              </button>
            </main>
          ) : null}
        </div>

        <NavigationMenu
          isOpen={menuOpen}
          activePage={activePage}
          currentTrack={currentTrack}
          onSelectPage={setActivePage}
          onClose={() => setMenuOpen(false)}
        />
      </div>
    </div>
  );
}

export default App;