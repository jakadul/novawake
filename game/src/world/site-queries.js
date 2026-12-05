// Questions the game asks about sites: what is near, what is still worth reaching, what the nova has taken.

import { isKeySite } from './site-kinds.js';

export function nearestSite(sites, x, y, filter = () => true) {
  let best = null;
  let bestD = Infinity;
  for (const s of sites) {
    if (!filter(s)) continue;
    const d = Math.hypot(s.x - x, s.y - y) - s.r;
    if (d < bestD) { bestD = d; best = s; }
  }
  return best ? { site: best, distance: Math.max(0, bestD) } : null;
}

export function sitesWithin(sites, x, y, range) {
  return sites.filter((s) => Math.hypot(s.x - x, s.y - y) <= range + s.r);
}

export function openSites(sites) {
  return sites.filter((s) => !s.charted && !s.lost);
}

export function keySitesLeft(sites) {
  return sites.filter((s) => isKeySite(s) && !s.charted && !s.lost);
}

export function siteById(sites, id) {
  return sites.find((s) => s.id === id) || null;
}
