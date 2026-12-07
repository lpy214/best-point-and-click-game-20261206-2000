// Every word in the game: Wren's thoughts when she examines things, the crow's lines (it
// remembers whether you have met, fed it, or taken its cog), and the contextual hints. Dialogue
// is data here, so the writing stays in one place and the puzzles only pick lines.

/** Wren's opening thought when the game starts. */
export const INTRO_LINES = [
  { speaker: 'Wren', text: 'The lighthouse lamp is dark, and the fishing boats are out past the point. I have until dawn to light it.' },
  { speaker: 'Wren', text: 'Grandma’s notes say: oil the gears, find the missing cog, wind the clockwork — then pull the lever.' },
];

/** Examine lines for hotspots that are not puzzles yet, keyed by hotspot id. */
export const EXAMINE = {
  window: [
    { speaker: 'Wren', text: 'The sea is black as ink tonight. Somewhere out there, the boats are waiting for my light.' },
  ],
  birdbath: [
    { speaker: 'Wren', text: 'The birdbath is frozen over. Something brass glints at the bottom — no, only moonlight.' },
  ],
  lamp: [
    { speaker: 'Wren', text: 'The great lamp, cold and dark. Once the clockwork turns, it will burn brighter than the moon.' },
  ],
};

/**
 * The crow's lines. It remembers: first meeting, being hungry, being fed, and after the cog is
 * gone. Clicking it again repeats the line for the state it is in, with a small rotation.
 */
export function crowLines(state) {
  if (state.flags.cogTaken) {
    return [
      { speaker: 'Crow', text: 'Caw. The shiny cog was mine, but bread is better. Fly safe, little keeper.' },
    ];
  }
  if (state.flags.crowFed) {
    return [
      { speaker: 'Crow', text: 'Caw! A fair trade. The cog is yours — it was only gathering dust in my nest.' },
    ];
  }
  if (state.flags.crowMet) {
    return [
      { speaker: 'Crow', text: 'Caw. Bread first, shiny things later. That is the rule of the cliff.' },
      { speaker: 'Wren', text: 'It wants food. There was bread on the kitchen table…' },
    ];
  }
  return [
    { speaker: 'Crow', text: 'Caw! A crow keeps what it finds. This cog is mine, and it is very shiny.' },
    { speaker: 'Wren', text: 'That’s the missing cog, up in the crow’s nest! It looks hungry, though…' },
  ];
}

/** One contextual hint, from the furthest puzzle the player has not solved yet. */
export function hintLine(state) {
  if (state.scene === 'lighthouse') {
    if (!state.flags.gearsOiled) return 'The gears are jammed with rust. Something slick from the kitchen cupboard would free them.';
    if (!state.flags.cogInstalled) return 'The works have a cog-shaped gap. A certain crow on the cliff was hoarding something brass…';
    if (!state.flags.wound) return 'The winding keyhole is shaped like a small brass key. The teapot kept one, remember?';
    return 'Everything is ready. Pull the big lever beside the lamp.';
  }
  if (state.scene === 'garden') {
    if (!state.flags.crowFed) return 'The crow guards the cog. Crows trade for food — there was bread on the kitchen table.';
    if (!state.flags.gateUnlocked) return 'The gate is locked. Try the brass key from the teapot on it.';
    return 'The gate is open. Climb the path to the lighthouse workshop.';
  }
  if (!state.flags.keyTaken) return 'Grandma always kept the spare key in the teapot. Click the teapot on the table.';
  if (!state.flags.oilTaken) return 'The cupboard by the door holds the oil can. The gears will need it.';
  if (!state.flags.crumbTaken) return 'Take a crumb of bread from the table — the crow on the cliff will want a trade.';
  return 'You have everything. Head out through the door to the garden.';
}

export const WIN_LINES = [
  { speaker: 'Wren', text: 'Light! The beam sweeps out over the water — and there, the boats turn for home.' },
  { speaker: 'Wren', text: 'Dawn is breaking, the lamp is lit, and the cliff is quiet again. Grandma would be proud.' },
];
