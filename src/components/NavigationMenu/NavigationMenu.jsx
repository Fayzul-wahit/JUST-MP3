import { useEffect } from 'react';
import defaultVinylLabel from '../../assets/default-vinyl-label.svg';
import './NavigationMenu.css';

const STAGE_1_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'about', label: 'About', icon: 'info' },
];

export function NavigationMenu({
  isOpen,
  activePage,
  currentTrack,
  onSelectPage,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div aria-hidden="true" className="nav-scrim" onClick={onClose} />

      <aside
        data-component="NavigationMenu"
        aria-label="JUST MP3 Navigation Menu"
        className="nav-drawer drawer-enter"
      >
        <div className="nav-drawer-top">
          <header className="nav-drawer-header">
            <div>
              <h2 className="nav-drawer-title">JUST MP3</h2>
              <span className="nav-drawer-subtitle">Vintage Audio Player</span>
            </div>

            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onClose}
              className="neu-surface icon-btn"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          <nav aria-label="Main Destinations" className="nav-links">
            {STAGE_1_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onSelectPage(item.id);
                    onClose();
                  }}
                  className={`nav-link-btn${isActive ? ' is-active' : ''}`}
                >
                  <span
                    className={`material-symbols-outlined nav-link-icon${isActive ? ' is-filled' : ''}`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="nav-link-label">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="nav-drawer-footer">
          <img
            src={currentTrack?.artwork || defaultVinylLabel}
            alt={currentTrack?.title || 'Now playing artwork'}
            className="nav-mini-art"
          />
          <div className="nav-mini-meta">
            <span className="nav-mini-title">{currentTrack?.title}</span>
            <span className="nav-mini-artist">{currentTrack?.artist}</span>
          </div>
        </div>
      </aside>
    </>
  );
}

