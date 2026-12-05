// The Moth: a cream survey skiff with swept moth wings, eye-spots, two scanner antennae and one hot engine.
// Drawn at a minimum on-screen size so the silhouette stays readable when the camera pulls back.

import { CORAL, PAPER, INK, TEAL } from '../config/palette.js';

export function drawShip(ctx, ship, cam, t) {
  const k = Math.max(1.2, 0.8 / cam.zoom);
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.scale(k, k);
  if (ship.thrusting || ship.retro) flame(ctx, t, ship.retro ? 0.5 : 1);
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) wing(ctx, side);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.ellipse(4, -1.5, 16, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(22, side * 2);
    ctx.quadraticCurveTo(36, side * 4, 40, side * 13);
    ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.beginPath(); ctx.arc(40, side * 13, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(-26, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  if (ship.flash > 0) {
    ctx.globalAlpha = ship.flash;
    ctx.fillStyle = CORAL;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function wing(ctx, side) {
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(8, side * 3);
  ctx.bezierCurveTo(-2, side * 22, -20, side * 34, -30, side * 26);
  ctx.bezierCurveTo(-36, side * 18, -24, side * 8, -14, side * 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(-27, side * 25);
  ctx.bezierCurveTo(-33, side * 18, -24, side * 10, -16, side * 6);
  ctx.lineTo(-14, side * 9);
  ctx.bezierCurveTo(-22, side * 13, -26, side * 19, -22, side * 25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.arc(-10, side * 15, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-10, side * 15, 1.8, 0, Math.PI * 2); ctx.fill();
}

function flame(ctx, t, power) {
  const len = (26 + Math.sin(t * 40) * 5) * power;
  const g = ctx.createLinearGradient(-26, 0, -26 - len, 0);
  g.addColorStop(0, 'rgba(255,245,210,0.95)');
  g.addColorStop(0.4, 'rgba(255,170,70,0.8)');
  g.addColorStop(1, 'rgba(224,86,59,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-24, -5);
  ctx.lineTo(-26 - len, 0);
  ctx.lineTo(-24, 5);
  ctx.closePath();
  ctx.fill();
}

export function drawTrail(ctx, ship, cam) {
  const tr = ship.trail;
  if (tr.length < 2) return;
  ctx.lineWidth = 2.5 / cam.zoom;
  for (let i = 1; i < tr.length; i++) {
    ctx.strokeStyle = `rgba(255,190,120,${(i / tr.length) * 0.5})`;
    ctx.beginPath();
    ctx.moveTo(tr[i - 1].x, tr[i - 1].y);
    ctx.lineTo(tr[i].x, tr[i].y);
    ctx.stroke();
  }
}
