// Three layers of stars drifting at different depths behind the sector, plus the violet void gradient.

import { makeRng } from '../core/rng.js';
import { VOID_TOP, VOID_BOTTOM } from '../config/palette.js';

const TILE = 1024;
let layers = null;

function build(seed) {
  const rng = makeRng(seed ^ 0x5151);
  layers = [0.08, 0.18, 0.34].map((depth, i) => ({
    depth,
    stars: Array.from({ length: 150 - i * 30 }, () => ({
      x: rng.range(0, TILE), y: rng.range(0, TILE),
      r: rng.range(0.4, 1.1) + i * 0.35,
      a: rng.range(0.35, 1),
      tint: rng.pick(['#ffffff', '#ffe9c4', '#cfe3ff', '#ffd1d9']),
      tw: rng.range(0, 6.28),
    })),
  }));
}

export function drawVoid(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, VOID_TOP);
  g.addColorStop(1, VOID_BOTTOM);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawStarfield(ctx, cam, t, seed) {
  if (!layers) build(seed);
  for (const layer of layers) {
    const ox = -((cam.x * layer.depth) % TILE + TILE) % TILE;
    const oy = -((cam.y * layer.depth) % TILE + TILE) % TILE;
    for (let tx = ox; tx < cam.w; tx += TILE) {
      for (let ty = oy; ty < cam.h; ty += TILE) {
        for (const s of layer.stars) {
          const x = tx + s.x, y = ty + s.y;
          if (x < -2 || y < -2 || x > cam.w + 2 || y > cam.h + 2) continue;
          ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(t * 1.7 + s.tw));
          ctx.fillStyle = s.tint;
          ctx.fillRect(x, y, s.r, s.r);
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}
