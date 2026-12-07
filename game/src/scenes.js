// The three rooms and everything clickable in them. A hotspot is a rectangle in the playfield,
// a label the hover tooltip shows, the spot Wren walks to before she acts, and a kind: 'object'
// (examine or use an item on), 'npc' (talk, and it remembers you), or 'nav' (walk to another room).
// puzzles.js decides what each click does; this file only says where things are.
import { FIELD } from './config.js';

export const SCENES = {
  kitchen: {
    name: 'The Cottage Kitchen',
    hotspots: [
      { id: 'teapot', label: 'Teapot', x: 250, y: 380, w: 130, h: 120, standX: 315, kind: 'object' },
      { id: 'bread', label: 'Brown bread', x: 400, y: 430, w: 110, h: 80, standX: 455, kind: 'object' },
      { id: 'cupboard', label: 'Cupboard', x: 880, y: 130, w: 210, h: 340, standX: 985, kind: 'object' },
      { id: 'window', label: 'Window', x: 520, y: 110, w: 240, h: 200, standX: 640, kind: 'object' },
      { id: 'door', label: 'Door to the garden', x: 1130, y: 170, w: 130, h: 370, standX: 1195, kind: 'nav', to: 'garden' },
    ],
  },
  garden: {
    name: 'The Cliff Garden',
    hotspots: [
      { id: 'crow', label: 'Crow', x: 640, y: 300, w: 150, h: 140, standX: 715, kind: 'npc' },
      { id: 'birdbath', label: 'Birdbath', x: 220, y: 400, w: 160, h: 130, standX: 300, kind: 'object' },
      { id: 'gate', label: 'Lighthouse gate', x: 990, y: 190, w: 200, h: 350, standX: 1090, kind: 'nav', to: 'lighthouse', locked: true },
      { id: 'back', label: 'Back to the cottage', x: 20, y: 320, w: 150, h: 220, standX: 95, kind: 'nav', to: 'kitchen' },
    ],
  },
  lighthouse: {
    name: 'The Lighthouse Workshop',
    hotspots: [
      { id: 'gears', label: 'Clockwork gears', x: 500, y: 180, w: 280, h: 260, standX: 640, kind: 'object' },
      { id: 'winder', label: 'Winding keyhole', x: 430, y: 400, w: 120, h: 110, standX: 490, kind: 'object' },
      { id: 'lever', label: 'Lever', x: 1010, y: 330, w: 120, h: 210, standX: 1070, kind: 'object' },
      { id: 'lamp', label: 'The great lamp', x: 560, y: 60, w: 160, h: 120, standX: 640, kind: 'object' },
      { id: 'stairs', label: 'Stairs down', x: 30, y: 320, w: 140, h: 220, standX: 100, kind: 'nav', to: 'garden' },
    ],
  },
};

/** The hotspots of the room the player is in. */
export function hotspotsOf(scene) {
  return SCENES[scene].hotspots;
}

/** The hotspot whose rectangle holds (x, y) in playfield coordinates, or null. */
export function hotspotAt(scene, x, y) {
  for (const spot of SCENES[scene].hotspots) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** The playfield's ground line, where Wren's feet walk. */
export function groundY() {
  return FIELD.y + FIELD.height - 20;
}
