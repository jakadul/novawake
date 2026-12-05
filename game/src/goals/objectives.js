// The expedition's goal and the next step toward it: recover three gate keys, then jump at the
// Far Gate before the nova front gets there. Charting worlds on the way is the score.

import { GATE } from '../config/tuning.js';
import { isKeySite, kindOf } from '../world/site-kinds.js';
import { routeTo } from '../navigation/route-cost.js';
import { compass, fmtDist } from '../core/vec.js';

export const GOAL_TEXT = 'Recover 3 gate keys and jump at the Far Gate before the nova front reaches it';

export function nextStep(G) {
  if (G.keys >= GATE.keysNeeded) {
    const r = routeTo(G, G.gate);
    return { label: 'FAR GATE', detail: `${fmtDist(r.dist)} ${compass(G.gate.x - G.ship.x, G.gate.y - G.ship.y)} · jump!`, target: 'gate', route: r };
  }
  const candidates = G.sites.filter((s) => s.revealed && !s.charted && !s.lost);
  let best = null;
  let bestScore = -Infinity;
  for (const s of candidates) {
    const r = routeTo(G, s);
    if (r.margin < 0) continue;
    const value = (isKeySite(s) ? 900 : 0) + (s.kind === 'ice' && G.ship.fuel < 40 ? 600 : 0) + 200;
    const score = value - r.dist * 0.12 - (r.verdict === 'risky' ? 300 : 0);
    if (score > bestScore) { bestScore = score; best = { site: s, route: r }; }
  }
  if (!best) return { label: 'SCAN', detail: 'press SPACE to find contacts', target: null, route: null };
  const s = best.site;
  const why = isKeySite(s) ? 'key' : kindOf(s).label.toLowerCase();
  return {
    label: s.name.toUpperCase(),
    detail: `${fmtDist(best.route.dist)} ${compass(s.x - G.ship.x, s.y - G.ship.y)} · ${why}`,
    target: s, route: best.route,
  };
}
