// The nova front: a wall of white-hot light rolling outward from Halcyon, scorched space behind it,
// embers along its edge, and a dashed line where it will be in thirty seconds.

import { STAR } from '../config/tuning.js';
import { frontRadiusAt } from '../nova/nova-clock.js';
import { font, SANS } from '../config/fonts.js';

export function drawShockfront(ctx, G, cam) {
  const R = G.nova.radius;
  const g = ctx.createRadialGradient(STAR.x, STAR.y, Math.max(0, R - 900), STAR.x, STAR.y, R + 160);
  g.addColorStop(0, 'rgba(90,14,24,0.30)');
  g.addColorStop(0.72, 'rgba(210,60,40,0.42)');
  g.addColorStop(0.86, 'rgba(255,150,60,0.70)');
  g.addColorStop(0.9, 'rgba(255,244,214,0.98)');
  g.addColorStop(0.93, 'rgba(255,190,110,0.55)');
  g.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, R + 160, 0, Math.PI * 2);
  ctx.fill();

  const t = G.t;
  const edge = R + 160 * 0.9 - 16;
  const ca = Math.atan2(cam.y - STAR.y, cam.x - STAR.x);
  for (let i = 0; i < 70; i++) {
    const a = ca + ((i * 0.6180339) % 1 - 0.5) * 0.7;
    const wob = Math.sin(t * 3 + i * 1.7) * 40 + ((t * 60 + i * 37) % 140);
    ctx.fillStyle = i % 3 ? 'rgba(255,210,140,0.7)' : 'rgba(255,250,230,0.9)';
    const x = STAR.x + Math.cos(a) * (edge + wob);
    const y = STAR.y + Math.sin(a) * (edge + wob);
    ctx.fillRect(x, y, 7, 7);
  }

  const future = frontRadiusAt(G.t + 30) + 160 * 0.9 - 16;
  ctx.save();
  ctx.setLineDash([28, 22]);
  ctx.strokeStyle = 'rgba(255,170,110,0.55)';
  ctx.lineWidth = 4 / cam.zoom;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, future, ca - 0.35, ca + 0.35);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,190,140,0.9)';
  ctx.font = font(15 / cam.zoom, SANS, 'bold');
  ctx.textAlign = 'center';
  const la = Math.atan2(G.ship.y + 160 / cam.zoom - STAR.y, G.ship.x - STAR.x);
  const lx = STAR.x + Math.cos(la) * (future + 70 / cam.zoom);
  const ly = STAR.y + Math.sin(la) * (future + 70 / cam.zoom);
  ctx.fillText('FRONT IN 0:30', lx, ly);
}
