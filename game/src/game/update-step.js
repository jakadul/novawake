// One fixed simulation step of a run, in order: time and moons, steering, engine, drift, orbit capture,
// skimming, scanning, surveying, the nova front, effects, predictions, objectives, endings and hints.

import { moveSites } from '../world/site-motion.js';
import { applyThrust } from '../ship/thrust-control.js';
import { stepShip } from '../ship/drift-physics.js';
import { tryCapture } from '../ship/orbit-lock.js';
import { updateSkim } from '../hazards/gas-giant-skim.js';
import { updateScan } from '../scan/scan-pulse.js';
import { updateSurvey } from '../scan/survey-orbit.js';
import { updateShockfront } from '../nova/shockfront-effects.js';
import { updateParticles } from '../render/particles.js';
import { pruneFeedback, toast } from '../discovery/feedback.js';
import { predictPath } from '../navigation/trajectory-predictor.js';
import { updatePlan } from '../navigation/burn-planner.js';
import { waypointTarget, setWaypoint } from '../navigation/waypoint.js';
import { nextStep } from '../goals/objectives.js';
import { checkEndings } from '../goals/endings.js';
import { updateHints } from '../ui/tutorial-hints.js';
import { screenToWorld } from '../render/camera.js';
import { addLog } from '../discovery/captains-log.js';
import { wrapAngle } from '../core/vec.js';
import { updateDilemmas } from '../dilemmas/dilemma-trigger.js';
import { hullMendPerSecond } from '../crew/crew-traits.js';
import { repairHull } from '../ship/hull-integrity.js';

export function stepGame(G, input, cam, dt) {
  if (G.mode !== 'play' && G.mode !== 'chart') return;
  if (G.paused || (G.pendingUpgrade && !G.card) || G.dilemma) return;
  G.t += dt;
  moveSites(G.sites, G.t);
  steer(G, input, cam, dt);
  applyThrust(G, G.mode === 'play' ? input : {}, dt);
  stepShip(G, dt);
  const caught = tryCapture(G);
  if (caught) {
    toast(G, `Orbit: ${caught.name}`, 'ORBIT', 'teal');
    if (!caught.charted && !G.flags['orbitLog' + caught.id]) {
      G.flags['orbitLog' + caught.id] = true;
      addLog(G, 'note', `Settled into orbit around ${caught.name}.`);
    }
  }
  updateSkim(G, dt);
  updateScan(G, dt);
  updateSurvey(G, G.mode === 'play' ? input : {}, dt);
  updateShockfront(G, dt);
  updateParticles(G, dt);
  pruneFeedback(G);
  updatePlan(G, G.mode === 'play' ? input : {}, cam);
  G.drift = G.ship.orbit ? null : predictPath(G, G.ship.x, G.ship.y, G.ship.vx, G.ship.vy, { target: waypointTarget(G), seconds: 12 });
  G.stepClock -= dt;
  if (G.stepClock <= 0 || !G.step) {
    G.stepClock = 0.5;
    G.step = nextStep(G);
    if (G.waypoint == null && G.step.target) setWaypoint(G, G.step.target);
  }
  checkEndings(G);
  if (G.mode === 'play') updateDilemmas(G, dt);
  const mend = hullMendPerSecond(G);
  if (mend && G.ship.hull < G.ship.hullMax) repairHull(G, mend * dt);
  updateHints(G);
}

function steer(G, input, cam, dt) {
  const ship = G.ship;
  if (ship.orbit && !input.thrust) {
    ship.angle = Math.atan2(ship.vy, ship.vx);
    return;
  }
  const m = screenToWorld(cam, input.mouseX, input.mouseY);
  const want = Math.atan2(m.y - ship.y, m.x - ship.x);
  ship.angle += wrapAngle(want - ship.angle) * Math.min(1, dt * 8);
}
