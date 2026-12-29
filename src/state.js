import { SLOT_DEFS, TILE } from './data/map.js';

export const state = {
  gold: 120,
  lives: 20,
  wave: 0,
  speedMul: 1,
  paused: false,
  over: false,
  slots: SLOT_DEFS.map(([c, r, aff]) => ({ c, r, aff, x: (c + .5) * TILE, y: (r + .5) * TILE, wiz: null })),
  enemies: [],
  shots: [],
  queue: [],
  spawnTimer: 0,
  waveActive: false,
  selected: -1,
  hover: -1,
  freezeCd: 0,
  globalFreeze: 0,
};

export let message = 'בחר משבצת ריקה וזמן קוסם, או פשוט זמן — ייכנס למשבצת הפנויה הראשונה.';

export function setMessage(text) {
  message = text;
}
