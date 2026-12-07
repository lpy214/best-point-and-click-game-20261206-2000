// One frame of the game: the room (or the title / win screen), the glow on every usable
// hotspot, Wren walking through it, then the top bar, the dialogue bar and the inventory strip.
// render.js composes; paint.js does the drawing. Buttons live here too, so input.js can ask
// what a click landed on.
import { DIALOGUE, FIELD, INVENTORY, INVENTORY_FIRST_X, INVENTORY_SLOT, PALETTE, VIEW } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, currentLine, currentObjective } from './state.js';
import { hotspotsOf } from './scenes.js';
import { drawHotspotGlow, drawItemIcon, drawWren, paintGarden, paintKitchen, paintLighthouse } from './paint.js';

export const HINT_BUTTON = { x: 1212, y: 6, w: 56, h: 32 };
export const MUTE_BUTTON = { x: 1148, y: 6, w: 56, h: 32 };
export const START_BUTTON = { x: 490, y: 470, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: 490, y: 560, w: 300, h: 64 };

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Which chrome button (if any) sits at canvas point (x, y) on the current screen. */
export function chromeButtonAt(state, x, y) {
  if (state.screen === SCREEN_TITLE) return inRect(START_BUTTON, x, y) ? 'start' : null;
  if (state.screen === SCREEN_WIN) return inRect(AGAIN_BUTTON, x, y) ? 'again' : null;
  if (inRect(HINT_BUTTON, x, y)) return 'hint';
  if (inRect(MUTE_BUTTON, x, y)) return 'mute';
  return null;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(16, 20, 34, 0.92)';
  ctx.fillRect(0, 0, VIEW.width, FIELD.y);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.scene === 'kitchen' ? 'The Cottage Kitchen' : state.scene === 'garden' ? 'The Cliff Garden' : 'The Lighthouse Workshop', 16, 29);
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '16px Georgia, serif';
  const objective = currentObjective(state);
  ctx.fillText(`✦ ${objective}`, 300, 29);
  for (const [btn, label] of [[MUTE_BUTTON, state.muted ? '♪✕' : '♪'], [HINT_BUTTON, '?']]) {
    const hovered = state.hover === (btn === HINT_BUTTON ? 'hint' : 'mute');
    ctx.fillStyle = hovered ? '#d9a441' : '#3a3f4a';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.fillStyle = '#f6ead2';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + 23);
  }
  ctx.textAlign = 'left';
}

function drawDialogueBar(ctx, state) {
  ctx.fillStyle = '#1c150e';
  ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height);
  ctx.fillStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, 2);
  const line = currentLine(state);
  if (!line) {
    ctx.fillStyle = '#9a8a6a';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click something in the room — Wren will walk over and take a look.', 24, DIALOGUE.y + 46);
    return;
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(line.speaker, 24, DIALOGUE.y + 26);
  ctx.fillStyle = '#f6ead2';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, line.text, 1150);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 24, DIALOGUE.y + 52 + i * 22));
  if (state.dialogue.length - state.dialogueIndex > 1) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼', 1256, DIALOGUE.y + 52);
    ctx.textAlign = 'left';
  }
}

function drawInventory(ctx, state, t) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height);
  ctx.fillStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, 2);
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', 24, INVENTORY.y + 46);
  state.inventory.forEach((item, i) => {
    const x = INVENTORY_FIRST_X + 90 + i * (INVENTORY_SLOT + 14);
    const y = INVENTORY.y + 8;
    const selected = state.selected === item.id;
    const hovered = state.hover === `inv:${item.id}`;
    ctx.fillStyle = selected ? '#d9a441' : hovered ? '#5a4632' : '#3a2c1c';
    ctx.beginPath();
    ctx.roundRect(x, y, INVENTORY_SLOT, INVENTORY_SLOT, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(217, 164, 65, 0.5)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 8, y + 8, 48);
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(item.name, x + INVENTORY_SLOT + 10, y + 38);
    }
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#9a8a6a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Empty — for now.', INVENTORY_FIRST_X + 90, INVENTORY.y + 46);
  }
  if (state.selected) {
    ctx.fillStyle = '#c9b48a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click something in the room to use it · right-click to put it away', 1256, INVENTORY.y + 46);
    ctx.textAlign = 'left';
  }
}

