// What a trip costs before you take it: distance, a cruise-and-brake fuel estimate, the time it takes,
// and how long the nova front gives that site. The sector chart shows this for every site.

import { SHIP } from '../config/tuning.js';
import { clamp } from '../core/vec.js';
import { secondsUntilFront } from '../nova/nova-clock.js';

export function routeTo(G, target) {
  const ship = G.ship;
  const dist = Math.max(0, Math.hypot(target.x - ship.x, target.y - ship.y) - (target.r || 0));
  const cruise = clamp(dist / 22, 110, 260);
  const eta = dist / cruise + 5;
  const fuel = 2 * cruise * SHIP.burnFuelPerDv * ship.burnEfficiency;
  const novaIn = secondsUntilFront(target.x, target.y, G.t);
  const margin = novaIn - eta;
  return {
    dist, eta, fuel, novaIn, margin,
    verdict: fuel > ship.fuel ? 'short' : margin < 15 ? 'risky' : margin < 60 ? 'tight' : 'safe',
  };
}
