// Draws predicted arcs: the free drift as a pale dotted line, the plotted burn as a bold coral arc with
// ghost ships every four seconds, and a stamp where the arc ends — ORBIT, IMPACT, NOVA FRONT or GATE.

import { PLAN, DRIFT, CORAL, TEAL, AMBER } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';

export function drawDriftPath(ctx, path, cam) {
  if (!path) return;
  ctx.save();
  ctx.setLineDash([6 / cam.zoom, 10 / cam.zoom]);
  ctx.strokeStyle = 'rgba(241,231,208,0.45)';
  ctx.lineWidth = 2.2 / cam.zoom;
  stroke(ctx, path.points);
  ctx.restore();
  endStamp(ctx, path, cam, DRIFT, false);
}

export function drawPlanPath(ctx, path, cam, t) {
  if (!path) return;
  ctx.save();
  ctx.shadowColor = PLAN;
  ctx.shadowBlur = 12;
  ctx.setLineDash([18 / cam.zoom, 8 / cam.zoom]);
  ctx.lineDashOffset = -t * 60 / cam.zoom;
  ctx.strokeStyle = PLAN;
  ctx.lineWidth = 4 / cam.zoom;
  stroke(ctx, path.points);
  ctx.restore();
  ctx.font = font(13 / cam.zoom, SANS, 'bold');
  ctx.textAlign = 'center';
  for (const m of path.markers) {
    ctx.strokeStyle = 'rgba(255,122,82,0.85)';
    ctx.lineWidth = 2 / cam.zoom;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 9 / cam.zoom, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd9c8';
    ctx.fillText(`+${m.sec}s`, m.x, m.y - 15 / cam.zoom);
  }
  if (path.rockAt) {
    ctx.fillStyle = AMBER;
    ctx.font = font(15 / cam.zoom, SANS, 'bold');
    ctx.fillText('⚠ ROCKS', path.rockAt.x, path.rockAt.y + 26 / cam.zoom);
  }
  endStamp(ctx, path, cam, PLAN, true);
}

function stroke(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

const STAMPS = {
  orbit: (e) => [`ORBIT ✓ ${e.site.name}`, TEAL],
  impact: (e) => [`IMPACT ✕ ${e.site.name}`, CORAL],
  nova: () => ['INTO THE FRONT ✕', CORAL],
  gate: () => ['FAR GATE ✓', AMBER],
};

function endStamp(ctx, path, cam, color, bold) {
  const e = path.end;
  if (!STAMPS[e.kind]) return;
  const [text, tone] = STAMPS[e.kind](e);
  const s = 1 / cam.zoom;
  ctx.font = font((bold ? 15 : 12) * s, SANS, 'bold');
  const w = ctx.measureText(text).width + 16 * s;
  // Set the stamp on the far side of the arc's end from the world it ends at, clear of its name plate.
  let x = e.x + 18 * s, y = e.y - 30 * s;
  if (e.site) {
    const dx = e.x - e.site.x, dy = e.y - e.site.y, d = Math.hypot(dx, dy) || 1;
    x = dx >= 0 ? e.x + 16 * s : e.x - w - 16 * s;
    y = dx >= 0 ? e.y + (dy / d) * 26 * s - 12 * s : e.y - 46 * s;
  }
  ctx.fillStyle = bold ? tone : 'rgba(35,28,44,0.75)';
  ctx.globalAlpha = bold ? 0.95 : 0.8;
  ctx.fillRect(x, y, w, 24 * s);
  ctx.globalAlpha = 1;
  ctx.fillStyle = bold ? '#fff8ec' : color;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 8 * s, y + 17 * s);
  ctx.strokeStyle = tone;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(e.x, e.y, 7 * s, 0, Math.PI * 2);
  ctx.stroke();
}
