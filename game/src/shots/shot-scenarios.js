// Screenshot scenes (?shot=cover|chart|discovery|end&seed=N). Each one plays a run forward with the game's
// own systems — surveys, scans, the nova clock, the burn planner, endings — then freezes one frame.

import { createGame } from '../game/create-game.js';
import { moveSites } from '../world/site-motion.js';
import { applyDiscovery } from '../discovery/apply-discovery.js';
import { updateShockfront } from '../nova/shockfront-effects.js';
import { frontRadiusAt } from '../nova/nova-clock.js';
import { triggerScan, updateScan } from '../scan/scan-pulse.js';
import { updatePlan } from '../navigation/burn-planner.js';
import { predictPath } from '../navigation/trajectory-predictor.js';
import { setWaypoint, waypointTarget } from '../navigation/waypoint.js';
import { fitUpgrade } from '../ship/ship-upgrades.js';
import { addLog } from '../discovery/captains-log.js';
import { say } from '../discovery/feedback.js';
import { nextStep } from '../goals/objectives.js';
import { checkEndings } from '../goals/endings.js';
import { STAR } from '../config/tuning.js';
import { isKeySite } from '../world/site-kinds.js';

export function stageShot(name, seed, cam, input, audio) {
  // Scenes are set in the campaign's second sector: one gate already behind the Moth, one refit kept.
  const G = createGame(seed, { index: 2, upgrades: ['ear'], banked: 4120 });
  G.mode = 'play';
  G.shotMode = true;
  G.audio = null;
  const stage = SCENES[name] || SCENES.cover;
  stage(G, cam, input);
  G.audio = audio;
  return G;
}

function advanceTo(G, t) {
  G.t = t;
  moveSites(G.sites, t);
  updateShockfront(G, 0);
}

function surveyAt(G, site, t) {
  advanceTo(G, t);
  G.ship.x = site.x - site.r * 2;
  G.ship.y = site.y;
  applyDiscovery(G, site);
  if (G.pendingUpgrade) {
    const u = fitUpgrade(G, G.pendingUpgrade[0]);
    addLog(G, 'upgrade', `Refit: ${u.name} — ${u.text.toLowerCase()}.`);
    G.pendingUpgrade = null;
  }
  G.card = null;
}

function timeFrontAt(dist) {
  let lo = 0, hi = 2000;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (frontRadiusAt(m) < dist) lo = m; else hi = m; }
  return lo;
}

// Charts every site behind x over [t0, t1], each one before the front reaches it, in the order a pilot
// racing the front would take them.
function chartBehind(G, x, t0, t1, skip = new Set()) {
  const list = G.sites.filter((s) => s.x0 < x && !s.rail && !skip.has(s.id) && s.kind !== 'comet');
  const plan = list.map((s, i) => {
    const deadline = timeFrontAt(Math.hypot(s.x0 - STAR.x, s.y0 - STAR.y) - s.r) - 20;
    const spread = t0 + ((t1 - t0) * (i + 1)) / list.length;
    return { s, t: Math.min(spread, deadline), deadline };
  }).sort((a, b) => a.t - b.t);
  let last = 0;
  const done = [];
  for (const p of plan) {
    const t = Math.max(p.t, last + 4);
    if (t > p.deadline || t > t1) continue;
    surveyAt(G, p.s, t);
    last = t;
    done.push(p.s);
  }
  return done;
}

function placeShip(G, x, y, vx, vy) {
  const s = G.ship;
  s.x = x; s.y = y; s.vx = vx; s.vy = vy; s.orbit = null;
  s.angle = Math.atan2(vy, vx);
  s.flash = 0;
  s.trail = [];
  for (let i = 40; i > 0; i--) s.trail.push({ x: x - vx * i * 0.12 + Math.sin(i * 0.2) * 30, y: y - vy * i * 0.12 });
}

function scanNow(G, seconds) {
  G.scan.cool = 0;
  triggerScan(G);
  for (let i = 0; i < Math.round(seconds * 60); i++) { G.t += 1 / 60; updateScan(G, 1 / 60); }
}

function bestPlan(G, cam, input, prefer) {
  let best = null;
  for (let a = -Math.PI; a < Math.PI; a += Math.PI / 36) {
    for (let r = 60; r <= 300; r += 20) {
      const sx = (G.ship.x - cam.x) * cam.zoom + cam.w / 2 + Math.cos(a) * r;
      const sy = (G.ship.y - cam.y) * cam.zoom + cam.h / 2 + Math.sin(a) * r;
      updatePlan(G, { plotting: true, mouseX: sx, mouseY: sy }, cam);
      const p = G.plan.path;
      if (!p || p.end.kind !== 'orbit') continue;
      // Prefer arcs that visibly bend in the world's pull: total turn of the path, in radians.
      const n = p.points.length;
      const a0 = Math.atan2(p.points[2].y - p.points[0].y, p.points[2].x - p.points[0].x);
      const a1 = Math.atan2(p.points[n - 1].y - p.points[n - 3].y, p.points[n - 1].x - p.points[n - 3].x);
      const bend = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)));
      const score = n * (prefer(p.end.site) ? 2 : 1) * (0.4 + bend) - G.plan.cost * 2;
      if (!best || score > best.score) best = { score, sx, sy, site: p.end.site };
    }
  }
  return best;
}

