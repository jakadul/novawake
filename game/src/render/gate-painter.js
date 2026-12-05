// The Far Gate: a broken ring of old machinery with one lamp per key. It stays dark until every key
// is turned, then fills with a slow swirl of light you can fly into.

import { GATE } from '../config/tuning.js';
import { font, SERIF } from '../config/fonts.js';

export function drawGate(ctx, G, cam) {
  const g = G.gate;
  const open = G.keys >= GATE.keysNeeded;
  const t = G.t;
  if (open) {
    const sw = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
    sw.addColorStop(0, 'rgba(255,250,230,0.95)');
    sw.addColorStop(0.5, 'rgba(120,220,210,0.55)');
    sw.addColorStop(1, 'rgba(60,40,140,0.1)');
    ctx.fillStyle = sw;
    ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2 + t * 0.05;
    ctx.strokeStyle = i % 4 === 0 ? '#d8cdb4' : '#8f8698';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r + 20, a0 + 0.04, a0 + Math.PI / 6 - 0.04);
    ctx.stroke();
  }
  for (let k = 0; k < GATE.keysNeeded; k++) {
    const a = -Math.PI / 2 + (k - 1) * 0.5;
    const lit = k < G.keys;
    ctx.fillStyle = lit ? '#ffcf6a' : '#3a3344';
    ctx.shadowColor = '#ffcf6a';
    ctx.shadowBlur = lit ? 30 : 0;
    ctx.beginPath();
    ctx.arc(g.x + Math.cos(a) * (g.r + 20), g.y + Math.sin(a) * (g.r + 20), 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f1e7d0';
  ctx.textAlign = 'center';
  ctx.font = font(26 / Math.max(cam.zoom, 0.3), SERIF, 'bold');
  ctx.fillText('FAR GATE', g.x, g.y + g.r + 70 / Math.max(cam.zoom, 0.3));
}
