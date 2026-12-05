// Direct flying: W pushes along the nose (toward the mouse), S bleeds speed off against the drift.
// Both cost fuel by the second; a plotted burn (navigation/burn-planner.js) is the cheaper, exact way.

import { SHIP } from '../config/tuning.js';
import { spendFuel } from './fuel-tank.js';
import { leaveOrbit } from './orbit-lock.js';
import { emitExhaust } from '../render/particles.js';

export function applyThrust(G, input, dt) {
  const ship = G.ship;
  ship.thrusting = false;
  ship.retro = false;
  if (ship.fuel <= 0) return;
  if (input.thrust) {
    if (ship.orbit) leaveOrbit(G);
    const used = spendFuel(G, SHIP.thrustFuelPerSec * dt);
    G.stats.thrustFuel += used;
    if (used > 0) {
      ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
      ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
      ship.thrusting = true;
      G.stats.dvSpent += SHIP.thrust * dt;
      emitExhaust(G, ship, 2);
    }
  } else if (input.retro && !ship.orbit) {
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > 1) {
      const used = spendFuel(G, SHIP.thrustFuelPerSec * 0.8 * dt);
      G.stats.thrustFuel += used;
      if (used > 0) {
        const dv = Math.min(sp, SHIP.retro * dt);
        ship.vx -= (ship.vx / sp) * dv;
        ship.vy -= (ship.vy / sp) * dv;
        ship.retro = true;
        G.stats.dvSpent += dv;
      }
    }
  }
}
