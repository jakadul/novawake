// Skimming: dip into a gas giant's upper atmosphere to scoop fuel, at the price of a scorched hull.
// It is the one refuel you can take on the move, so it shapes routes through the outer sector.

import { SKIM } from '../config/tuning.js';
import { addFuel } from '../ship/fuel-tank.js';
import { damageHull } from '../ship/hull-integrity.js';
import { emitSkimGlow } from '../render/particles.js';
import { addLog } from '../discovery/captains-log.js';

export function updateSkim(G, dt) {
  const ship = G.ship;
  G.skim = null;
  for (const s of G.sites) {
    if (s.kind !== 'gas' || s.lost) continue;
    const d = Math.hypot(ship.x - s.x, ship.y - s.y);
    if (d < s.r * SKIM.inner || d > s.r * SKIM.outer) continue;
    const gained = addFuel(G, SKIM.fuelPerSec * dt);
    damageHull(G, SKIM.hullPerSec * dt, 'skim');
    G.stats.skimmed += gained;
    G.skim = { site: s, depth: 1 - (d - s.r * SKIM.inner) / (s.r * (SKIM.outer - SKIM.inner)) };
    emitSkimGlow(G, ship);
    if (!G.flags.skimLogged?.[s.id]) {
      G.flags.skimLogged = { ...(G.flags.skimLogged || {}), [s.id]: true };
      addLog(G, 'fuel', `Skimming ${s.name}'s upper clouds for fuel.`);
    }
    return;
  }
}
