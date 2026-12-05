// When a dilemma lands: a clock counts down while you fly (first one ~40 s in, then every 55–75 s),
// never over a refit, a discovery card or another dilemma, and at most four per sector.

import { eligibleDilemmas } from './dilemma-deck.js';
import { addLog } from '../discovery/captains-log.js';
import { nameCrew } from './dilemma-forecast.js';

export const MAX_PER_SECTOR = 4;

export function updateDilemmas(G, dt) {
  if (G.shotMode || G.dilemma || G.pendingUpgrade || G.card || G.ending) return;
  if (G.dilemmaClock == null) G.dilemmaClock = 40;
  G.dilemmaClock -= dt;
  if (G.dilemmaClock > 0) return;
  if (!G.dilemmasSeen) G.dilemmasSeen = new Set();
  if (G.dilemmasSeen.size >= MAX_PER_SECTOR) return;
  const list = eligibleDilemmas(G);
  if (!list.length) { G.dilemmaClock = 10; return; }
  openDilemma(G, G.rng.pick(list));
}

export function openDilemma(G, d) {
  if (!G.dilemmasSeen) G.dilemmasSeen = new Set();
  G.dilemmasSeen.add(d.id);
  G.dilemma = { def: d, born: G.t };
  addLog(G, 'hazard', `${d.kicker}: ${nameCrew(G, d.title)}.`);
  G.audio?.discover?.();
}
