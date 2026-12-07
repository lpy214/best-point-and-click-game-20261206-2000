// Pointer and keyboard input: hover (with the tooltip label and the pointer cursor), clicks on
// hotspots, inventory, the dialogue bar and the chrome buttons, and the walk-then-act rule —
// Wren walks to a hotspot first and only then does the puzzle resolve, so walking and using
// answer at once.
import { DIALOGUE, INVENTORY, INVENTORY_FIRST_X, INVENTORY_SLOT, VIEW } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, advanceDialogue, createState, say } from './state.js';
import { hintLine, INTRO_LINES } from './dialogue.js';
import { hotspotAt } from './scenes.js';
import { resolveInteraction } from './puzzles.js';
import { walkTo } from './walk.js';
import { chromeButtonAt } from './render.js';
import { playCue, setMuted } from './synth.js';

/** Canvas coordinates of a pointer event (the canvas is scaled by CSS). */
function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/** The inventory slot (item id) at canvas point (x, y), or null. */
function inventoryAt(state, x, y) {
  if (y < INVENTORY.y + 8 || y > INVENTORY.y + 8 + INVENTORY_SLOT) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = INVENTORY_FIRST_X + 90 + i * (INVENTORY_SLOT + 14);
    if (x >= sx && x <= sx + INVENTORY_SLOT) return state.inventory[i];
  }
  return null;
}

function refreshHover(canvas, state, x, y) {
  state.mouse = { x, y };
  state.hover = null;
  state.hoverLabel = null;
  const button = chromeButtonAt(state, x, y);
  if (button === 'hint') {
    state.hover = 'hint';
    state.hoverLabel = 'Hint';
  } else if (button === 'mute') {
    state.hover = 'mute';
    state.hoverLabel = state.muted ? 'Sound off — click for on' : 'Sound on — click to mute';
  }
  if (state.screen !== SCREEN_PLAY) {
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
    return;
  }
  if (!state.hover && y >= INVENTORY.y) {
    const item = inventoryAt(state, x, y);
    if (item) {
      state.hover = `inv:${item.id}`;
      state.hoverLabel = `${item.name} — ${item.desc}`;
    }
  }
  if (!state.hover && y >= 44 && y < DIALOGUE.y) {
    const spot = hotspotAt(state.scene, x, y);
    if (spot) {
      state.hover = `spot:${spot.id}`;
      state.hoverLabel = spot.label;
    }
  }
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
}

function startGame(state) {
  state.screen = SCREEN_PLAY;
  state.startedAt = Date.now();
  say(state, INTRO_LINES);
  playCue('click');
}

function restart(state) {
  const muted = state.muted;
  const fresh = createState();
  fresh.muted = muted;
  Object.assign(state, fresh);
  setMuted(muted);
}

/** Wire the canvas and keyboard up to the state. Returns a function that unhooks nothing (the page lives once). */
export function createInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toCanvas(canvas, event);
    refreshHover(canvas, state, x, y);
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse = null;
    state.hover = null;
    state.hoverLabel = null;
  });
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    state.selected = null;
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = toCanvas(canvas, event);
    state.clicks += 1;
    if (state.screen === SCREEN_TITLE) {
      if (chromeButtonAt(state, x, y) === 'start') startGame(state);
      return;
    }
    if (state.screen === SCREEN_WIN) {
      if (chromeButtonAt(state, x, y) === 'again') restart(state);
      return;
    }
    const button = chromeButtonAt(state, x, y);
    if (button === 'hint') {
      say(state, [{ speaker: 'Hint', text: hintLine(state) }]);
      playCue('talk');
      return;
    }
    if (button === 'mute') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (y >= DIALOGUE.y && y < INVENTORY.y) {
      advanceDialogue(state);
      playCue('click');
      return;
    }
    if (y >= INVENTORY.y) {
      const item = inventoryAt(state, x, y);
      if (item) {
        state.selected = state.selected === item.id ? null : item.id;
        playCue('click');
      }
      return;
    }
    if (y < 44) return;
    const spot = hotspotAt(state.scene, x, y);
    if (spot) {
      const itemId = state.selected;
      walkTo(state, spot.standX, () => {
        const cue = resolveInteraction(state, spot, itemId);
        playCue(cue);
      });
      return;
    }
    walkTo(state, x, null);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') state.selected = null;
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      setMuted(state.muted);
    }
    if ((event.key === ' ' || event.key === 'Enter') && state.screen === SCREEN_PLAY) {
      event.preventDefault();
      advanceDialogue(state);
    }
    if ((event.key === 'r' || event.key === 'R') && state.screen !== SCREEN_TITLE) restart(state);
  });
}
