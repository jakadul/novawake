// The scan pulse ring and the contacts it answers with: a tag on each site naming it, its kind,
// its distance and what it may hold.

import { SCAN } from '../config/tuning.js';
import { kindOf } from '../world/site-kinds.js';
import { fmtDist } from '../core/vec.js';
import { font, SANS } from '../config/fonts.js';
import { TEAL, PAPER, INK } from '../config/palette.js';

export function drawScanPulse(ctx, G, cam) {
  const s = G.scan;
  if (!s.active) return;
  const k = s.r / s.range;
  ctx.strokeStyle = `rgba(110,225,215,${0.9 * (1 - k * 0.7)})`;
  ctx.lineWidth = 5 / cam.zoom;
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = `rgba(110,225,215,${0.25 * (1 - k)})`;
  ctx.lineWidth = 40 / cam.zoom;
  ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0, s.r - 30 / cam.zoom), 0, Math.PI * 2); ctx.stroke();
}

export function drawEchoes(ctx, G, cam, echoes) {
  const z = 1 / cam.zoom;
  for (const e of echoes) {
    const site = G.sites[e.siteId];
    if (!site || site.lost) continue;
    const age = G.t - e.born;
    const a = Math.min(1, age * 4) * Math.min(1, (SCAN.labelSeconds - age) * 1.5);
    if (a <= 0) continue;
    const d = Math.hypot(site.x - G.ship.x, site.y - G.ship.y);
    const lines = [site.name.toUpperCase(), `${kindOf(site).label} · ${fmtDist(d)}`, site.charted ? 'CHARTED ✓' : kindOf(site).scanHint];
    const x = site.x + site.r + 40 * z;
    const y = site.y - site.r - 50 * z;
    ctx.globalAlpha = a;
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 2 * z;
    ctx.beginPath(); ctx.moveTo(site.x + site.r * 0.7, site.y - site.r * 0.7); ctx.lineTo(x, y + 40 * z); ctx.stroke();
    ctx.font = font(13 * z, SANS, 'bold');
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20 * z;
    ctx.fillStyle = 'rgba(241,231,208,0.94)';
    ctx.fillRect(x, y - 4 * z, w, 60 * z);
    ctx.fillStyle = TEAL;
    ctx.fillRect(x, y - 4 * z, 4 * z, 60 * z);
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText(lines[0], x + 11 * z, y + 12 * z);
    ctx.font = font(12 * z, SANS);
    ctx.fillText(lines[1], x + 11 * z, y + 30 * z);
    ctx.fillStyle = TEAL;
    ctx.font = font(12 * z, SANS, 'bold');
    ctx.fillText(lines[2], x + 11 * z, y + 47 * z);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = PAPER;
}
