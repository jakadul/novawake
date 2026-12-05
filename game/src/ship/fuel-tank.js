// Fuel in and out. Every burn and every skim goes through here so the run stats stay honest.

import { say } from '../discovery/feedback.js';
import { burnFuelFactor } from '../crew/crew-traits.js';
import { onTankLow } from '../crew/crew-morale.js';

export function spendFuel(G, amount) {
  const ship = G.ship;
  const spent = Math.min(ship.fuel, Math.max(0, amount) * burnFuelFactor(G));
  ship.fuel -= spent;
  G.stats.fuelBurned += spent;
  if (ship.fuel <= 0 && !G.flags.warnedEmpty) {
    G.flags.warnedEmpty = true;
    onTankLow(G);
    say(G, 'Tank is dry. Find ice, skim a giant, or ride the gravity.');
  }
  return spent;
}

export function addFuel(G, amount) {
  const ship = G.ship;
  const before = ship.fuel;
  ship.fuel = Math.min(ship.fuelMax, ship.fuel + amount);
  G.stats.fuelGathered += ship.fuel - before;
  if (ship.fuel > 5) G.flags.warnedEmpty = false;
  return ship.fuel - before;
}

export function fuelFraction(ship) {
  return ship.fuel / ship.fuelMax;
}
