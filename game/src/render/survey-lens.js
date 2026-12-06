// The survey lens: while E is held in orbit the camera closes in on the world below, a scan line sweeps
// its face, a lat-long grid settles over it and finds light up one by one as the survey reaches them.

import { orbitedSite } from '../ship/orbit-lock.js';
import { makeRng } from '../core/rng.js';
import { READING_STEPS } from '../discovery/survey-readings.js';

export function lensSite(G) {
  const site = orbitedSite(G);
  return site && !site.charted && G.survey.progress > 0.03 ? site : null;
}

// Where the camera wants to be while surveying: the world large and a little left, room for the card,
// and never so close that the Moth's orbit leaves the frame.
export function lensView(site, cam, orbitRadius = site.r * 1.7) {
  const base = Math.min(cam.w / 1024, cam.h / 640);
  const zoom = Math.min(2.6 * base, Math.max(0.3 * base, Math.min((190 * base) / site.r, (265 * base) / orbitRadius)));
  return { x: site.x + (150 * base) / zoom, y: site.y + (10 * base) / zoom, zoom };
}

export function drawSurveyLens(ctx, G, cam) {
  const site = lensSite(G);
  if (!site) return;
  const p = G.survey.progress, r = site.r, px = 1 / cam.zoom;
  ctx.save();
  ctx.beginPath(); ctx.arc(site.x, site.y, r, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = `rgba(120,230,215,${0.12 + 0.2 * p})`;
  ctx.lineWidth = 1.2 * px;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(site.x, site.y + (i * r) / 4, r * Math.sqrt(1 - (i / 4) ** 2), r * 0.08, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(site.x, site.y, Math.abs(i * r) / 3, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // The sweep: a bright band crossing the face, with a soft wake behind it.
  const sx = site.x - r + 2 * r * ((G.t * 0.45) % 1);
  const g = ctx.createLinearGradient(sx - r * 0.5, 0, sx, 0);
  g.addColorStop(0, 'rgba(120,230,215,0)');
  g.addColorStop(1, 'rgba(120,230,215,0.32)');
  ctx.fillStyle = g;
  ctx.fillRect(sx - r * 0.5, site.y - r, r * 0.5, r * 2);
  ctx.fillStyle = 'rgba(200,255,245,0.85)';
  ctx.fillRect(sx - 1.5 * px, site.y - r, 3 * px, r * 2);
  ctx.restore();

  // Finds: one marker per reading, lit once the survey has reached it.
  const rng = makeRng(site.look ^ 0x51);
  ['SURFACE', 'AIR', 'BELOW'].forEach((name, i) => {
    const a = rng.range(0, Math.PI * 2), d = rng.range(0.25, 0.7) * r;
    const mx = site.x + Math.cos(a) * d, my = site.y + Math.sin(a) * d;
    const on = p >= READING_STEPS[i];
    ctx.strokeStyle = on ? '#fff3c4' : 'rgba(255,243,196,0.3)';
    ctx.lineWidth = 2 * px;
    ctx.beginPath(); ctx.arc(mx, my, 9 * px, 0, Math.PI * 2); ctx.stroke();
    if (on) {
      ctx.beginPath(); ctx.moveTo(mx + 9 * px, my - 9 * px); ctx.lineTo(mx + 30 * px, my - 30 * px); ctx.lineTo(mx + 70 * px, my - 30 * px); ctx.stroke();
      ctx.fillStyle = '#fff3c4';
      ctx.font = `bold ${11 * px}px system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(name, mx + 34 * px, my - 35 * px);
    }
  });

  // The progress ring, ticked at each reading.
  const rr = r + 26 * px;
  ctx.strokeStyle = 'rgba(80,200,190,0.25)';
  ctx.lineWidth = 8 * px;
  ctx.beginPath(); ctx.arc(site.x, site.y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#5fd6c8';
  ctx.beginPath(); ctx.arc(site.x, site.y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  for (const s of READING_STEPS.concat([0.9])) {
    const a = -Math.PI / 2 + Math.PI * 2 * s;
    ctx.beginPath(); ctx.arc(site.x + Math.cos(a) * rr, site.y + Math.sin(a) * rr, 4 * px, 0, Math.PI * 2); ctx.fill();
  }
}
