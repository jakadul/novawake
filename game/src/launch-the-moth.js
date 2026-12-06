// Boots Novawake: canvas and resize, input, sound, a new run from the URL's seed, and the loop.
// With ?shot=<name> it stages one of the screenshot scenes instead (see shots/shot-scenarios.js).

// The rules Novawake is built on, loaded first: flight under gravity, the burn planner, orbits, scans and
// surveys, the nova that eats the map, the crew whose nerve powers the ship, and dilemmas that cost time.
import './ship/drift-physics.js';
import './navigation/burn-planner.js';
import './ship/orbit-lock.js';
import './scan/scan-pulse.js';
import './scan/survey-orbit.js';
import './hazards/gas-giant-skim.js';
import './nova/shockfront-effects.js';
import './world/sector-generator.js';
import './crew/crew-traits.js';
import './dilemmas/dilemma-deck.js';
import './dilemmas/dilemma-outcomes.js';
import './chronicle/loss-diagnosis.js';
import { createGame } from './game/create-game.js';
import { stepGame } from './game/update-step.js';
import { renderFrame } from './game/render-frame.js';
import { runLoop } from './game/main-loop.js';
import { createInput } from './input/input-state.js';
import { handleControls } from './input/controls.js';
import { createCamera, resizeCamera, followShip } from './render/camera.js';
import { lensSite, lensView } from './render/survey-lens.js';
import { createSoundEffects } from './audio/sound-effects.js';
import { stageShot } from './shots/shot-scenarios.js';
import { nextCampaign } from './goals/campaign.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
let seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 1 + Math.floor(Math.random() * 9000);

const input = createInput(canvas);
const audio = createSoundEffects();
const cam = createCamera(0, 0);
let dpr = 1;
let G = newRun(seed, 'title');

function newRun(s, mode, campaign) {
  const g = createGame(s, campaign);
  g.mode = mode;
  g.audio = audio;
  cam.x = g.ship.x + 300;
  cam.y = g.ship.y;
  return g;
}

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  resizeCamera(cam, innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();

const hooks = {
  start: () => { G.mode = 'play'; status.textContent = 'Launched. Halcyon is going nova.'; },
  restart: (s) => { seed = s; G = newRun(s, 'play'); },
  nextSector: () => { const c = nextCampaign(G); seed += 1; G = newRun(seed, 'play', c); },
  title: () => { G = newRun(seed, 'title'); },
};

const shot = params.get('shot');
if (shot) {
  G = stageShot(shot, seed, cam, input, audio);
  renderFrame(ctx, G, cam, dpr, input);
  window.__shotReady = true;
} else {
  // Exposed for the playtest script (tools/playtest.py) and for curious players in the console.
  Object.defineProperty(window, '__game', { get: () => G });
  window.__cam = cam;
  runLoop(
    (dt) => {
      handleControls(G, input, cam, hooks);
      stepGame(G, input, cam, dt);
      const lens = lensSite(G);
      followShip(cam, G.ship, dt, false, lens && G.mode === 'play' ? lensView(lens, cam, G.ship.orbit?.radius) : null);
      if (G.mode === 'title') G.t += dt;
    },
    () => renderFrame(ctx, G, cam, dpr, input),
  );
}
