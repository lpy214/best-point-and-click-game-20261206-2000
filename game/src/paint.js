// All the painted art: the three rooms, Wren herself, the inventory icons and the glow that
// marks a hotspot as usable. Everything is drawn with canvas shapes and gradients — no image
// files, no network. `t` is seconds since the page loaded, for the gentle pulsing and turning.
import { FIELD, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function stars(ctx, w, h, count, seed) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < count; i += 1) {
    const x = rnd() * w;
    const y = rnd() * h * 0.55;
    const r = 0.8 + rnd() * 1.6;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255, 244, 200, 0.5)');
  g.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
  ctx.fillStyle = '#fdf3c8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 190, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function nightSky(ctx, dawn) {
  const g = ctx.createLinearGradient(0, FIELD.y, 0, FIELD.y + FIELD.height);
  if (dawn) {
    g.addColorStop(0, PALETTE.dawnSkyTop);
    g.addColorStop(0.6, '#f4845f');
    g.addColorStop(1, '#e76f88');
  } else {
    g.addColorStop(0, PALETTE.nightSkyTop);
    g.addColorStop(1, PALETTE.nightSkyBottom);
  }
  ctx.fillStyle = g;
  ctx.fillRect(FIELD.x, FIELD.y, FIELD.width, FIELD.height);
}

