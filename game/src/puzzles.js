// What happens when Wren reaches a hotspot and acts on it. Puzzles are solved from the story,
// not by combining everything with everything: each item has one right place, and a wrong use
// gets a hint in Wren's voice instead of a shrug. Returns the sound cue to play, or null.
import { addItem, advanceDialogue, clockworkReady, hasItem, removeItem, say } from './state.js';
import { EXAMINE, WIN_LINES, crowLines } from './dialogue.js';

/** Where Wren appears when she walks into a room. */
const ENTRANCE_X = { kitchen: 1150, garden: 150, lighthouse: 150 };

function goTo(state, scene) {
  state.scene = scene;
  state.wren.x = ENTRANCE_X[scene];
  state.wren.targetX = ENTRANCE_X[scene];
  state.wren.walking = false;
  state.selected = null;
  if (scene === 'garden' && !state.flags.gardenSeen) {
    state.flags.gardenSeen = true;
    say(state, [{ speaker: 'Wren', text: 'The cliff garden. A crow is watching me from the fence — and past it, the lighthouse.' }]);
  }
  if (scene === 'lighthouse' && !state.flags.lighthouseSeen) {
    state.flags.lighthouseSeen = true;
    say(state, [{ speaker: 'Wren', text: 'The workshop. The gears are jammed, a cog is missing, and the winding keyhole waits.' }]);
  }
}

function wrongItem(state, itemName, want) {
  say(state, [{ speaker: 'Wren', text: `The ${itemName} doesn’t belong here. ${want}` }]);
  return 'error';
}

/**
 * Run the interaction for hotspot `spot` with the selected inventory item (or null). The caller
 * walks Wren to the hotspot first; this runs once she arrives.
 */