const SCENES = {
  cover(G, cam, input) {
    const giants = G.sites.filter((s) => s.kind === 'gas');
    const gas = giants[1] || giants[0];
    const sx = gas.x0 - gas.r - 900, sy = gas.y0 + 260;
    const tCover = timeFrontAt(Math.hypot(sx - STAR.x, sy - STAR.y) - 620);
    chartBehind(G, sx - 250, tCover * 0.1, tCover - 3.5);
    advanceTo(G, tCover - 1.2);
    placeShip(G, sx, sy, 150, -45);
    G.ship.fuel = Math.min(G.ship.fuelMax, 61);
    G.ship.hull = Math.min(G.ship.hull, 83);
    G.stats.burns = 14; G.stats.dvSpent = 2140; G.stats.scans = 9;
    const u = Math.min(cam.w / 1024, cam.h / 640);
    cam.zoom = 0.45 * u;
    cam.x = sx + 300; cam.y = sy - 100;
    const pick = bestPlan(G, cam, input, (s) => s.kind === 'gas');
    if (pick) setWaypoint(G, pick.site);
    // Frame the shot: the Moth, its plotted arc, the world it ends at and the front behind it.
    const offX = pick ? pick.sx - ((sx - cam.x) * cam.zoom + cam.w / 2) : 120;
    const offY = pick ? pick.sy - ((sy - cam.y) * cam.zoom + cam.h / 2) : 60;
    updatePlan(G, { plotting: true, mouseX: cam.w / 2 + offX, mouseY: cam.h / 2 + offY }, cam);
    const pts = (G.plan.path?.points || []).concat([{ x: sx, y: sy }, { x: sx - 640, y: sy }]);
    if (pick) pts.push({ x: pick.site.x + pick.site.r, y: pick.site.y - pick.site.r }, { x: pick.site.x - pick.site.r, y: pick.site.y + pick.site.r });
    const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
    cam.zoom = Math.min(0.62 * u, (560 * u) / (maxX - minX), (300 * u) / (maxY - minY));
    cam.x = (minX + maxX) / 2 + (cam.w / 2 - 545 * u) / cam.zoom;
    cam.y = (minY + maxY) / 2 + (cam.h / 2 - 318 * u) / cam.zoom;
    const shipSx = (sx - cam.x) * cam.zoom + cam.w / 2;
    const shipSy = (sy - cam.y) * cam.zoom + cam.h / 2;
    input.mouseX = shipSx + offX;
    input.mouseY = shipSy + offY;
    updatePlan(G, { plotting: true, mouseX: input.mouseX, mouseY: input.mouseY }, cam);
    G.step = nextStep(G);
    G.banner = 1;
    say(G, 'That coral arc is where we go. Burn now and we settle into orbit — the front will not wait.', 9);
    updateShockfront(G, 0);
  },

  chart(G, cam, input) {
    SCENES.cover(G, cam, input);
    G.plan.active = false;
    G.plan.path = null;
    G.mode = 'chart';
  },

  discovery(G, cam, input) {
    const target = G.sites.filter((s) => s.kind === 'ocean')[1] || G.sites.find((s) => s.kind === 'garden');
    const t = timeFrontAt(Math.hypot(target.x0 - STAR.x, target.y0 - STAR.y) - 2300);
    chartBehind(G, target.x0 - 300, t * 0.1, t - 8, new Set([target.id]));
    advanceTo(G, t);
    placeShip(G, target.x - target.r * 2.2, target.y, 0, -Math.sqrt(target.mu / (target.r * 2.2)));
    G.ship.orbit = { siteId: target.id, radius: target.r * 2.2, speed: Math.sqrt(target.mu / (target.r * 2.2)), angle: Math.PI, dir: -1 };
    G.ship.fuel = 44;
    G.survey.progress = 0;
    surveyAtOrbit(G, target);
    G.freezeCard = true;
    cam.zoom = 0.78 * Math.min(cam.w / 1024, cam.h / 640);
    cam.x = target.x - 60; cam.y = target.y + 40;
    input.mouseX = -999; input.mouseY = -999;
    G.drift = null;
    G.ship.flash = 0;
    updateShockfront(G, 0);
    G.step = nextStep(G);
  },

  end(G, cam, input) {
    const lastX = G.gate.x - 900;
    const t = timeFrontAt(Math.hypot(G.gate.x - STAR.x, G.gate.y - STAR.y)) - 41;
    chartBehind(G, lastX, 20, t - 30);
    G.sites.filter((s) => isKeySite(s) && !s.charted && !s.lost).forEach((s) => surveyAt(G, s, t - 20));
    advanceTo(G, t);
    G.stats.burns = 23; G.stats.dvSpent = 3180; G.stats.scans = 15;
    placeShip(G, G.gate.x - 20, G.gate.y, 120, 0);
    G.ship.fuel = 22;
    updateShockfront(G, 0);
    checkEndings(G);
    cam.zoom = 0.5 * Math.min(cam.w / 1024, cam.h / 640);
    cam.x = G.gate.x - 300; cam.y = G.gate.y;
    input.mouseX = -999; input.mouseY = -999;
  },

  title(G, cam) {
    G.mode = 'title';
    cam.zoom = 0.3;
    cam.x = 1600; cam.y = 4500;
  },
};

function surveyAtOrbit(G, site) {
  applyDiscovery(G, site);
  G.drift = predictPath(G, G.ship.x, G.ship.y, G.ship.vx, G.ship.vy, { target: waypointTarget(G) });
}
