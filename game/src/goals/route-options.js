// The next-hop choice: the best few sites still worth reaching, each with what it pays (a key, data,
// fuel, parts) and what it costs (fuel, trip time, and how long the nova front leaves it standing).

import { routeTo } from '../navigation/route-cost.js';
import { isKeySite } from '../world/site-kinds.js';
import { rewardFor } from '../discovery/discovery-table.js';
import { makeRng } from '../core/rng.js';

export function payoffText(site) {
  const r = rewardFor(site, makeRng(site.look));
  if (r.key) return 'KEY ✦';
  if (r.fuel >= 30) return `+${r.fuel} fuel`;
  return `+${r.data} data`;
}

export function routeOptions(G, n = 3) {
  return G.sites
    .filter((s) => s.revealed && !s.charted && !s.lost)
    .map((s) => ({ site: s, route: routeTo(G, s) }))
    .filter((o) => o.route.margin > -10)
    .map((o) => ({ ...o, score: (isKeySite(o.site) ? 900 : 200) - o.route.dist * 0.12 - (o.route.verdict === 'risky' ? 300 : 0) - (o.route.verdict === 'short' ? 2000 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((o) => ({ ...o, payoff: payoffText(o.site) }));
}
