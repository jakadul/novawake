// Paints the sites that are not worlds: derelict hulls, relay beacons, the anomaly's bent light and comets.

import { STAR } from '../config/tuning.js';
import { drawWorld } from './planet-painter.js';

export function drawSite(ctx, site, t) {
  switch (site.kind) {
    case 'derelict': return derelict(ctx, site, t);
    case 'beacon': return beacon(ctx, site, t);
    case 'anomaly': return anomaly(ctx, site, t);
    case 'comet': return comet(ctx, site, t);
    default: return drawWorld(ctx, site, t);
  }
}

function derelict(ctx, s, t) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(0.4 + t * 0.03);
  ctx.fillStyle = s.lost ? '#5a2a22' : '#8d8a93';
  ctx.strokeStyle = '#2b2733';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, -10); ctx.lineTo(30, -16); ctx.lineTo(54, 0); ctx.lineTo(30, 16); ctx.lineTo(-60, 10); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5f5b68';
  ctx.fillRect(-52, -30, 30, 14);
  ctx.fillRect(-46, 18, 22, 12);
  ctx.strokeStyle = '#3b3644';
  ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(-22, -40); ctx.stroke();
  ctx.fillStyle = Math.sin(t * 4) > 0 ? '#ffb04a' : '#5a3a20';
  ctx.beginPath(); ctx.arc(36, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function beacon(ctx, s, t) {
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.5 + i / 3) % 1);
    ctx.strokeStyle = `rgba(120,230,220,${0.6 * (1 - k)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, 30 + k * 160, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#d9d2c4';
  ctx.strokeStyle = '#2b2733';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(s.x, s.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x, s.y - 18); ctx.lineTo(s.x, s.y - 52); ctx.stroke();
  ctx.fillStyle = '#2b8f8a';
  ctx.beginPath(); ctx.arc(s.x, s.y - 54, 6, 0, Math.PI * 2); ctx.fill();
}

function anomaly(ctx, s, t) {
  const g = ctx.createRadialGradient(s.x, s.y, s.r * 0.2, s.x, s.y, s.r * 2.6);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.32, 'rgba(10,4,20,0.95)');
  g.addColorStop(0.42, 'rgba(255,236,200,0.9)');
  g.addColorStop(0.5, 'rgba(160,120,255,0.45)');
  g.addColorStop(1, 'rgba(80,40,160,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,220,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const a = t * (0.6 + i * 0.25) + i * 2;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.r * (1.3 + i * 0.25), s.r * (0.5 + i * 0.12), a, 0, Math.PI * 1.2);
    ctx.stroke();
  }
}

function comet(ctx, s, t) {
  const ax = s.x - STAR.x, ay = s.y - STAR.y;
  const d = Math.hypot(ax, ay) || 1;
  const tx = ax / d, ty = ay / d;
  const tail = ctx.createLinearGradient(s.x, s.y, s.x + tx * 520, s.y + ty * 520);
  tail.addColorStop(0, 'rgba(200,240,255,0.8)');
  tail.addColorStop(1, 'rgba(200,240,255,0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(s.x - ty * 24, s.y + tx * 24);
  ctx.lineTo(s.x + tx * 520 - ty * 90, s.y + ty * 520 + tx * 90);
  ctx.lineTo(s.x + tx * 520 + ty * 90, s.y + ty * 520 - tx * 90);
  ctx.lineTo(s.x + ty * 24, s.y - tx * 24);
  ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,160,200,0.6)';
  ctx.beginPath(); ctx.arc(s.x + 6, s.y + 5, s.r * 0.5, 0, Math.PI * 2); ctx.fill();
}
