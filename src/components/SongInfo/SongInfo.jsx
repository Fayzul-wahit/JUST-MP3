import './SongInfo.css';

export function SongInfo({
  artist,
  title,
  album,
  isFavourite,
  isMuted,
  onToggleFavourite,
  onToggleMute,
}) {
  return (
    <section
      data-component="SongInformation"
      aria-label="Now Playing"
      className="song-info-grid"
    >
      {/* Favourite Button */}
      <button
        type="button"
        data-component="FavouriteButton"
        aria-label={isFavourite ? 'Remove from favourites' : 'Favourite song'}
        aria-pressed={isFavourite}
        onClick={onToggleFavourite}
        className={`neu-surface icon-btn song-info-btn${isFavourite ? ' is-favourite' : ''}`}
      >
        <span
          className={`material-symbols-outlined song-info-icon${isFavourite ? ' is-filled' : ''}`}
          aria-hidden="true"
        >
          favorite
        </span>
      </button>

      {/* Artist, Song Title, and optional Album/Movie */}
      <div className="song-info-text">
        <h1 className="song-artist">{artist}</h1>
        <p className="song-title">{title}</p>
        {album ? <p className="song-album">{album}</p> : null}
      </div>

      {/* Mute / Unmute Button */}
      <button
        type="button"
        data-component="MuteButton"
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        aria-pressed={isMuted}
        onClick={onToggleMute}
        className={`neu-surface icon-btn song-info-btn${isMuted ? ' is-muted' : ''}`}
      >
        <span className="material-symbols-outlined song-info-icon" aria-hidden="true">
          {isMuted ? 'volume_off' : 'volume_up'}
        </span>
      </button>
    </section>
  );
}

