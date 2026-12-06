// Draws the sector in layers: void and stars, nebula, the dying star, belts, sites, the Far Gate,
// the nova front over everything it has swallowed, then paths, scans, particles and the Moth on top.

import { applyWorldTransform, onScreen } from './camera.js';
import { drawVoid, drawStarfield } from './starfield.js';
import { drawNebula } from './nebula.js';
import { drawStar } from './star-painter.js';
import { drawShockfront } from './shockfront-painter.js';
import { drawRocks } from './asteroid-painter.js';
import { drawSite } from './site-painter.js';
import { drawGate } from './gate-painter.js';
import { drawSiteLabels, drawFloaters } from './site-labels.js';
import { drawShip, drawTrail } from './ship-painter.js';
import { drawDriftPath, drawPlanPath } from './trajectory-painter.js';
import { drawScanPulse, drawEchoes } from './scan-painter.js';
import { drawParticles } from './particles.js';
import { liveEchoes } from '../scan/scan-pulse.js';
import { waypointTarget } from '../navigation/waypoint.js';
import { orbitedSite } from '../ship/orbit-lock.js';
import { AMBER, TEAL } from '../config/palette.js';
import { drawSurveyLens, lensSite } from './survey-lens.js';

export function renderWorld(ctx, G, cam, dpr) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawVoid(ctx, cam.w, cam.h);
  drawStarfield(ctx, cam, G.t, G.seed);
  applyWorldTransform(ctx, cam, dpr);
  drawNebula(ctx, G.seed);
  drawStar(ctx, G.nova, G.t);
  drawRocks(ctx, G.belts, cam, G.t);
  for (const s of G.sites) if (onScreen(cam, s.x, s.y, s.r * 2.6 + 600)) drawSite(ctx, s, G.t);
  drawGate(ctx, G, cam);
  drawShockfront(ctx, G, cam);
  if (lensSite(G)) drawSurveyLens(ctx, G, cam); else drawOrbitAndSurvey(ctx, G, cam);
  drawWaypointLine(ctx, G, cam);
  drawSiteLabels(ctx, G, cam);
  drawTrail(ctx, G.ship, cam);
  if (!G.plan.active) drawDriftPath(ctx, G.drift, cam);
  drawPlanPath(ctx, G.plan.path, cam, G.t);
  drawScanPulse(ctx, G, cam);
  drawEchoes(ctx, G, cam, liveEchoes(G));
  drawParticles(ctx, G);
  drawShip(ctx, G.ship, cam, G.t);
  drawFloaters(ctx, G, cam);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawOrbitAndSurvey(ctx, G, cam) {
  const site = orbitedSite(G);
  if (!site) return;
  const o = G.ship.orbit;
  ctx.strokeStyle = 'rgba(80,200,190,0.35)';
  ctx.lineWidth = 2 / cam.zoom;
  ctx.beginPath(); ctx.arc(site.x, site.y, o.radius, 0, Math.PI * 2); ctx.stroke();
  if (G.survey.progress > 0) {
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 8 / cam.zoom;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r + 34 / cam.zoom, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * G.survey.progress);
    ctx.stroke();
  }
}

function drawWaypointLine(ctx, G, cam) {
  const tg = waypointTarget(G);
  if (!tg) return;
  ctx.save();
  ctx.setLineDash([4 / cam.zoom, 14 / cam.zoom]);
  ctx.strokeStyle = 'rgba(233,162,59,0.55)';
  ctx.lineWidth = 2 / cam.zoom;
  ctx.beginPath(); ctx.moveTo(G.ship.x, G.ship.y); ctx.lineTo(tg.x, tg.y); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3 / cam.zoom;
  ctx.beginPath(); ctx.arc(tg.x, tg.y, (tg.r || 40) + 46 / cam.zoom, 0, Math.PI * 2); ctx.stroke();
}
