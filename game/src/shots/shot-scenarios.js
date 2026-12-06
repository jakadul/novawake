// Screenshot scenes (?shot=cover|chart|survey|dilemma|end&seed=N). Each one plays a run forward with the game's
// own systems — surveys, scans, the nova clock, the burn planner, the crew, dilemmas, endings — then freezes one frame.

import { createGame } from '../game/create-game.js';
import { updateShockfront } from '../nova/shockfront-effects.js';
import { updatePlan } from '../navigation/burn-planner.js';
import { setWaypoint } from '../navigation/waypoint.js';
import { say } from '../discovery/feedback.js';
import { nextStep } from '../goals/objectives.js';
import { checkEndings } from '../goals/endings.js';
import { STAR } from '../config/tuning.js';
import { isKeySite } from '../world/site-kinds.js';
import { DILEMMAS } from '../dilemmas/dilemma-deck.js';
import { openDilemma } from '../dilemmas/dilemma-trigger.js';
import { resolveDilemma } from '../dilemmas/dilemma-outcomes.js';
import { lensView } from '../render/survey-lens.js';
import { advanceTo, surveyAt, timeFrontAt, chartBehind, placeShip, bestPlan, surveyAtOrbit } from './shot-stagecraft.js';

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

  // The survey lens mid-survey: the world close up, the sweep, three readings in, the fourth coming.
  survey(G, cam, input) {
    const target = G.sites.find((s) => s.kind === 'garden') || G.sites.filter((s) => s.kind === 'ocean')[1];
    const t = timeFrontAt(Math.hypot(target.x0 - STAR.x, target.y0 - STAR.y) - 2300);
    chartBehind(G, target.x0 - 300, t * 0.1, t - 8, new Set([target.id]));
    advanceTo(G, t);
    const rad = target.r * 1.7, speed = Math.sqrt(target.mu / rad), ang = Math.PI * 0.78;
    placeShip(G, target.x + Math.cos(ang) * rad, target.y + Math.sin(ang) * rad, Math.sin(ang) * speed, -Math.cos(ang) * speed);
    G.ship.orbit = { siteId: target.id, radius: rad, speed, angle: ang, dir: -1 };
    G.ship.fuel = 52;
    G.survey.progress = 0.78;
    G.survey.siteId = target.id;
    Object.assign(cam, lensView(target, cam, rad));
    input.mouseX = -999; input.mouseY = -999;
    G.drift = null;
    G.plan.active = false;
    G.banner = 0;
    G.ship.flash = 0;
    updateShockfront(G, 0);
    say(G, 'Forests. Real forests. Keep holding — the readings are almost in.', 9);
    G.step = nextStep(G);
  },

  dilemma(G, cam, input) {
    SCENES.cover(G, cam, input);
    G.plan.active = false;
    G.plan.path = null;
    G.banner = 0;
    G.voice = null;
    openDilemma(G, DILEMMAS.find((d) => d.id === 'lifeboat'));
    input.mouseX = -999; input.mouseY = -999;
  },

  end(G, cam, input) {
    const lastX = G.gate.x - 900;
    const t = timeFrontAt(Math.hypot(G.gate.x - STAR.x, G.gate.y - STAR.y)) - 41;
    // Two answered dilemmas on the way, as a real run would have them: one paid in time, one in nerve.
    advanceTo(G, t * 0.3);
    openDilemma(G, DILEMMAS.find((d) => d.id === 'lifeboat'));
    resolveDilemma(G, 1);
    advanceTo(G, t * 0.55);
    openDilemma(G, DILEMMAS.find((d) => d.id === 'flare'));
    resolveDilemma(G, 1);
    G.pendingUpgrade = null;
    chartBehind(G, lastX, t * 0.56, t - 30);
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

