import defaultVinylLabel from '../assets/default-vinyl-label.svg';

const WORKER_BASE = import.meta.env.VITE_WORKER_URL ?? '';
const ART_BASE = `${import.meta.env.BASE_URL}artwork/`;

if (!WORKER_BASE) {
  console.warn('VITE_WORKER_URL is not set. Audio will fail on deployed site.');
}

/**
 * Stage 2 song catalog: audio streams from Cloudflare Worker + R2,
 * while cover artwork remains local in public/artwork/.
 */
export const SONGS = [
  {
    id: 'aaluma-doluma',
    title: 'Aaluma Doluma',
    artist: 'Anirudh Ravichander, Badshah',
    album: 'Vedalam',
    audio: `${WORKER_BASE}/api/stream/aaluma-doluma`,
    artwork: `${ART_BASE}aaluma-doluma.jpg`,
  },
  {
    id: 'arasan-theme',
    title: 'Arasan Theme',
    artist: 'Anirudh Ravichander',
    album: 'Arasan',
    audio: `${WORKER_BASE}/api/stream/arasan-theme`,
    artwork: `${ART_BASE}arasan-theme.jpg`,
  },
  {
    id: 'ethana-saami',
    title: 'Ethana Saami',
    artist: 'G. V. Prakash Kumar, Pushpavanam Kuppusamy',
    album: 'Idli Kadai',
    audio: `${WORKER_BASE}/api/stream/ethana-saami`,
    artwork: `${ART_BASE}ethana-saami.jpg`,
  },
  {
    id: 'god-mode',
    title: 'God Mode',
    artist: 'Sai Abhyankkar, Gana Muthu',
    album: 'Karuppu',
    audio: `${WORKER_BASE}/api/stream/god-mode`,
    artwork: `${ART_BASE}god-mode.jpg`,
  },
  {
    id: 'jigar',
    title: 'Jigar',
    artist: 'Pradeep Kumar',
    album: 'Jigarthanda',
    audio: `${WORKER_BASE}/api/stream/jigar`,
    artwork: `${ART_BASE}jigar.jpg`,
  },
  {
    id: 'ka-ka-ka-po',
    title: 'Ka Ka Ka Po',
    artist: 'Santhosh Narayanan, Ananthu & Meenakshi',
    album: 'Kadhalum Kadanthu Pogum',
    audio: `${WORKER_BASE}/api/stream/ka-ka-ka-po`,
    artwork: `${ART_BASE}ka-ka-ka-po.jpg`,
  },
  {
    id: 'kannukulla',
    title: 'Kannukulla',
    artist: 'Sai Abhyankkar, Jonita Gandhi',
    album: 'Dude',
    audio: `${WORKER_BASE}/api/stream/kannukulla`,
    artwork: `${ART_BASE}kannukulla.jpg`,
  },
  {
    id: 'nallaru-po',
    title: 'Nallaru Po',
    artist: 'Sai Abhyankkar, Tippu, Mohit Chauhan',
    album: 'Dude',
    audio: `${WORKER_BASE}/api/stream/nallaru-po`,
    artwork: `${ART_BASE}nallaru-po.jpg`,
  },
  {
    id: 'para-para',
    title: 'Para Para',
    artist: 'G. V. Prakash Kumar',
    album: 'Neerparavai',
    audio: `${WORKER_BASE}/api/stream/para-para`,
    artwork: `${ART_BASE}para-para.jpg`,
  },
  {
    id: 'powerhouse',
    title: 'Powerhouse',
    artist: 'Anirudh Ravichander, Arivu',
    album: 'Coolie',
    audio: `${WORKER_BASE}/api/stream/powerhouse`,
    artwork: `${ART_BASE}powerhouse.jpg`,
  },
  {
    id: 'the-one',
    title: 'The One',
    artist: 'Sid Sriram, Santhosh Narayanan, SVDP',
    album: 'Retro',
    audio: `${WORKER_BASE}/api/stream/the-one`,
    artwork: `${ART_BASE}the-one.jpg`,
  },
];

export { defaultVinylLabel };
