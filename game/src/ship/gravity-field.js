// The pull of every massive site on a point at a given time. Used by the ship's drift and,
// with future times, by the trajectory predictor, so the drawn arc is the arc you will fly.

import { GRAVITY } from '../config/tuning.js';
import { sitePosAt } from '../world/site-motion.js';

const tmp = { x: 0, y: 0 };
const REACH2 = GRAVITY.reach * GRAVITY.reach;
const SOFT2 = GRAVITY.softening * GRAVITY.softening;

export function gravityAt(sites, x, y, t, out) {
  out.x = 0;
  out.y = 0;
  for (const s of sites) {
    if (!s.mu || s.lost) continue;
    let px = s.x0, py = s.y0;
    if (s.rail || s.drift) { sitePosAt(s, t, tmp); px = tmp.x; py = tmp.y; }
    const dx = px - x;
    const dy = py - y;
    const d2 = dx * dx + dy * dy;
    if (d2 > REACH2) continue;
    const d2s = d2 + SOFT2;
    const inv = s.mu / (d2s * Math.sqrt(d2s));
    out.x += dx * inv;
    out.y += dy * inv;
  }
  return out;
}
