// SPACE sends a scan pulse: a ring that races out from the Moth and answers from every site it crosses
// with a contact — name, kind and what it might be worth — pinned on the map for a few seconds.

import { SCAN } from '../config/tuning.js';
import { kindOf } from '../world/site-kinds.js';
import { addLog } from '../discovery/captains-log.js';
import { toast } from '../discovery/feedback.js';
import { scanReachFactor } from '../crew/crew-traits.js';

export function triggerScan(G) {
  const scan = G.scan;
  if (scan.cool > 0) return false;
  scan.active = true;
  scan.r = 0;
  scan.x = G.ship.x;
  scan.y = G.ship.y;
  scan.cool = SCAN.cooldown;
  scan.range = G.ship.scanRange * scanReachFactor(G);
  scan.found = 0;
  scan.heard = new Set();
  G.stats.scans += 1;
  G.audio?.scan();
  return true;
}

export function updateScan(G, dt) {
  const scan = G.scan;
  scan.cool = Math.max(0, scan.cool - dt);
  if (!scan.active) return;
  scan.r += SCAN.speed * dt;
  for (const s of G.sites) {
    if (s.lost || scan.heard.has(s.id)) continue;
    if (Math.hypot(s.x - scan.x, s.y - scan.y) - s.r > scan.r) continue;
    scan.heard.add(s.id);
    G.echoes.push({ siteId: s.id, born: G.t });
    if (!s.signal) {
      s.signal = true;
      const fresh = !s.revealed;
      s.revealed = true;
      if (fresh) s.revealedAt = G.t;
      scan.found += 1;
      if (!s.charted) addLog(G, 'contact', `Contact: ${s.name}, ${kindOf(s).label.toLowerCase()} — ${kindOf(s).scanHint}.`);
      if (fresh) G.stats.contacts += 1;
    }
  }
  if (scan.r >= scan.range) {
    scan.active = false;
    if (scan.found > 0) toast(G, `Scan: ${scan.found} new contact${scan.found > 1 ? 's' : ''}`, `+${scan.found}`, 'teal');
  }
}

export function liveEchoes(G) {
  G.echoes = G.echoes.filter((e) => G.t - e.born < SCAN.labelSeconds);
  return G.echoes;
}
