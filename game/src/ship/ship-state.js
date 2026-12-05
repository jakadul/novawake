// The Moth: a survey skiff with one main engine, a scanner mast and a tank that never feels big enough.

import { SHIP, SCAN } from '../config/tuning.js';

export function createShip(x, y) {
  return {
    x, y, vx: 70, vy: -8, angle: 0,
    fuel: SHIP.fuelMax, fuelMax: SHIP.fuelMax,
    hull: SHIP.hullMax, hullMax: SHIP.hullMax,
    thrusting: false, retro: false,
    orbit: null,
    scanRange: SCAN.range,
    burnEfficiency: 1,
    novaShield: 1,
    flash: 0,
    trail: [],
    trailClock: 0,
  };
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
