// Wren's walk: she turns toward her target, strides at a fixed speed, bobs gently, and stops
// the moment she arrives. The caller gives her a target and a job to do on arrival; this file
// only moves her there.
import { WREN } from './config.js';

/** Point Wren at x; she walks there, then `onArrive` runs once. */
export function walkTo(state, x, onArrive) {
  state.wren.targetX = Math.max(40, Math.min(1240, x));
  state.wren.pending = onArrive ?? null;
  state.wren.walking = Math.abs(state.wren.targetX - state.wren.x) > 4;
  if (!state.wren.walking && state.wren.pending) {
    const job = state.wren.pending;
    state.wren.pending = null;
    job();
  }
}

/** Advance the walk by dt seconds. */
export function stepWalk(state, dt) {
  const wren = state.wren;
  if (!wren.walking) return;
  const dx = wren.targetX - wren.x;
  const step = WREN.speed * dt;
  if (Math.abs(dx) <= step) {
    wren.x = wren.targetX;
    wren.walking = false;
    wren.bob = 0;
    if (wren.pending) {
      const job = wren.pending;
      wren.pending = null;
      job();
    }
    return;
  }
  wren.facing = dx > 0 ? 1 : -1;
  wren.x += Math.sign(dx) * step;
  wren.bob += dt * 11;
}

/** Stop walking in place (used when the scene changes under her feet). */
export function stopWalk(state) {
  state.wren.walking = false;
  state.wren.pending = null;
  state.wren.bob = 0;
}
