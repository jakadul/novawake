// Hull damage and repair. Rocks, planet scrapes, skimming and the nova front all wear the Moth down.

import { onHullHit } from '../crew/crew-morale.js';

export function damageHull(G, amount, cause) {
  const ship = G.ship;
  if (amount <= 0) return;
  if (cause !== 'skim' && cause !== 'nova') onHullHit(G, amount);
  ship.hull = Math.max(0, ship.hull - amount);
  ship.flash = Math.min(1, ship.flash + amount * 0.05);
  G.stats.hullLost += amount;
  G.stats.lastDamage = cause;
}

export function repairHull(G, amount) {
  const ship = G.ship;
  const before = ship.hull;
  ship.hull = Math.min(ship.hullMax, ship.hull + amount);
  return ship.hull - before;
}

export function hullFraction(ship) {
  return ship.hull / ship.hullMax;
}
