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
  for (let i = 0; i < 110; i++) {
    const x = rng.range(0, c.width), y = rng.range(0, c.height);
    const r = rng.range(50, 280);
    const hue = i < 24 ? hues[3] : rng.pick(hues);
    const a = rng.range(0.07, 0.2);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, hue + a + ')');
    grad.addColorStop(1, hue + '0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Dense star clusters and a few dust lanes so empty space still reads as a place.
  for (let k = 0; k < 14; k++) {
    const cx = rng.range(0, c.width), cy = rng.range(0, c.height), spread = rng.range(20, 70);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(255,${rng.int(220, 250)},${rng.int(200, 255)},${rng.range(0.3, 0.9)})`;
      g.fillRect(cx + rng.range(-spread, spread) * rng.next(), cy + rng.range(-spread, spread) * rng.next(), 1, 1);
    }
  }
  for (let k = 0; k < 6; k++) {
    g.strokeStyle = `rgba(8,4,18,${rng.range(0.25, 0.45)})`;
    g.lineWidth = rng.range(10, 30);
    g.beginPath();
    let x = rng.range(0, c.width), y = rng.range(0, c.height);
    g.moveTo(x, y);
    for (let i = 0; i < 4; i++) { x += rng.range(-160, 160); y += rng.range(-90, 90); g.lineTo(x, y); }
    g.stroke();
  }
  cache = { canvas: c, seed };
}

export function drawNebula(ctx, seed) {
  if (!cache || cache.seed !== seed) paint(seed);
  ctx.drawImage(cache.canvas, -4000, -2000, cache.canvas.width * SCALE, cache.canvas.height * SCALE);
}
