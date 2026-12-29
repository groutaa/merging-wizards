export const TILE = 60;
export const COLS = 12;
export const ROWS = 8;

export const PATH = [
  [-1, 1.5], [9.5, 1.5], [9.5, 3.5], [2.5, 3.5], [2.5, 5.5], [12.5, 5.5],
];

export const SLOT_DEFS = [
  [1, 0, 'lava'], [4, 0, ''], [7, 0, 'high'], [10, 0, ''],
  [10, 2, 'high'], [6, 2, 'lava'], [3, 2, 'ice'], [0, 2, ''],
  [0, 4, 'ice'], [4, 4, ''], [7, 4, 'lava'], [10, 4, ''],
  [5, 6, 'ice'], [8, 6, 'high'],
];

export const AFF_ICON = { lava: '🌋', ice: '🧊', high: '⛰️', '': '' };
