// Flies the Moth forward in time without moving it: the same gravity, the same moons on their rails,
// the same nova front. Returns the arc, a ghost marker every few seconds, and how the arc ends —
// in an orbit, on a surface, inside the front, through the gate, or still drifting.

import { PREDICT } from '../config/tuning.js';
import { gravityAt } from '../ship/gravity-field.js';
import { sitePosAt, siteVelAt } from '../world/site-motion.js';
import { captureRule } from '../ship/orbit-lock.js';
import { insideFront } from '../nova/nova-clock.js';
import { rockHit } from '../world/asteroid-belts.js';

const acc = { x: 0, y: 0 };
const pos = { x: 0, y: 0 };

export function predictPath(G, x, y, vx, vy, opts = {}) {
  const seconds = opts.seconds || PREDICT.seconds;
  const step = PREDICT.step;
  const skipId = opts.skipSiteId ?? -1;
  const target = opts.target || null;
  const points = [{ x, y, t: 0 }];
  const markers = [];
  let end = { kind: 'drift' };
  let rockAt = null;
  let closest = target ? { dist: Infinity, t: 0 } : null;
  let t = 0;
  for (let i = 1; i * step <= seconds + 1e-6; i++) {
    t = i * step;
    const when = G.t + t;
    gravityAt(G.sites, x, y, when, acc);
    vx += acc.x * step;
    vy += acc.y * step;
    x += vx * step;
    y += vy * step;
    points.push({ x, y, t });
    if (i % Math.round(PREDICT.markerEvery / step) === 0) markers.push({ x, y, sec: Math.round(t) });
    if (target) {
      const tp = target.isGate ? target : sitePosAt(target, when, pos);
      const d = Math.hypot(tp.x - x, tp.y - y) - (target.r || 0);
      if (d < closest.dist) closest = { dist: Math.max(0, d), t };
    }
    if (!rockAt && i % 2 === 0 && rockHit(G.belts, x, y, 6)) rockAt = { x, y, t };
    if (insideFront(x, y, when)) { end = { kind: 'nova', x, y, t }; break; }
    if (Math.hypot(G.gate.x - x, G.gate.y - y) < G.gate.r) { end = { kind: 'gate', x, y, t }; break; }
    const hit = surfaceOrCapture(G, x, y, vx, vy, when, t, skipId);
    if (hit) { end = { ...hit, x, y, t }; break; }
  }
  return { points, markers, end, rockAt, closest, seconds: t };
}

function surfaceOrCapture(G, x, y, vx, vy, when, t, skipId) {
  for (const s of G.sites) {
    if (s.lost) continue;
    const p = sitePosAt(s, when, pos);
    const d = Math.hypot(p.x - x, p.y - y);
    if (s.mu > 0 && d < s.r + 10) return { kind: 'impact', site: s };
    if (s.id === skipId && t < 4) continue;
    const rule = captureRule(s);
    if (d > rule.reach || t < 0.6) continue;
    const sv = siteVelAt(s, when);
    if (Math.hypot(vx - sv.x, vy - sv.y) < rule.speed) return { kind: 'orbit', site: s };
  }
  return null;
}
