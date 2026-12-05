// Soft nebula clouds painted once per sector onto an offscreen canvas and laid over the void.

import { makeRng } from '../core/rng.js';
import { SECTOR } from '../config/tuning.js';

const SCALE = 8;
let cache = null;

function paint(seed) {
  const rng = makeRng(seed ^ 0xbeef);
  const c = document.createElement('canvas');
  c.width = Math.ceil((SECTOR.width + 6000) / SCALE);
  c.height = Math.ceil((SECTOR.height + 4000) / SCALE);
  const g = c.getContext('2d');
  const hues = ['rgba(214,84,120,', 'rgba(96,70,180,', 'rgba(40,140,150,', 'rgba(230,140,70,'];
  for (let i = 0; i < 70; i++) {
    const x = rng.range(0, c.width), y = rng.range(0, c.height);
    const r = rng.range(60, 260);
    const hue = i < 18 ? hues[3] : rng.pick(hues);
    const a = rng.range(0.04, 0.13);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hue + a + ')');
    grad.addColorStop(1, hue + '0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  cache = { canvas: c, seed };
}

export function drawNebula(ctx, seed) {
  if (!cache || cache.seed !== seed) paint(seed);
  ctx.drawImage(cache.canvas, -4000, -2000, cache.canvas.width * SCALE, cache.canvas.height * SCALE);
}
