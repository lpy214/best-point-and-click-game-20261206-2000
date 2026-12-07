// The screenshot scenes behind ?shot=start|play|garden|end. Each one sets the real game state
// to a moment a short play-through really reaches — same state every time, so the same seed
// always gives the same frame — and the page paints it twice and sets window.__shotReady.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, addItem, say } from './state.js';

function resetForShot(state) {
  state.dialogue = [];
  state.dialogueIndex = 0;
  state.selected = null;
  state.hover = null;
  state.hoverLabel = null;
  state.mouse = null;
}

/**
 * Set `state` to the named scene (start, play, garden or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, state) {
  resetForShot(state);
  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    state.scene = 'kitchen';
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    state.wren.x = 315;
    state.wren.targetX = 315;
    state.hover = 'spot:bread';
    say(state, [
      { speaker: 'Wren', text: 'The brass key from the teapot, and oil from the cupboard. Now, a crumb for the road…' },
    ]);
    return;
  }
  if (name === 'garden') {
    state.screen = SCREEN_PLAY;
    state.scene = 'garden';
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.crumbTaken = true;
    state.flags.crowMet = true;
    state.flags.crowFed = true;
    state.flags.cogTaken = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    addItem(state, 'cog');
    state.wren.x = 715;
    state.wren.targetX = 715;
    state.hover = 'spot:gate';
    say(state, [
      { speaker: 'Crow', text: 'Caw! A fair trade, little keeper — the shiny cog is yours.' },
    ]);
    return;
  }
  if (name === 'workshop') {
    state.screen = SCREEN_PLAY;
    state.scene = 'lighthouse';
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.crumbTaken = true;
    state.flags.crowFed = true;
    state.flags.cogTaken = true;
    state.flags.gateUnlocked = true;
    state.flags.gearsOiled = true;
    addItem(state, 'key');
    addItem(state, 'cog');
    state.wren.x = 640;
    state.wren.targetX = 640;
    state.hover = 'spot:gears';
    say(state, [
      { speaker: 'Wren', text: 'The gears turn now — but there’s a cog-shaped gap in the middle of the works.' },
    ]);
    return;
  }
  if (name === 'end') {
    state.screen = SCREEN_WIN;
    state.startedAt = Date.now() - 241000;
    state.wonAt = Date.now();
    state.clicks = 42;
    state.flags.gearsOiled = true;
    state.flags.cogInstalled = true;
    state.flags.wound = true;
    state.flags.lampLit = true;
    return;
  }
  state.screen = SCREEN_TITLE;
}
