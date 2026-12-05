// Stagecraft for the screenshot scenes: jump the clock, survey a world, chart everything a pilot racing
// the front would have reached, place the Moth, fire a scan and pick the plotted arc that bends the most.

import { moveSites } from '../world/site-motion.js';
import { applyDiscovery } from '../discovery/apply-discovery.js';
import { updateShockfront } from '../nova/shockfront-effects.js';
import { frontRadiusAt } from '../nova/nova-clock.js';
import { triggerScan, updateScan } from '../scan/scan-pulse.js';
import { updatePlan } from '../navigation/burn-planner.js';
import { predictPath } from '../navigation/trajectory-predictor.js';
import { waypointTarget } from '../navigation/waypoint.js';
import { fitUpgrade } from '../ship/ship-upgrades.js';
import { addLog } from '../discovery/captains-log.js';
import { STAR } from '../config/tuning.js';

export function advanceTo(G, t) {
  G.t = t;
  moveSites(G.sites, t);
  updateShockfront(G, 0);
}

export function surveyAt(G, site, t) {
  advanceTo(G, t);
  G.ship.x = site.x - site.r * 2;
  G.ship.y = site.y;
  applyDiscovery(G, site);
  if (G.pendingUpgrade) {
    const u = fitUpgrade(G, G.pendingUpgrade[0]);
    addLog(G, 'upgrade', `Refit: ${u.name} — ${u.text.toLowerCase()}.`);
    G.pendingUpgrade = null;
  }
  G.card = null;
}

export function timeFrontAt(dist) {
  let lo = 0, hi = 2000;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (frontRadiusAt(m) < dist) lo = m; else hi = m; }
  return lo;
}

// Charts every site behind x over [t0, t1], each one before the front reaches it, in the order a pilot
// racing the front would take them.
export function chartBehind(G, x, t0, t1, skip = new Set()) {
  const list = G.sites.filter((s) => s.x0 < x && !s.rail && !skip.has(s.id) && s.kind !== 'comet');
  const plan = list.map((s, i) => {
    const deadline = timeFrontAt(Math.hypot(s.x0 - STAR.x, s.y0 - STAR.y) - s.r) - 20;
    const spread = t0 + ((t1 - t0) * (i + 1)) / list.length;
    return { s, t: Math.min(spread, deadline), deadline };
  }).sort((a, b) => a.t - b.t);
  let last = 0;
  const done = [];
  for (const p of plan) {
    const t = Math.max(p.t, last + 4);
    if (t > p.deadline || t > t1) continue;
    surveyAt(G, p.s, t);
    last = t;
    done.push(p.s);
  }
  return done;
}

export function placeShip(G, x, y, vx, vy) {
  const s = G.ship;
  s.x = x; s.y = y; s.vx = vx; s.vy = vy; s.orbit = null;
  s.angle = Math.atan2(vy, vx);
  s.flash = 0;
  s.trail = [];
  for (let i = 40; i > 0; i--) s.trail.push({ x: x - vx * i * 0.12 + Math.sin(i * 0.2) * 30, y: y - vy * i * 0.12 });
}

export function scanNow(G, seconds) {
  G.scan.cool = 0;
  triggerScan(G);
  for (let i = 0; i < Math.round(seconds * 60); i++) { G.t += 1 / 60; updateScan(G, 1 / 60); }
}

export function bestPlan(G, cam, input, prefer) {
  let best = null;
  for (let a = -Math.PI; a < Math.PI; a += Math.PI / 36) {
    for (let r = 60; r <= 300; r += 20) {
      const sx = (G.ship.x - cam.x) * cam.zoom + cam.w / 2 + Math.cos(a) * r;
      const sy = (G.ship.y - cam.y) * cam.zoom + cam.h / 2 + Math.sin(a) * r;
      updatePlan(G, { plotting: true, mouseX: sx, mouseY: sy }, cam);
      const p = G.plan.path;
      if (!p || p.end.kind !== 'orbit') continue;
      // Prefer arcs that visibly bend in the world's pull: total turn of the path, in radians.
      const n = p.points.length;
      const a0 = Math.atan2(p.points[2].y - p.points[0].y, p.points[2].x - p.points[0].x);
      const a1 = Math.atan2(p.points[n - 1].y - p.points[n - 3].y, p.points[n - 1].x - p.points[n - 3].x);
      const bend = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)));
      const score = n * (prefer(p.end.site) ? 2 : 1) * (0.4 + bend) - G.plan.cost * 2;
      if (!best || score > best.score) best = { score, sx, sy, site: p.end.site };
    }
  }
  return best;
}

export function surveyAtOrbit(G, site) {
  applyDiscovery(G, site);
  G.drift = predictPath(G, G.ship.x, G.ship.y, G.ship.vx, G.ship.vy, { target: waypointTarget(G) });
}
