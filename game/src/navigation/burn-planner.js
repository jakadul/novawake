// The twist: plot the arc, then burn. Hold the right mouse button (or Shift) and the Moth previews a burn
// toward the cursor — the bent arc it would fly, the fuel it costs, where it ends and when. Click to commit.
// A plotted burn is one clean impulse, cheaper than holding W, and it is exactly the arc you saw.

import { SHIP } from '../config/tuning.js';
import { clamp } from '../core/vec.js';
import { predictPath } from './trajectory-predictor.js';
import { spendFuel } from '../ship/fuel-tank.js';
import { leaveOrbit } from '../ship/orbit-lock.js';
import { toast } from '../discovery/feedback.js';
import { emitBurnFlare } from '../render/particles.js';
import { waypointTarget } from './waypoint.js';

export function burnCost(G, dv) {
  return dv * SHIP.burnFuelPerDv * G.ship.burnEfficiency;
}

export function updatePlan(G, input, cam) {
  const ship = G.ship;
  const plan = G.plan;
  plan.active = !!input.plotting;
  if (!plan.active) { plan.path = null; return; }
  const dxs = input.mouseX - (ship.x - cam.x) * cam.zoom - cam.w / 2;
  const dys = input.mouseY - (ship.y - cam.y) * cam.zoom - cam.h / 2;
  const screenLen = Math.hypot(dxs, dys);
  const dv = clamp(screenLen * 0.85, 0, SHIP.maxPlannedDv);
  const ang = Math.atan2(dys, dxs);
  let dvx = Math.cos(ang) * dv;
  let dvy = Math.sin(ang) * dv;
  let cost = burnCost(G, dv);
  plan.short = false;
  if (cost > ship.fuel) {
    const k = ship.fuel / Math.max(cost, 1e-6);
    dvx *= k; dvy *= k; cost = ship.fuel; plan.short = true;
  }
  plan.dvx = dvx; plan.dvy = dvy; plan.dv = Math.hypot(dvx, dvy); plan.cost = cost; plan.angle = ang;
  plan.path = predictPath(G, ship.x, ship.y, ship.vx + dvx, ship.vy + dvy, {
    skipSiteId: ship.orbit ? ship.orbit.siteId : -1,
    target: waypointTarget(G),
  });
}

export function commitBurn(G) {
  const plan = G.plan;
  const ship = G.ship;
  if (!plan.active || !plan.path || plan.dv < 4) return false;
  const used = spendFuel(G, plan.cost);
  if (used <= 0) return false;
  if (ship.orbit) leaveOrbit(G);
  ship.vx += plan.dvx;
  ship.vy += plan.dvy;
  ship.angle = plan.angle;
  G.stats.burns += 1;
  G.stats.dvSpent += plan.dv;
  G.flags.noCaptureUntil = G.t + 1.2;
  emitBurnFlare(G, ship, plan.angle);
  const ending = plan.path.end.kind === 'orbit' ? ` → orbit ${plan.path.end.site.name}` : '';
  toast(G, `Burn Δv ${Math.round(plan.dv)}${ending}`, `-${Math.round(used)} FUEL`, 'amber');
  G.audio?.burn();
  return true;
}
