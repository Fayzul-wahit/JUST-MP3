import defaultVinylLabel from '../assets/default-vinyl-label.svg';

/**
 * Stage 1 local song catalog.
 * Artwork paths default to null (which renders defaultVinylLabel) until cover
 * images are added to public/artwork/.
 */
const SONGS_BASE = `${import.meta.env.BASE_URL}songs/`;

export const SONGS = [
  {
    id: 'aaluma-doluma',
    title: 'Aaluma Doluma',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Aaluma-Doluma.mp3`,
    artwork: null,
  },
  {
    id: 'arasan-theme',
    title: 'Arasan Theme',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Arasan-Theme-MassTamilan.dev.mp3`,
    artwork: null,
  },
  {
    id: 'ethana-saami',
    title: 'Ethana Saami',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Ethana Saami.mp3`,
    artwork: null,
  },
  {
    id: 'god-mode',
    title: 'God Mode',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}God-Mode-MassTamilan.dev.mp3`,
    artwork: null,
  },
  {
    id: 'jigar',
    title: 'Jigar',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Jigar.mp3`,
    artwork: null,
  },
  {
    id: 'ka-ka-ka-po',
    title: 'Ka Ka Ka Po',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Ka-Ka-Ka-Po.mp3`,
    artwork: null,
  },
  {
    id: 'kannukulla',
    title: 'Kannukulla',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Kannukulla.mp3`,
    artwork: null,
  },
  {
    id: 'nallaru-po',
    title: 'Nallaru Po',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Nallaru Po.mp3`,
    artwork: null,
  },
  {
    id: 'para-para',
    title: 'Para Para',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Para-Para.mp3`,
    artwork: null,
  },
  {
    id: 'powerhouse',
    title: 'Powerhouse',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}Powerhouse.mp3`,
    artwork: null,
  },
  {
    id: 'the-one',
    title: 'The One',
    artist: 'Unknown Artist',
    album: '',
    audio: `${SONGS_BASE}The One.mp3`,
    artwork: null,
  },
];

export { defaultVinylLabel };
