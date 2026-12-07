// The game's mutable state: which screen and room, where Wren stands, what she carries, which
// puzzle flags are set, and the queue of dialogue lines waiting to be read. Everything a fresh
// game, a screenshot stage or a restart needs to reset lives here, in one place.
import { ITEM_DEFS, WREN } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** A brand-new game: Wren at the kitchen door, empty pockets, the lamp still dark. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: 'kitchen',
    wren: { x: 640, y: WREN.groundY, targetX: 640, facing: 1, walking: false, bob: 0 },
    inventory: [],
    selected: null,
    flags: {
      keyTaken: false,
      oilTaken: false,
      crumbTaken: false,
      crowMet: false,
      crowFed: false,
      cogTaken: false,
      gateUnlocked: false,
      gearsOiled: false,
      cogInstalled: false,
      wound: false,
      lampLit: false,
      gardenSeen: false,
      lighthouseSeen: false,
    },
    dialogue: [],
    dialogueIndex: 0,
    hover: null,
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    muted: false,
    hintPulse: 0,
  };
}

/** True once the clockwork is wound and the lever can light the lamp. */
export function clockworkReady(state) {
  return state.flags.gearsOiled && state.flags.cogInstalled && state.flags.wound;
}

/** The one-line objective the top bar shows, from how far the night has got. */
export function currentObjective(state) {
  if (state.flags.lampLit) return 'The lamp is lit — dawn is coming!';
  if (state.scene === 'lighthouse') {
    if (!state.flags.gearsOiled) return 'The gears are jammed solid. They need oil.';
    if (!state.flags.cogInstalled) return 'A cog is missing from the works.';
    if (!state.flags.wound) return 'Wind the clockwork with the brass key.';
    return 'Pull the lever — light the lamp!';
  }
  if (state.scene === 'garden') {
    if (!state.flags.crowFed) return 'Something glints in the crow’s nest… the crow looks hungry.';
    if (!state.flags.gateUnlocked) return 'The lighthouse gate is locked. The brass key should fit.';
    return 'Through the gate — the lighthouse waits.';
  }
  if (!state.flags.keyTaken || !state.flags.oilTaken) return 'Gather what the lighthouse needs: a key and oil.';
  if (!state.flags.crumbTaken) return 'Take a crumb for the road — crows like bread.';
  return 'Out to the garden, then up the cliff path.';
}

/** Add an item by id, once; returns true when it was new. */
export function addItem(state, id) {
  if (state.inventory.some((item) => item.id === id)) return false;
  state.inventory.push({ ...ITEM_DEFS[id] });
  return true;
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

/** Push dialogue lines; the bar shows them one at a time. */
export function say(state, lines) {
  for (const line of lines) state.dialogue.push(line);
}

/** The line the dialogue bar shows now, or null when the queue is empty. */
export function currentLine(state) {
  return state.dialogueIndex < state.dialogue.length ? state.dialogue[state.dialogueIndex] : null;
}

/** Advance the dialogue; true when a line was left to show. */
export function advanceDialogue(state) {
  if (state.dialogueIndex < state.dialogue.length) {
    state.dialogueIndex += 1;
    if (state.dialogueIndex >= state.dialogue.length) {
      state.dialogue = [];
      state.dialogueIndex = 0;
    }
    return true;
  }
  return false;
}
