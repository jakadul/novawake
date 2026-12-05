// Belt rocks: lumpy grey-brown polygons, only the ones near the camera are drawn.

import { onScreen } from './camera.js';

export function drawRocks(ctx, belts, cam, t) {
  for (const b of belts) {
    for (const r of b.rocks) {
      if (!onScreen(cam, r.x, r.y, 60)) continue;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(t * r.spin * 0.3);
      ctx.fillStyle = '#6d6058';
      ctx.strokeStyle = '#2a2230';
      ctx.lineWidth = 2;
      ctx.beginPath();
      r.shape.forEach((m, i) => {
        const a = (i / r.shape.length) * Math.PI * 2;
        const x = Math.cos(a) * r.size * m, y = Math.sin(a) * r.size * m;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,180,0.18)';
      ctx.beginPath(); ctx.arc(-r.size * 0.25, -r.size * 0.25, r.size * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}
