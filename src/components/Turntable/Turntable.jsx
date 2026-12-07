import { useEffect, useState } from 'react';
import defaultVinylLabel from '../../assets/default-vinyl-label.svg';
import './Turntable.css';

export function Turntable({
  artwork,
  title,
  isPlaying,
  isSpinningUp = false,
  isCompact = false,
}) {
  const [displayedArtwork, setDisplayedArtwork] = useState(artwork);
  const [isArtworkFading, setIsArtworkFading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (artwork === displayedArtwork) return undefined;

    setIsArtworkFading(true);
    const timer = window.setTimeout(() => {
      setImgFailed(false);
      setDisplayedArtwork(artwork);
      setIsArtworkFading(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [artwork, displayedArtwork]);

  const labelSrc = !displayedArtwork || imgFailed ? defaultVinylLabel : displayedArtwork;

  return (
    <section aria-label="Vintage Turntable" className="turntable-section">
      {/* Left Subtle Audio Waveform Decoration */}
      <div aria-hidden="true" className="waveform-bars">
        <span className="waveform-bar waveform-bar--sm" />
        <span className="waveform-bar waveform-bar--md" />
        <span className="waveform-bar waveform-bar--lg" />
        <span className="waveform-bar waveform-bar--ml" />
      </div>

      {/* Turntable Plinth */}
      <div
        data-component="Turntable"
        className={`turntable-plinth${isCompact ? ' is-compact' : ''}`}
      >
        {/* Corner Hardware Rivets */}
        <span aria-hidden="true" className="plinth-rivet plinth-rivet--tl bronze-spindle" />
        <span aria-hidden="true" className="plinth-rivet plinth-rivet--bl bronze-spindle" />
        <span aria-hidden="true" className="plinth-rivet plinth-rivet--br bronze-spindle" />

        {/* Recessed Platter Well */}
        <div className="platter-well">
          {/* Spinning Vinyl Disc */}
          <div
            data-component="VinylRecord"
            className={`vinyl-disc vinyl-spinning${isPlaying ? '' : ' vinyl-paused'}${
              isSpinningUp ? ' vinyl-spinning-up' : ''
            }`}
          >
            <div className="vinyl-sheen" />

            {/* Album Artwork Center Label */}
            <div className="vinyl-label">
              <img
                src={labelSrc}
                alt={title ? `${title} album artwork` : 'Vinyl center label'}
                className={`vinyl-artwork${isArtworkFading ? ' is-fading' : ''}`}
                onError={() => setImgFailed(true)}
              />
              <div className="vinyl-spindle bronze-spindle" />
            </div>
          </div>
        </div>

        {/* Tonearm Assembly */}
        <div data-component="Tonearm" aria-hidden="true" className="tonearm">
          <div className="tonearm-base">
            <div className="tonearm-pivot-cap" />
          </div>
          <div className="tonearm-tube tonearm-counterweight" />
          <div className={`tonearm-tube tonearm-arm${isPlaying ? '' : ' is-parked'}`}>
            <div className="tonearm-headshell" />
          </div>
        </div>

        {/* Hardware Speed Indicator */}
        <div className="rpm-indicator">
          <span className={`rpm-dot${isPlaying ? ' is-active' : ''}`} />
          <span className="rpm-text">33 RPM</span>
        </div>
      </div>

      {/* Right Subtle Audio Waveform Decoration */}
      <div aria-hidden="true" className="waveform-bars">
        <span className="waveform-bar waveform-bar--ml" />
        <span className="waveform-bar waveform-bar--lg" />
        <span className="waveform-bar waveform-bar--md" />
        <span className="waveform-bar waveform-bar--sm" />
      </div>
    </section>
  );
}
