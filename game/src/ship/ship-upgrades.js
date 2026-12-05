// Refits bought with salvaged parts: every two parts the crew offers three, you take one.

import { SHIP } from '../config/tuning.js';

export const UPGRADES = [
  { id: 'tank', name: 'Deep Tank', text: '+35 fuel capacity, filled on fit', apply: (s) => { s.fuelMax += 35; s.fuel = Math.min(s.fuelMax, s.fuel + 35); } },
  { id: 'ear', name: 'Long Ear Mast', text: 'Scanner reach +45%', apply: (s) => { s.scanRange *= 1.45; } },
  { id: 'plating', name: 'Ablative Plating', text: '+30 hull, nova burns 40% slower', apply: (s) => { s.hullMax += 30; s.hull += 30; s.novaShield *= 0.6; } },
  { id: 'nozzle', name: 'Cold Nozzle', text: 'Plotted burns cost 30% less fuel', apply: (s) => { s.burnEfficiency *= 0.7; } },
  { id: 'patch', name: 'Field Patch', text: 'Repair 45 hull now', apply: (s) => { s.hull = Math.min(s.hullMax, s.hull + 45); } },
];

export function offerUpgrades(G) {
  const taken = new Set(G.upgrades.map((u) => u.id));
  const pool = UPGRADES.filter((u) => u.id === 'patch' || !taken.has(u.id));
  const offer = [];
  const rng = G.rng;
  while (offer.length < 3 && pool.length) offer.push(pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
  return offer;
}

export function fitUpgrade(G, upgrade) {
  upgrade.apply(G.ship);
  G.upgrades.push({ id: upgrade.id, name: upgrade.name });
  return upgrade;
}

export const PARTS_PER_UPGRADE = 2;
export const BASE_FUEL = SHIP.fuelMax;