export function resolveInteraction(state, spot, itemId) {
  const f = state.flags;
  switch (spot.id) {
    case 'teapot': {
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem(state, 'key');
        say(state, [
          { speaker: 'Wren', text: 'Inside the teapot — Grandma’s spare brass key! She always hid it in the tea.' },
        ]);
        return 'pickup';
      }
      say(state, [{ speaker: 'Wren', text: 'The teapot is empty now, except for the smell of chamomile.' }]);
      return 'click';
    }
    case 'bread': {
      if (!f.crumbTaken) {
        f.crumbTaken = true;
        addItem(state, 'crumb');
        say(state, [{ speaker: 'Wren', text: 'A soft crumb of brown bread. Something tells me it will buy a favour.' }]);
        return 'pickup';
      }
      say(state, [{ speaker: 'Wren', text: 'Only crumbs left — and I already pocketed the best one.' }]);
      return 'click';
    }
    case 'cupboard': {
      if (!f.oilTaken) {
        f.oilTaken = true;
        addItem(state, 'oil');
        say(state, [{ speaker: 'Wren', text: 'The oil can, still half full. The lighthouse gears will drink this up.' }]);
        return 'pickup';
      }
      say(state, [{ speaker: 'Wren', text: 'Only jars of jam and a very old pickle now.' }]);
      return 'click';
    }
    case 'window': {
      say(state, EXAMINE.window);
      return 'click';
    }
    case 'door': {
      goTo(state, 'garden');
      return 'walk';
    }
    case 'crow': {
      if (itemId === 'crumb' && !f.crowFed) {
        f.crowFed = true;
        f.cogTaken = true;
        removeItem(state, 'crumb');
        addItem(state, 'cog');
        say(state, [
          { speaker: 'Crow', text: 'Caw! Bread! A fair trade, little keeper — the shiny cog is yours.' },
          { speaker: 'Wren', text: 'The clockwork cog! It fits the gap in the works exactly. Clever bird.' },
        ]);
        return 'success';
      }
      if (itemId && itemId !== 'crumb') {
        return wrongItem(state, state.inventory.find((i) => i.id === itemId)?.name ?? 'that', 'The crow only has eyes for bread.');
      }
      f.crowMet = true;
      say(state, crowLines(state));
      return 'talk';
    }
    case 'birdbath': {
      say(state, EXAMINE.birdbath);
      return 'click';
    }
    case 'gate': {
      if (!f.gateUnlocked) {
        if (itemId === 'key') {
          f.gateUnlocked = true;
          say(state, [{ speaker: 'Wren', text: 'The brass key turns with a satisfying clunk. The gate swings open!' }]);
          return 'success';
        }
        say(state, [{ speaker: 'Wren', text: 'Locked. The keyhole is small and brass — just like the teapot key.' }]);
        return 'error';
      }
      goTo(state, 'lighthouse');
      return 'walk';
    }
    case 'back': {
      goTo(state, 'kitchen');
      return 'walk';
    }
    case 'gears': {
      if (itemId === 'oil' && !f.gearsOiled) {
        f.gearsOiled = true;
        removeItem(state, 'oil');
        say(state, [{ speaker: 'Wren', text: 'Oil on every tooth… and the gears shudder, then turn, smooth as butter.' }]);
        return 'success';
      }
      if (itemId === 'cog' && f.gearsOiled && !f.cogInstalled) {
        f.cogInstalled = true;
        removeItem(state, 'cog');
        say(state, [{ speaker: 'Wren', text: 'The cog slides into the gap and clicks home. The works are whole again!' }]);
        return 'success';
      }
      if (itemId === 'cog' && !f.gearsOiled) {
        return wrongItem(state, 'Clockwork Cog', 'The gears are jammed with rust — the cog won’t seat until they’re oiled.');
      }
      if (itemId) return wrongItem(state, state.inventory.find((i) => i.id === itemId)?.name ?? 'that', 'The gears don’t need that.');
      if (!f.gearsOiled) say(state, [{ speaker: 'Wren', text: 'The gears are jammed solid with rust. They need oil before anything else.' }]);
      else if (!f.cogInstalled) say(state, [{ speaker: 'Wren', text: 'The gears turn now — but there’s a cog-shaped gap in the middle of the works.' }]);
      else if (!f.wound) say(state, [{ speaker: 'Wren', text: 'The works are whole and oiled. They only need winding now.' }]);
      else say(state, [{ speaker: 'Wren', text: 'The clockwork hums, ready and waiting.' }]);
      return 'click';
    }
    case 'winder': {
      if (itemId === 'key') {
        if (!f.gearsOiled) {
          say(state, [{ speaker: 'Wren', text: 'The key turns a little, then sticks. The gears are jammed — oil them first.' }]);
          return 'error';
        }
        if (!f.cogInstalled) {
          say(state, [{ speaker: 'Wren', text: 'The key turns, but the works slip and spin free. A cog is still missing.' }]);
          return 'error';
        }
        if (f.wound) {
          say(state, [{ speaker: 'Wren', text: 'Already wound tight as a drum.' }]);
          return 'click';
        }
        f.wound = true;
        say(state, [{ speaker: 'Wren', text: 'Click-click-click… the clockwork winds up, tight and true. One pull of the lever now!' }]);
        return 'success';
      }
      if (itemId) return wrongItem(state, state.inventory.find((i) => i.id === itemId)?.name ?? 'that', 'The winding keyhole only takes a small brass key.');
      say(state, [{ speaker: 'Wren', text: 'A small brass keyhole. It wants the key from the teapot.' }]);
      return 'click';
    }
    case 'lever': {
      if (!clockworkReady(state)) {
        say(state, [{ speaker: 'Wren', text: 'The lever won’t budge. The clockwork isn’t ready yet.' }]);
        return 'error';
      }
      f.lampLit = true;
      state.screen = 'win';
      state.wonAt = Date.now();
      say(state, WIN_LINES);
      return 'win';
    }
    case 'lamp': {
      if (f.lampLit) say(state, [{ speaker: 'Wren', text: 'It burns brighter than the moon. The boats can see us now.' }]);
      else say(state, EXAMINE.lamp);
      return 'click';
    }
    case 'stairs': {
      goTo(state, 'garden');
      return 'walk';
    }
    default:
      return null;
  }
}

export { advanceDialogue, hasItem };
