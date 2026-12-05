// Builds one sector from a seed: worlds laid out outward from the dying star, moons on rails,
// four gate-key sites, a comet, two asteroid belts and the Far Gate at the edge.

import { makeRng } from '../core/rng.js';
import { SITE_KINDS } from './site-kinds.js';
import { makeNamer } from './world-names.js';
import { makeBelts } from './asteroid-belts.js';
import { sitePosAt } from './site-motion.js';
import { STAR, SECTOR, GRAVITY, GATE } from '../config/tuning.js';
import { WORLD_TONES } from '../config/palette.js';

// Each entry: kind and the band of x it may sit in, nearest the star first.
const PLAN = [
  ['rocky', 1700, 2900], ['ocean', 2500, 4600], ['gas', 4300, 6000], ['derelict', 2800, 6200],
  ['lava', 4800, 7600], ['rocky', 5600, 8800], ['ocean', 6000, 8600], ['beacon', 5800, 9200],
  ['anomaly', 7600, 10400], ['gas', 9000, 10800], ['derelict', 9000, 11600], ['ocean', 10200, 12100],
  ['lava', 10400, 12300], ['garden', 11000, 12400],
];

export function generateSector(seed) {
  const rng = makeRng(seed);
  const namer = makeNamer(rng.fork(7));
  const belts = makeBelts(rng.fork(11));
  const sites = [];
  let id = 0;

  const fits = (x, y, r) => {
    const d = Math.hypot(x - STAR.x, y - STAR.y);
    if (belts.some((b) => d > b.inner - r - 260 && d < b.outer + r + 260)) return false;
    return sites.every((s) => Math.hypot(s.x0 - x, s.y0 - y) > s.r + r + 900);
  };

  for (const [kind, x0, x1] of PLAN) {
    const k = SITE_KINDS[kind];
    const r = rng.range(k.radius[0], k.radius[1]);
    let x = 0, y = 0;
    for (let tries = 0; tries < 400; tries++) {
      x = rng.range(x0, x1);
      y = rng.range(900, SECTOR.height - 900);
      if (fits(x, y, r)) break;
    }
    const site = makeSite(id++, kind, x, y, r, rng);
    site.name = kind === 'derelict' ? namer.wreck() : kind === 'beacon' ? namer.beacon() : kind === 'anomaly' ? namer.anomaly() : namer.world();
    sites.push(site);
    if (kind === 'gas') {
      const moons = rng.int(1, 2);
      for (let m = 0; m < moons; m++) {
        const mr = rng.range(SITE_KINDS.ice.radius[0], SITE_KINDS.ice.radius[1]);
        const moon = makeSite(id++, 'ice', x, y, mr, rng);
        moon.name = namer.moon(site.name);
        moon.rail = { parent: site, radius: r * (2.4 + m * 1.1), period: rng.range(70, 110) * (m + 1), phase: rng.range(0, Math.PI * 2) };
        sitePosAt(moon, 0, moon);
        sites.push(moon);
      }
    }
  }

  const comet = makeSite(id++, 'comet', rng.range(5200, 6800), rng.chance(0.5) ? 600 : SECTOR.height - 600, 28, rng);
  comet.name = namer.comet();
  comet.drift = { vx: rng.range(6, 14), vy: comet.y0 < SECTOR.height / 2 ? rng.range(16, 22) : -rng.range(16, 22) };
  sites.push(comet);

  const gate = { x: SECTOR.width - 700, y: rng.range(SECTOR.height * 0.3, SECTOR.height * 0.7), r: GATE.radius };
  for (const s of sites) s.revealed = s.x0 < 3300 || s.kind === 'gas';
  return { seed, sites, belts, gate, star: { ...STAR } };
}

function makeSite(id, kind, x, y, r, rng) {
  const k = SITE_KINDS[kind];
  const tones = WORLD_TONES[k.tone] || WORLD_TONES.rocky;
  return {
    id, kind, name: '', x0: x, y0: y, x, y, r,
    mu: GRAVITY.surfaceG * r * r * k.mass,
    tone: rng.pick(tones),
    look: Math.floor(rng.next() * 1e9),
    rings: kind === 'gas' ? rng.chance(0.7) : false,
    ringTilt: rng.range(0.22, 0.42),
    spinSign: rng.chance(0.5) ? 1 : -1,
    revealed: false, signal: false, charted: false, lost: false,
    rail: null, drift: null,
  };
}
