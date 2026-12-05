// Where a site is at any moment: worlds hold still, moons ride rails around their parent, comets fly straight.
// The trajectory predictor asks for future positions, so motion is a pure function of time.

import { TAU } from '../core/vec.js';

export function sitePosAt(site, t, out = { x: 0, y: 0 }) {
  if (site.rail) {
    const p = site.rail.parent;
    const a = site.rail.phase + (t * TAU) / site.rail.period;
    out.x = p.x0 + Math.cos(a) * site.rail.radius;
    out.y = p.y0 + Math.sin(a) * site.rail.radius;
  } else if (site.drift) {
    out.x = site.x0 + site.drift.vx * t;
    out.y = site.y0 + site.drift.vy * t;
  } else {
    out.x = site.x0;
    out.y = site.y0;
  }
  return out;
}

export function siteVelAt(site, t) {
  const a = sitePosAt(site, t - 0.05);
  const b = sitePosAt(site, t + 0.05);
  return { x: (b.x - a.x) / 0.1, y: (b.y - a.y) / 0.1 };
}

export function moveSites(sites, t) {
  for (const s of sites) sitePosAt(s, t, s);
}
