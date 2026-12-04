import defaultVinylLabel from '../assets/default-vinyl-label.svg';

const SONGS_BASE = `${import.meta.env.BASE_URL}songs/`;
const ARTWORK_BASE = `${import.meta.env.BASE_URL}artwork/`;

/**
 * Stage 1 local song catalog with metadata and cover artwork.
 */
export const SONGS = [
  {
    id: 'aaluma-doluma',
    title: 'Aaluma Doluma',
    artist: 'Anirudh Ravichander, Badshah',
    album: 'Vedalam',
    audio: `${SONGS_BASE}Aaluma-Doluma.mp3`,
    artwork: `${ARTWORK_BASE}aaluma-doluma.jpg`,
  },
  {
    id: 'arasan-theme',
    title: 'Arasan Theme',
    artist: 'Anirudh Ravichander',
    album: 'Arasan',
    audio: `${SONGS_BASE}Arasan-Theme-MassTamilan.dev.mp3`,
    artwork: `${ARTWORK_BASE}arasan-theme.jpg`,
  },
  {
    id: 'ethana-saami',
    title: 'Ethana Saami',
    artist: 'G. V. Prakash Kumar, Pushpavanam Kuppusamy',
    album: 'Idli Kadai',
    audio: `${SONGS_BASE}Ethana Saami.mp3`,
    artwork: `${ARTWORK_BASE}ethana-saami.jpg`,
  },
  {
    id: 'god-mode',
    title: 'God Mode',
    artist: 'Sai Abhyankkar, Gana Muthu',
    album: 'Karuppu',
    audio: `${SONGS_BASE}God-Mode-MassTamilan.dev.mp3`,
    artwork: `${ARTWORK_BASE}god-mode.jpg`,
  },
  {
    id: 'jigar',
    title: 'Jigar',
    artist: 'Pradeep Kumar',
    album: 'Jigarthanda',
    audio: `${SONGS_BASE}Jigar.mp3`,
    artwork: `${ARTWORK_BASE}jigar.jpg`,
  },
  {
    id: 'ka-ka-ka-po',
    title: 'Ka Ka Ka Po',
    artist: 'Santhosh Narayanan, Ananthu & Meenakshi',
    album: 'Kadhalum Kadanthu Pogum',
    audio: `${SONGS_BASE}Ka-Ka-Ka-Po.mp3`,
    artwork: `${ARTWORK_BASE}ka-ka-ka-po.jpg`,
  },
  {
    id: 'kannukulla',
    title: 'Kannukulla',
    artist: 'Sai Abhyankkar, Jonita Gandhi',
    album: 'Dude',
    audio: `${SONGS_BASE}Kannukulla.mp3`,
    artwork: `${ARTWORK_BASE}kannukulla.jpg`,
  },
  {
    id: 'nallaru-po',
    title: 'Nallaru Po',
    artist: 'Sai Abhyankkar, Tippu, Mohit Chauhan',
    album: 'Dude',
    audio: `${SONGS_BASE}Nallaru Po.mp3`,
    artwork: `${ARTWORK_BASE}nallaru-po.jpg`,
  },
  {
    id: 'para-para',
    title: 'Para Para',
    artist: 'G. V. Prakash Kumar',
    album: 'Neerparavai',
    audio: `${SONGS_BASE}Para-Para.mp3`,
    artwork: `${ARTWORK_BASE}para-para.jpg`,
  },
  {
    id: 'powerhouse',
    title: 'Powerhouse',
    artist: 'Anirudh Ravichander, Arivu',
    album: 'Coolie',
    audio: `${SONGS_BASE}Powerhouse.mp3`,
    artwork: `${ARTWORK_BASE}powerhouse.jpg`,
  },
  {
    id: 'the-one',
    title: 'The One',
    artist: 'Sid Sriram, Santhosh Narayanan, SVDP',
    album: 'Retro',
    audio: `${SONGS_BASE}The One.mp3`,
    artwork: `${ARTWORK_BASE}the-one.jpg`,
  },
];

export { defaultVinylLabel };
