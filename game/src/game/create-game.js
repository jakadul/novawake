// A new run: generate the sector, launch the Moth just ahead of the swelling star, and set every
// counter, log and timer to its starting value.

import { makeRng } from '../core/rng.js';
import { generateSector } from '../world/sector-generator.js';
import { createShip } from '../ship/ship-state.js';
import { createStats } from '../goals/run-stats.js';
import { addLog } from '../discovery/captains-log.js';
import { NOVA } from '../config/tuning.js';
import { nearestSite } from '../world/site-queries.js';
import { setWaypoint } from '../navigation/waypoint.js';
import { loadBest } from '../core/best-score.js';
import { newCampaign, enterSector, sectorLabel } from '../goals/campaign.js';

export function createGame(seed, campaign = newCampaign()) {
  const sector = generateSector(seed);
  const G = {
    seed,
    rng: makeRng(seed ^ 0xa11ce),
    t: 0,
    mode: 'title',
    paused: false,
    sites: sector.sites,
    belts: sector.belts,
    gate: sector.gate,
    star: sector.star,
    ship: createShip(650, 4500),
    nova: { radius: NOVA.startRadius, stage: 0, flash: 0, shipGap: 9999 },
    scan: { active: false, r: 0, cool: 0, x: 0, y: 0, range: 0, found: 0, heard: new Set() },
    survey: { siteId: null, progress: 0 },
    plan: { active: false, path: null, dv: 0, cost: 0, dvx: 0, dvy: 0, angle: 0 },
    drift: null,
    log: [], toasts: [], floaters: [], echoes: [], particles: [],
    stats: createStats(),
    flags: { noCaptureUntil: 0, rockGraceUntil: 0 },
    data: 0, keys: 0, parts: 0, upgrades: [],
    card: null, pendingUpgrade: null, voice: null,
    hintsDone: new Set(),
    waypoint: null, step: null, stepClock: 0,
    ending: null, result: null, best: 0, bestEver: loadBest(),
    audio: null,
  };
  const first = nearestSite(G.sites, G.ship.x, G.ship.y, (s) => s.revealed && s.mu > 0);
  if (first) setWaypoint(G, first.site);
  enterSector(G, campaign);
  addLog(G, 'nova', campaign.index === 1
    ? 'Left Halcyon Station. The star has hours, not days. Three keys open the Far Gate.'
    : `Through the gate into ${sectorLabel(G)}. This star is dying faster.`);
  return G;
}
