// One physics step for the Moth: gravity bends the drift, rocks and planet surfaces bite, and the
// engine trail remembers where it has been. Orbiting ships ride their orbit instead.

import { SHIP } from '../config/tuning.js';
import { gravityAt } from './gravity-field.js';
import { followOrbit } from './orbit-lock.js';
import { damageHull } from './hull-integrity.js';
import { rockHit } from '../world/asteroid-belts.js';
import { toast, floatText } from '../discovery/feedback.js';
import { emitSparks } from '../render/particles.js';

const acc = { x: 0, y: 0 };

export function stepShip(G, dt) {
  const ship = G.ship;
  if (ship.orbit) {
    followOrbit(G, dt);
  } else {
    gravityAt(G.sites, ship.x, ship.y, G.t, acc);
    ship.vx += acc.x * dt;
    ship.vy += acc.y * dt;
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > SHIP.maxSpeed) { ship.vx *= SHIP.maxSpeed / sp; ship.vy *= SHIP.maxSpeed / sp; }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    collideSurfaces(G);
    collideRocks(G);
  }
  ship.flash = Math.max(0, ship.flash - dt * 1.5);
  ship.trailClock += dt;
  if (ship.trailClock > 0.12) {
    ship.trailClock = 0;
    ship.trail.push({ x: ship.x, y: ship.y });
    if (ship.trail.length > 70) ship.trail.shift();
  }
}

function collideSurfaces(G) {
  const ship = G.ship;
  for (const s of G.sites) {
    if (s.lost || s.mu === 0) continue;
    const dx = ship.x - s.x;
    const dy = ship.y - s.y;
    const d = Math.hypot(dx, dy);
    if (d > s.r + 10) continue;
    const nx = dx / d, ny = dy / d;
    const vn = ship.vx * nx + ship.vy * ny;
    ship.vx -= 1.6 * vn * nx;
    ship.vy -= 1.6 * vn * ny;
    ship.vx *= 0.55; ship.vy *= 0.55;
    ship.x = s.x + nx * (s.r + 12);
    ship.y = s.y + ny * (s.r + 12);
    const hurt = 8 + Math.min(22, Math.abs(vn) * 0.12);
    damageHull(G, hurt, 'surface');
    G.stats.scrapes += 1;
    toast(G, `Scraped ${s.name}`, `-${Math.round(hurt)} HULL`, 'coral');
    emitSparks(G, ship.x, ship.y, 14);
  }
}

function collideRocks(G) {
  const ship = G.ship;
  if (G.flags.rockGraceUntil > G.t) return;
  const rock = rockHit(G.belts, ship.x, ship.y, 10);
  if (!rock) return;
  const hurt = 6 + Math.min(14, Math.hypot(ship.vx, ship.vy) * 0.04);
  damageHull(G, hurt, 'rock');
  G.stats.rockHits += 1;
  G.flags.rockGraceUntil = G.t + 0.6;
  ship.vx *= 0.7; ship.vy *= 0.7;
  floatText(G, ship.x, ship.y - 30, `-${Math.round(hurt)} HULL`, 'coral');
  emitSparks(G, ship.x, ship.y, 10);
}
