// Right side: a small sector map with the front's arc, known sites, the waypoint and the Moth.

import { panel, heading } from './panel-kit.js';
import { SECTOR, STAR } from '../config/tuning.js';
import { TEAL, CORAL, AMBER, INK } from '../config/palette.js';
import { waypointTarget } from '../navigation/waypoint.js';
import { isKeySite } from '../world/site-kinds.js';

export function drawRadar(ctx, G, vw, y) {
  const w = 200, h = 140, x = vw - w - 12;
  panel(ctx, x, y, w, h, { fill: 'rgba(26,20,40,0.92)', edge: '#f1e7d0' });
  heading(ctx, 'Sector · M for chart', x + 10, y + 16, 10, '#d8cdb4');
  const mx = x + 8, my = y + 24, mw = w - 16, mh = h - 32;
  const sx = (wx) => mx + ((wx + 600) / (SECTOR.width + 600)) * mw;
  const sy = (wy) => my + (wy / SECTOR.height) * mh;
  ctx.save();
  ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
  const k = mw / (SECTOR.width + 600);
  ctx.fillStyle = 'rgba(255,110,50,0.35)';
  ctx.beginPath(); ctx.arc(sx(STAR.x), sy(STAR.y), G.nova.radius * k, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(sx(STAR.x), sy(STAR.y), G.nova.radius * k, 0, Math.PI * 2); ctx.stroke();
  for (const s of G.sites) {
    if (!s.revealed) continue;
    ctx.fillStyle = s.lost ? CORAL : s.charted ? TEAL : isKeySite(s) ? AMBER : '#d8cdb4';
    ctx.beginPath(); ctx.arc(sx(s.x), sy(s.y), isKeySite(s) ? 3 : 2.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = AMBER;
  ctx.fillRect(sx(G.gate.x) - 3, sy(G.gate.y) - 3, 6, 6);
  const tg = waypointTarget(G);
  if (tg) {
    ctx.strokeStyle = AMBER;
    ctx.setLineDash([2, 3]);
    ctx.beginPath(); ctx.moveTo(sx(G.ship.x), sy(G.ship.y)); ctx.lineTo(sx(tg.x), sy(tg.y)); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(sx(G.ship.x), sy(G.ship.y), 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  return y + h;
}
