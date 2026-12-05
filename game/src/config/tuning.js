// Every number that sets the pace of a run, in one place.

export const SECTOR = { width: 14000, height: 9000 };

export const STAR = { x: -1700, y: 4500, radius: 1150 };

export const NOVA = {
  startRadius: 1250,
  // Each stage: when it begins (seconds into the run) and how fast the front moves (units per second).
  stages: [
    { at: 0, speed: 21, name: 'STAGE I · SWELLING' },
    { at: 150, speed: 30, name: 'STAGE II · SHEDDING' },
    { at: 300, speed: 42, name: 'STAGE III · COLLAPSE' },
  ],
  hullBurnPerSec: 34,
};

export const SHIP = {
  thrust: 95,
  retro: 60,
  // Holding W costs about twice what the same change of speed costs as a plotted burn.
  thrustFuelPerSec: 5.5,
  burnFuelPerDv: 0.05,
  maxPlannedDv: 260,
  fuelMax: 100,
  hullMax: 100,
  maxSpeed: 520,
};

export const GRAVITY = { surfaceG: 58, softening: 40, reach: 3200 };

// Capture is forgiving on purpose: arrive within ~3 radii at a sane speed and the Moth settles in.
export const ORBIT = { captureFactor: 3.0, captureSpeed: 210, minFactor: 1.6, maxFactor: 2.6 };

export const SCAN = { range: 2700, speed: 1900, cooldown: 3.2, labelSeconds: 7 };

export const SURVEY = { seconds: 2.4 };

export const PREDICT = { seconds: 18, step: 0.1, markerEvery: 4 };

export const GATE = { keysNeeded: 3, radius: 230 };

export const SKIM = { fuelPerSec: 14, hullPerSec: 3.5, inner: 1.04, outer: 1.42 };
