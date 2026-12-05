// A survey completes: pay out the reward, write the log, reveal what the site pointed to,
// raise the discovery card, and queue a refit when enough parts are in the hold.

import { rewardFor } from './discovery-table.js';
import { addLog } from './captains-log.js';
import { toast, say, floatText } from './feedback.js';
import { addFuel } from '../ship/fuel-tank.js';
import { damageHull, repairHull } from '../ship/hull-integrity.js';
import { kindOf } from '../world/site-kinds.js';
import { offerUpgrades, PARTS_PER_UPGRADE } from '../ship/ship-upgrades.js';
import { GATE } from '../config/tuning.js';
import { surveyDataFactor } from '../crew/crew-traits.js';
import { onWorldCharted } from '../crew/crew-morale.js';
import { chronicle } from '../chronicle/run-chronicle.js';

export function applyDiscovery(G, site) {
  const r = rewardFor(site, G.rng);
  r.data = Math.round(r.data * surveyDataFactor(G));
  site.charted = true;
  site.signal = true;
  site.revealed = true;
  G.data += r.data;
  G.stats.charted += 1;
  if (r.fuel) addFuel(G, r.fuel);
  if (r.hull > 0) repairHull(G, r.hull);
  if (r.hull < 0) damageHull(G, -r.hull, 'survey');
  G.parts += r.parts;
  G.keys += r.key;
  const revealed = revealNearest(G, site, r.reveal);
  onWorldCharted(G, site, r.key);
  if (r.key) chronicle(G, 'key', `Key ${G.keys}: ${site.name}`);

  const kind = kindOf(site).label;
  addLog(G, r.key ? 'key' : 'charted', `${site.name}: ${kind.toLowerCase()}. ${r.lore}`, `+${r.data}`);
  if (revealed.length) addLog(G, 'contact', `${site.name} points to ${revealed.map((s) => s.name).join(', ')}.`);
  toast(G, `${site.name} charted`, `+${r.data} DATA`, 'teal');
  if (r.key) toast(G, `Gate key ${G.keys}/${GATE.keysNeeded}`, 'KEY', 'amber');
  floatText(G, site.x, site.y - site.r - 30, `+${r.data} DATA`, 'teal');
  if (r.key) say(G, G.keys >= GATE.keysNeeded ? 'That is every key. Point us at the Far Gate.' : `Key ${G.keys} of ${GATE.keysNeeded}. The gate is listening.`);
  else if (r.fuel) say(G, 'Tanks topped. That buys us another leg.');
  else if (revealed.length) say(G, `New contacts on the chart: ${revealed[0].name}${revealed.length > 1 ? ' and more' : ''}.`);
  else say(G, r.lore);

  G.card = { site, reward: r, revealed, born: G.t };
  G.audio?.discover();

  if (G.parts >= PARTS_PER_UPGRADE) {
    G.parts -= PARTS_PER_UPGRADE;
    G.pendingUpgrade = offerUpgrades(G);
  }
}

function revealNearest(G, from, count) {
  if (!count) return [];
  const hidden = G.sites.filter((s) => !s.revealed && !s.lost);
  hidden.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
  const picked = hidden.slice(0, count);
  for (const s of picked) { s.revealed = true; s.revealedAt = G.t; }
  return picked;
}
