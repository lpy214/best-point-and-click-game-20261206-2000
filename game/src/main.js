// Boot and the one loop: the world advances in fixed 1/60 s steps (several in a slow frame,
// none in a fast one), Wren walks, and the renderer paints what is there. The game moves
// between three screens: title, play and win.
//
// ?shot=start|play|garden|end stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { VIEW } from './config.js';
import { createState } from './state.js';
import { createInput } from './input.js';
import { drawFrame } from './render.js';
import { stepWalk } from './walk.js';
import { stageShot } from './shots.js';
import { unlockAudio } from './synth.js';

const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createState();
createInput(canvas, state);

canvas.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

const startedAt = performance.now();
function elapsed() {
  return (performance.now() - startedAt) / 1000;
}

function describe(state) {
  if (state.screen === 'title') return 'Wren and the Clockwork Lighthouse: title screen.';
  if (state.screen === 'win') return 'Wren and the Clockwork Lighthouse: the lamp is lit, you win.';
  const line = state.dialogue[state.dialogueIndex];
  return line ? `${line.speaker}: ${line.text}` : 'Wren and the Clockwork Lighthouse.';
}

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  (function paint() {
    drawFrame(ctx, state, elapsed());
    status.textContent = describe(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  let last = performance.now();
  let acc = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      stepWalk(state, STEP);
      acc -= STEP;
    }
    drawFrame(ctx, state, elapsed());
    status.textContent = describe(state);
  })(last);
}
