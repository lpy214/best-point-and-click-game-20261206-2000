// Shared constants for Wren & the Clockwork Lighthouse: the canvas size, the layout bands
// (playfield, dialogue bar, inventory strip), the palette, and the walk speed. Nothing here
// changes while the game runs; state.js holds everything that does.
export const VIEW = { width: 1280, height: 720 };

// The playfield is the painted room; the dialogue bar and the inventory strip sit below it.
export const FIELD = { x: 0, y: 44, width: 1280, height: 516 };
export const DIALOGUE = { x: 0, y: 560, width: 1280, height: 80 };
export const INVENTORY = { x: 0, y: 640, width: 1280, height: 80 };
export const INVENTORY_SLOT = 64;
export const INVENTORY_FIRST_X = 24;

export const WREN = { speed: 300, groundY: 540, height: 96 };

export const PALETTE = {
  nightSkyTop: '#1b2a4a',
  nightSkyBottom: '#3d5a80',
  dawnSkyTop: '#f7b267',
  dawnSkyBottom: '#f4845f',
  sea: '#22406b',
  wallWarm: '#8a5a33',
  wallWarmDark: '#6b4225',
  floorWood: '#5d3a1e',
  floorWoodLight: '#7a4f2a',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  copper: '#b56a3c',
  teal: '#2e7f7a',
  tealDark: '#1d5a56',
  cream: '#f6ead2',
  ink: '#2b2118',
  glowGold: 'rgba(255, 214, 120, 0.85)',
};

export const ITEM_DEFS = {
  key: { id: 'key', name: 'Brass Key', desc: 'A small brass key, warm from the teapot.' },
  oil: { id: 'oil', name: 'Oil Can', desc: 'A dented oil can, still half full.' },
  crumb: { id: 'crumb', name: 'Bread Crumb', desc: 'A soft crumb of brown bread.' },
  cog: { id: 'cog', name: 'Clockwork Cog', desc: 'A toothed brass cog, the exact size of the gap.' },
};

export const SCENE_ORDER = ['kitchen', 'garden', 'lighthouse'];
