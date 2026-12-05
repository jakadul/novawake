// Orbit capture: arrive slow enough near a world and the Moth settles into a circular orbit around it,
// where it can be surveyed. Small artificial sites (wrecks, beacons, comets) are held by station-keeping.

import { ORBIT } from '../config/tuning.js';
import { clamp } from '../core/vec.js';
import { siteVelAt } from '../world/site-motion.js';

export function captureRule(site) {
  if (site.mu > 0) return { reach: site.r * ORBIT.captureFactor, speed: ORBIT.captureSpeed };
  return { reach: site.r * 6 + 60, speed: 110 };
}

export function orbitFor(site, dist) {
  if (site.mu > 0) {
    const radius = clamp(dist, site.r * ORBIT.minFactor, site.r * ORBIT.maxFactor);
    return { radius, speed: Math.sqrt(site.mu / radius) };
  }
  return { radius: site.r * 3 + 40, speed: 36 };
}

export function tryCapture(G) {
  const ship = G.ship;
  if (ship.orbit || ship.thrusting || G.flags.noCaptureUntil > G.t) return null;
  for (const s of G.sites) {
    if (s.lost) continue;
    const dx = ship.x - s.x;
    const dy = ship.y - s.y;
    const dist = Math.hypot(dx, dy);
    const rule = captureRule(s);
    if (dist > rule.reach) continue;
    const sv = siteVelAt(s, G.t);
    const rel = Math.hypot(ship.vx - sv.x, ship.vy - sv.y);
    if (rel > rule.speed) continue;
    const dir = dx * (ship.vy - sv.y) - dy * (ship.vx - sv.x) >= 0 ? 1 : -1;
    const o = orbitFor(s, dist);
    ship.orbit = { siteId: s.id, radius: o.radius, speed: o.speed, angle: Math.atan2(dy, dx), dir };
    return s;
  }
  return null;
}

export function followOrbit(G, dt) {
  const ship = G.ship;
  const o = ship.orbit;
  const s = G.sites[o.siteId];
  if (!s || s.lost) { ship.orbit = null; return; }
  o.angle += (o.speed / o.radius) * o.dir * dt;
  const sv = siteVelAt(s, G.t);
  ship.x = s.x + Math.cos(o.angle) * o.radius;
  ship.y = s.y + Math.sin(o.angle) * o.radius;
  const tx = -Math.sin(o.angle) * o.dir;
  const ty = Math.cos(o.angle) * o.dir;
  ship.vx = sv.x + tx * o.speed;
  ship.vy = sv.y + ty * o.speed;
}

export function leaveOrbit(G) {
  G.ship.orbit = null;
  G.flags.noCaptureUntil = G.t + 2.5;
  G.survey.progress = 0;
}

export function orbitedSite(G) {
  return G.ship.orbit ? G.sites[G.ship.orbit.siteId] : null;
}
