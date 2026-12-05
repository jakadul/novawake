// Top centre: the race. A strip of the sector from Halcyon to the Far Gate shows the front, the Moth
// and the gate; a big clock counts down to the moment the front swallows the gate.

import { panel, heading, label } from './panel-kit.js';
import { CORAL, INK, AMBER, TEAL } from '../config/palette.js';
import { font, MONO } from '../config/fonts.js';
import { STAR } from '../config/tuning.js';
import { stageAt, secondsUntilFront } from '../nova/nova-clock.js';
import { fmtClock, fmtDist } from '../core/vec.js';

export function drawNovaClock(ctx, G, vw) {
  const w = 360, h = 92;
  const x = vw / 2 - w / 2, y = 10;
  panel(ctx, x, y, w, h, { fill: G.nova.flash > 0 ? 'rgba(255,214,190,0.96)' : undefined });
  const st = stageAt(G.t);
  heading(ctx, `Halcyon · ${st.name}`, x + 14, y + 18, 10.5, CORAL);
  const gateIn = secondsUntilFront(G.gate.x, G.gate.y, G.t);
  ctx.fillStyle = gateIn < 60 ? CORAL : INK;
  ctx.font = font(30, MONO, 'bold');
  ctx.textAlign = 'right';
  ctx.fillText(fmtClock(gateIn), x + w - 14, y + 36);
  label(ctx, 'GATE FALLS IN', x + w - 98, y + 30, 10, '#6c6378', 'right', 'bold');

  const tx = x + 14, tw = w - 28, ty = y + 56;
  const gateD = Math.hypot(G.gate.x - STAR.x, G.gate.y - STAR.y);
  const toX = (d) => tx + Math.max(0, Math.min(1, d / gateD)) * tw;
  ctx.fillStyle = 'rgba(35,28,44,0.12)';
  ctx.fillRect(tx, ty - 3, tw, 6);
  const fx = toX(G.nova.radius);
  const grad = ctx.createLinearGradient(tx, 0, fx, 0);
  grad.addColorStop(0, 'rgba(200,52,42,0.85)');
  grad.addColorStop(1, 'rgba(255,170,80,0.95)');
  ctx.fillStyle = grad;
  ctx.fillRect(tx, ty - 3, fx - tx, 6);
  for (const s of G.sites) {
    if (!s.revealed) continue;
    const sx = toX(Math.hypot(s.x - STAR.x, s.y - STAR.y));
    ctx.fillStyle = s.lost ? 'rgba(200,52,42,0.7)' : s.charted ? TEAL : 'rgba(35,28,44,0.45)';
    ctx.fillRect(sx - 1, ty - 7, 2, 14);
  }
  const shipD = Math.hypot(G.ship.x - STAR.x, G.ship.y - STAR.y);
  const sx = toX(shipD);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.moveTo(sx, ty - 5); ctx.lineTo(sx - 6, ty - 15); ctx.lineTo(sx + 6, ty - 15); ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.beginPath(); ctx.arc(tx + tw, ty, 6, 0, Math.PI * 2); ctx.fill();
  const gap = shipD - G.nova.radius;
  const youIn = secondsUntilFront(G.ship.x, G.ship.y, G.t);
  label(ctx, gap > 0 ? `front ${fmtDist(gap)} behind you · reaches you in ${fmtClock(youIn)}` : 'INSIDE THE FRONT — HULL BURNING', tx, ty + 24, 11, gap < 900 ? CORAL : INK, 'left', 'bold');
  label(ctx, 'GATE', tx + tw, ty + 24, 10, AMBER, 'right', 'bold');
}
