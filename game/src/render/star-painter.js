// Halcyon, the dying star: a swollen red-orange sun whose corona pulses harder at every stage.

import { STAR } from '../config/tuning.js';

export function drawStar(ctx, nova, t) {
  const pulse = 1 + 0.03 * Math.sin(t * 2.1) + nova.stage * 0.04 + nova.flash * 0.08;
  const R = STAR.radius * pulse;
  const corona = ctx.createRadialGradient(STAR.x, STAR.y, R * 0.6, STAR.x, STAR.y, R * 2.1);
  corona.addColorStop(0, 'rgba(255,200,120,0.85)');
  corona.addColorStop(0.35, 'rgba(255,120,60,0.35)');
  corona.addColorStop(1, 'rgba(200,40,40,0)');
  ctx.fillStyle = corona;
  ctx.beginPath(); ctx.arc(STAR.x, STAR.y, R * 2.1, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(STAR.x + R * 0.2, STAR.y - R * 0.2, R * 0.1, STAR.x, STAR.y, R);
  body.addColorStop(0, '#fff4da');
  body.addColorStop(0.45, '#ffb455');
  body.addColorStop(0.85, '#e5512f');
  body.addColorStop(1, '#9e2424');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(STAR.x, STAR.y, R, 0, Math.PI * 2); ctx.fill();
}