/** A soft golden ring that breathes over a hotspot so it reads as usable. */
export function drawHotspotGlow(ctx, spot, hovered, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + spot.x);
  const alpha = hovered ? 0.9 : 0.25 + 0.2 * pulse;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 214, 120, ${alpha})`;
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t * 14;
  rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 16);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(255, 214, 120, ${hovered ? 0.95 : 0.35 + 0.25 * pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', spot.x + spot.w / 2, spot.y - 12);
  ctx.restore();
}

// ---- the kitchen ----

function drawTeapot(ctx, x, y, s) {
  ctx.fillStyle = '#7a4f8a';
  ellipse(ctx, x, y, 34 * s, 26 * s);
  ctx.fill();
  ctx.fillStyle = '#8f63a3';
  ellipse(ctx, x, y - 8 * s, 26 * s, 18 * s);
  ctx.fill();
  ctx.strokeStyle = '#7a4f8a';
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 4 * s);
  ctx.quadraticCurveTo(x - 52 * s, y - 18 * s, x - 44 * s, y - 34 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 30 * s, y - 6 * s);
  ctx.quadraticCurveTo(x + 52 * s, y - 2 * s, x + 48 * s, y + 14 * s);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x, y - 26 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBread(ctx, x, y, s, whole) {
  ctx.fillStyle = whole ? '#c98d4b' : '#b57a3e';
  ellipse(ctx, x, y, (whole ? 42 : 26) * s, 18 * s);
  ctx.fill();
  ctx.fillStyle = whole ? '#d99e5c' : '#c08a4a';
  ctx.beginPath();
  ctx.ellipse(x, y - 6 * s, (whole ? 34 : 20) * s, 12 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 70, 20, 0.5)';
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 6 * s);
  ctx.lineTo(x + 30 * s, y - 6 * s);
  ctx.lineTo(x + 24 * s, y + 2 * s);
  ctx.lineTo(x - 24 * s, y + 2 * s);
  ctx.closePath();
  ctx.fill();
}

export function paintKitchen(ctx, t, state) {
  const f = state.flags;
  nightSky(ctx, false);
  // warm wall and wooden floor
  const wall = ctx.createLinearGradient(0, FIELD.y, 0, 460);
  wall.addColorStop(0, PALETTE.wallWarm);
  wall.addColorStop(1, PALETTE.wallWarmDark);
  ctx.fillStyle = wall;
  ctx.fillRect(FIELD.x, FIELD.y, FIELD.width, 416);
  ctx.fillStyle = PALETTE.floorWood;
  ctx.fillRect(FIELD.x, 460, FIELD.width, FIELD.height - 416);
  ctx.fillStyle = PALETTE.floorWoodLight;
  for (let i = 0; i < 8; i += 1) ctx.fillRect(FIELD.x, 468 + i * 12, FIELD.width, 2);
  // window: night sea and moon
  ctx.fillStyle = '#3a2a18';
  rr(ctx, 520, 110, 240, 200, 10);
  ctx.fill();
  ctx.fillStyle = '#0e1a33';
  ctx.fillRect(532, 122, 216, 176);
  stars(ctx, 216, 176, 14, 7);
  moon(ctx, 700, 165, 22);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(532, 248, 216, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(660, 262, 60, 3);
  ctx.fillRect(600, 278, 90, 3);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(640, 122);
  ctx.lineTo(640, 298);
  ctx.moveTo(532, 210);
  ctx.lineTo(748, 210);
  ctx.stroke();
  // rug
  ctx.fillStyle = '#a34a3a';
  ellipse(ctx, 640, 520, 260, 26);
  ctx.fill();
  ctx.fillStyle = '#c96f4a';
  ellipse(ctx, 640, 520, 210, 18);
  ctx.fill();
  // cupboard
  ctx.fillStyle = '#4a2e15';
  rr(ctx, 880, 130, 210, 340, 8);
  ctx.fill();
  ctx.fillStyle = '#6b4225';
  rr(ctx, 892, 142, 186, 150, 6);
  ctx.fill();
  rr(ctx, 892, 306, 186, 150, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (const [kx, ky] of [[964, 222], [1004, 222], [964, 381], [1004, 381]]) {
    ctx.beginPath();
    ctx.arc(kx, ky, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!f.oilTaken) {
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(946, 306, 76, 8);
  }
  // table with teapot and bread
  ctx.fillStyle = '#3d2410';
  ctx.fillRect(180, 480, 380, 14);
  ctx.fillRect(200, 494, 14, 46);
  ctx.fillRect(526, 494, 14, 46);
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(180, 470, 380, 12);
  drawTeapot(ctx, 300, 440, 1);
  drawBread(ctx, 455, 455, 1, !f.crumbTaken);
  // door to the garden, moonlight spilling under it
  ctx.fillStyle = '#2e1c0c';
  rr(ctx, 1130, 170, 130, 370, 10);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  rr(ctx, 1142, 182, 106, 346, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1228, 360, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 210, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(1142, 528);
  ctx.lineTo(1248, 528);
  ctx.lineTo(1290, 560);
  ctx.lineTo(1100, 560);
  ctx.closePath();
  ctx.fill();
  // fireplace glow, left
  const glow = ctx.createRadialGradient(90, 420, 10, 90, 420, 150);
  glow.addColorStop(0, 'rgba(255, 150, 60, 0.35)');
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 280, 240, 280);
  ctx.fillStyle = '#4a2e15';
  rr(ctx, 30, 330, 120, 170, 8);
  ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ellipse(ctx, 90, 460, 34, 22 + Math.sin(t * 5) * 4);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ellipse(ctx, 90, 464, 20, 12 + Math.sin(t * 7) * 3);
  ctx.fill();
}

// ---- the cliff garden ----

function drawCrow(ctx, x, y, s, t, fed) {
  const bobY = fed ? Math.sin(t * 3) * 3 : 0;
  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.scale(s, s);
  ctx.fillStyle = '#17141c';
  ellipse(ctx, 0, 0, 34, 26);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(28, -22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(42, -26);
  ctx.lineTo(62, -20);
  ctx.lineTo(42, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(32, -26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#17141c';
  ctx.beginPath();
  ctx.arc(33, -26, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17141c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-10, 44);
  ctx.moveTo(8, 22);
  ctx.lineTo(10, 44);
  ctx.stroke();
  ctx.restore();
}

export function paintGarden(ctx, t, state) {
  const f = state.flags;
  nightSky(ctx, false);
  stars(ctx, FIELD.width, FIELD.height, 70, 42);
  moon(ctx, 1080, 130, 34);
  // sea
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(FIELD.x, 300, FIELD.width, 90);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(80 + i * 220, 318 + (i % 2) * 22, 120, 3);
  // distant lighthouse, dark for now
  ctx.fillStyle = '#101c30';
  ctx.beginPath();
  ctx.moveTo(880, 300);
  ctx.lineTo(900, 170);
  ctx.lineTo(930, 170);
  ctx.lineTo(950, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(894, 150, 42, 22);
  // cliff grass
  const grass = ctx.createLinearGradient(0, 380, 0, 560);
  grass.addColorStop(0, '#3d6b35');
  grass.addColorStop(1, '#24401f');
  ctx.fillStyle = grass;
  ctx.fillRect(FIELD.x, 380, FIELD.width, 180);
  ctx.fillStyle = '#2c5230';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 97) % 1280;
    ctx.beginPath();
    ctx.moveTo(x, 392 + (i % 3) * 8);
    ctx.lineTo(x + 5, 378 + (i % 3) * 6);
    ctx.lineTo(x + 10, 392 + (i % 3) * 8);
    ctx.closePath();
    ctx.fill();
  }
  // stone path
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(1220, 560);
  ctx.lineTo(1280, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a7264';
  for (let i = 0; i < 9; i += 1) ellipse(ctx, 120 + i * 130, 550, 40, 5);
  ctx.fill();
  // fence with the crow
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(600, 380, 300, 10);
  ctx.fillRect(620, 380, 12, 90);
  ctx.fillRect(760, 380, 12, 90);
  ctx.fillRect(880, 380, 12, 90);
  drawCrow(ctx, 715, 356, 1, t, f.crowFed);
  // birdbath
  ctx.fillStyle = '#9aa0a8';
  ctx.fillRect(292, 440, 16, 80);
  ellipse(ctx, 300, 440, 80, 18);
  ctx.fill();
  ctx.fillStyle = '#7fb2d9';
  ellipse(ctx, 300, 436, 66, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ellipse(ctx, 300, 436, 40, 6);
  ctx.fill();
  // the gate
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(990, 190, 200, 350);
  ctx.fillStyle = '#454550';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(1006 + i * 32, 200, 10, 330);
  ctx.fillRect(990, 300, 200, 12);
  ctx.fillRect(990, 420, 200, 12);
  if (!f.gateUnlocked) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1090, 360, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath();
    ctx.arc(1090, 360, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255, 214, 120, 0.25)';
    ctx.fillRect(990, 190, 200, 350);
  }
  // cottage door, left, back inside
  ctx.fillStyle = '#2e1c0c';
  rr(ctx, 20, 320, 150, 220, 10);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  rr(ctx, 32, 332, 126, 196, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(140, 430, 7, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the lighthouse workshop ----

function drawGear(ctx, x, y, r, angle, colour, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -r - 12, 12, 16);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintLighthouse(ctx, t, state) {
  const f = state.flags;
  // stone walls
  const wall = ctx.createLinearGradient(0, FIELD.y, 0, 560);
  wall.addColorStop(0, '#5a5a68');
  wall.addColorStop(1, '#3c3c48');
  ctx.fillStyle = wall;
  ctx.fillRect(FIELD.x, FIELD.y, FIELD.width, FIELD.height);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 90 + row * 64);
    ctx.lineTo(1280, 90 + row * 64);
    ctx.stroke();
    for (let col = 0; col < 8; col += 1) {
      ctx.beginPath();
      ctx.moveTo(80 + col * 160 + (row % 2) * 80, 90 + row * 64);
      ctx.lineTo(80 + col * 160 + (row % 2) * 80, 154 + row * 64);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#2e2e38';
  ctx.fillRect(FIELD.x, 500, FIELD.width, 60);
  // the great lamp, dark until lit
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(580, 60, 120, 26);
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : '#3a3f4a';
  ctx.beginPath();
  ctx.arc(640, 130, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 130, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(588, 130);
  ctx.lineTo(560, 60);
  ctx.moveTo(692, 130);
  ctx.lineTo(720, 60);
  ctx.stroke();
  if (f.lampLit) {
    const beam = ctx.createLinearGradient(640, 130, 1280, 60);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 110);
    ctx.lineTo(1280, 20);
    ctx.lineTo(1280, 200);
    ctx.lineTo(640, 150);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(640, 130, 10, 640, 130, 180);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(460, -50, 360, 360);
  }
  // the clockwork: two gears and the missing-cog gap
  const spin = f.gearsOiled ? t * 0.5 : 0;
  drawGear(ctx, 590, 300, 74, spin, '#8a6d2f', '#4a3a18');
  drawGear(ctx, 730, 330, 52, -spin * 1.4, '#a8843a', '#54431c');
  if (!f.cogInstalled) {
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.8)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(655, 210, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 214, 120, 0.9)';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 655, 216);
  } else {
    drawGear(ctx, 655, 210, 30, spin * 1.8, PALETTE.brass, '#6b4d14');
  }
  // winding keyhole
  ctx.fillStyle = '#6b4d14';
  rr(ctx, 430, 400, 120, 110, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(490, 448, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(490, 444, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(487, 444, 6, 14);
  // the lever
  ctx.fillStyle = '#3a3f4a';
  rr(ctx, 1010, 330, 120, 210, 10);
  ctx.fill();
  const leverAngle = f.lampLit ? -0.5 : 0.5;
  ctx.save();
  ctx.translate(1070, 470);
  ctx.rotate(leverAngle);
  ctx.strokeStyle = '#c9c9d4';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -110);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(0, -116, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // stairs down, left
  ctx.fillStyle = '#2e2e38';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(30, 480 - i * 34, 110 - i * 8, 30);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('↓ garden', 40, 532);
}

// ---- Wren ----

export function drawWren(ctx, x, y, facing, bob, walking) {
  const lift = walking ? Math.abs(Math.sin(bob)) * 5 : Math.sin(bob * 0.4) * 1.5;
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.scale(facing, 1);
  // boots
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-12, -8, 10, 8);
  ctx.fillRect(2, -8, 10, 8);
  // cloak
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-22, -58, -8, -66);
  ctx.lineTo(8, -66);
  ctx.quadraticCurveTo(22, -58, 16, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(16, -6);
  ctx.lineTo(12, -18);
  ctx.lineTo(-12, -18);
  ctx.closePath();
  ctx.fill();
  // hood and face
  ctx.fillStyle = PALETTE.tealDark;
  ctx.beginPath();
  ctx.arc(0, -72, 17, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -70, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(7, -72, 1.8, 0, Math.PI * 2);
  ctx.arc(12, -72, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // lantern in her hand
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -40);
  ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(20, -38, 14, 18);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(23, -34, 8, 10);
  const glow = ctx.createRadialGradient(27, -29, 2, 27, -29, 34);
  glow.addColorStop(0, 'rgba(255, 233, 168, 0.4)');
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-7, -63, 68, 68);
  ctx.restore();
}

// ---- inventory icons ----

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(14, 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(21, 21);
    ctx.lineTo(38, 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(38, 26);
    ctx.moveTo(36, 36);
    ctx.lineTo(42, 30);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a8f96';
    rr(ctx, 8, 18, 26, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(32, 24);
    ctx.lineTo(44, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 18);
    ctx.quadraticCurveTo(6, 8, 16, 8);
    ctx.stroke();
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(18, 6, 8, 6);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(44, 9, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'crumb') {
    ctx.fillStyle = '#c98d4b';
    ellipse(ctx, 24, 26, 18, 12);
    ctx.fill();
    ctx.fillStyle = '#8a5a22';
    ctx.beginPath();
    ctx.arc(18, 22, 2, 0, Math.PI * 2);
    ctx.arc(28, 30, 2, 0, Math.PI * 2);
    ctx.arc(32, 20, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'cog') {
    drawGear(ctx, 24, 24, 15, 0.4, PALETTE.brass, '#6b4d14');
  }
  ctx.restore();
}
