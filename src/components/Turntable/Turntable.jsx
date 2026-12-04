import { useEffect, useState } from 'react';
import defaultVinylLabel from '../../assets/default-vinyl-label.svg';
import './Turntable.css';

export function Turntable({ artwork, title, isPlaying, isCompact = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [artwork]);

  const labelSrc = !artwork || imgFailed ? defaultVinylLabel : artwork;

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
            className={`vinyl-disc vinyl-spinning${isPlaying ? '' : ' vinyl-paused'}`}
          >
            <div className="vinyl-sheen" />

            {/* Album Artwork Center Label */}
            <div className="vinyl-label">
              <img
                key={labelSrc}
                src={labelSrc}
                alt={title ? `${title} album artwork` : 'Vinyl center label'}
                className="vinyl-artwork"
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

