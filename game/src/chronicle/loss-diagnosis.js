// After a run, find the costliest miss you could have avoided and say how early the game warned you:
// a world that sat on your chart until the front burned it, a dilemma that spent the front margin,
// or raw thrust that drank fuel a plotted arc would have saved.

import { fmtClock } from '../core/vec.js';
import { isKeySite } from '../world/site-kinds.js';

const WORTH = { ocean: 140, rocky: 90, lava: 120, ice: 60, gas: 170, garden: 280, derelict: 80, beacon: 70, anomaly: 240, comet: 130 };

export function diagnoseRun(G) {
  const misses = [];
  for (const s of G.sites) {
    if (!s.lost || s.charted || !s.revealed) continue;
    const lostAt = (G.chronicle || []).find((c) => c.kind === 'lost' && c.siteId === s.id)?.t ?? G.t;
    const warned = Math.max(0, lostAt - (s.revealedAt || 0));
    const worth = (WORTH[s.kind] || 100) + (isKeySite(s) ? 250 : 0);
    misses.push({
      cost: worth,
      headline: `${s.name.toUpperCase()} BURNED UNCHARTED — ON YOUR CHART ${fmtClock(warned)} BEFORE THE FRONT`,
      detail: `worth about ${worth} points${isKeySite(s) ? ' and a gate key' : ''}`,
    });
  }
  for (const c of G.choices || []) {
    if (c.seconds > 0) {
      misses.push({
        cost: c.seconds * 5,
        headline: `${c.title.toUpperCase()}: "${c.label}" SPENT ${fmtClock(c.seconds)} OF FRONT MARGIN`,
        detail: c.gain ? `it bought ${c.gain}` : 'and bought nothing back',
      });
    }
  }
  const raw = G.stats.thrustFuel || 0;
  if (raw > 60) {
    misses.push({
      cost: Math.round(raw * 3),
      headline: `RAW THRUST BURNED ${Math.round(raw)} FUEL — THE SAME ARC PLOTTED COSTS HALF`,
      detail: 'hold right mouse, let gravity bend the path, then commit',
    });
  }
  misses.sort((a, b) => b.cost - a.cost);
  return misses[0] || { cost: 0, headline: 'A CLEAN RUN — NOTHING ON THE CHART WAS LEFT TO THE FRONT', detail: 'every world you saw, you reached' };
}