function drawHoverLabel(ctx, state) {
  if (!state.mouse || !state.hoverLabel) return;
  const label = state.hoverLabel;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.min(state.mouse.x + 14, VIEW.width - w - 8);
  const y = Math.max(state.mouse.y - 34, FIELD.y + 4);
  ctx.fillStyle = 'rgba(16, 20, 34, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 18);
}

function drawTitle(ctx, t) {
  paintGarden(ctx, t, { flags: { crowFed: false, gateUnlocked: false } });
  ctx.fillStyle = 'rgba(10, 14, 28, 0.55)';
  ctx.fillRect(0, FIELD.y, VIEW.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Wren & the', 640, 210);
  ctx.fillText('Clockwork Lighthouse', 640, 285);
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click adventure in three rooms — light the lamp before dawn.', 640, 340);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click to walk · Click an object to use it · Click an item, then a hotspot, to combine them', 640, 420);
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(217, 164, 65, ${pulse})`;
  ctx.beginPath();
  ctx.roundRect(START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 14);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Begin the night', 640, START_BUTTON.y + 42);
  ctx.fillStyle = '#9a8a6a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('An original game — painted, written and coded from scratch.', 640, 580);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  const dawn = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  dawn.addColorStop(0, '#f7b267');
  dawn.addColorStop(0.6, '#f4845f');
  dawn.addColorStop(1, '#7fb2d9');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f7e8c8';
  ctx.beginPath();
  ctx.arc(1060, 130, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22406b';
  ctx.fillRect(0, 480, VIEW.width, 240);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(100 + i * 200, 520 + (i % 2) * 30, 120, 4);
  // the lighthouse, lamp burning, and the boats coming home
  ctx.fillStyle = '#3a2e22';
  ctx.beginPath();
  ctx.moveTo(560, 480);
  ctx.lineTo(590, 200);
  ctx.lineTo(650, 200);
  ctx.lineTo(680, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(620, 170, 30, 0, Math.PI * 2);
  ctx.fill();
  const beam = ctx.createLinearGradient(620, 170, 1280, 100);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.7)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(620, 150);
  ctx.lineTo(1280, 60);
  ctx.lineTo(1280, 260);
  ctx.lineTo(620, 190);
  ctx.closePath();
  ctx.fill();
  for (const bx of [220, 420, 900]) {
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.moveTo(bx, 540);
    ctx.lineTo(bx + 90, 540);
    ctx.lineTo(bx + 70, 560);
    ctx.lineTo(bx + 20, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f6ead2';
    ctx.beginPath();
    ctx.moveTo(bx + 45, 540);
    ctx.lineTo(bx + 45, 500);
    ctx.lineTo(bx + 75, 540);
    ctx.closePath();
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The lamp is lit!', 640, 90);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('Dawn breaks over the water, and the boats turn for home.', 640, 128);
  const seconds = Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000));
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Solved in ${seconds} seconds · ${state.clicks} clicks · every puzzle, no hints needed?`, 640, 668);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.roundRect(AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Play again', 640, AGAIN_BUTTON.y + 40);
  ctx.textAlign = 'left';
}

/** Paint one frame. `t` is seconds since the page loaded. */
export function drawFrame(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, t);
    return;
  }
  if (state.screen === SCREEN_WIN) {
    drawWin(ctx, state);
    return;
  }
  const painters = { kitchen: paintKitchen, garden: paintGarden, lighthouse: paintLighthouse };
  painters[state.scene](ctx, t, state);
  for (const spot of hotspotsOf(state.scene)) {
    drawHotspotGlow(ctx, spot, state.hover === `spot:${spot.id}`, t);
  }
  const wren = state.wren;
  drawWren(ctx, wren.x, wren.y, wren.facing, wren.bob, wren.walking);
  drawTopBar(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state, t);
  drawHoverLabel(ctx, state);
}
