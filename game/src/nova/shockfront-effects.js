// What the front does as it spreads: it burns the hull of a ship caught inside it,
// swallows every world it passes (charted or not) and announces each new stage.

import { NOVA, STAR } from '../config/tuning.js';
import { frontRadiusAt, stageAt } from './nova-clock.js';
import { addLog } from '../discovery/captains-log.js';
import { toast, say } from '../discovery/feedback.js';
import { damageHull } from '../ship/hull-integrity.js';
import { onWorldLost } from '../crew/crew-morale.js';
import { chronicle } from '../chronicle/run-chronicle.js';

export function updateShockfront(G, dt) {
  const R = frontRadiusAt(G.t);
  G.nova.radius = R;
  const stage = stageAt(G.t);
  if (stage.index !== G.nova.stage) {
    G.nova.stage = stage.index;
    G.nova.flash = 1.2;
    chronicle(G, 'nova', stage.name);
    addLog(G, 'nova', `Halcyon enters ${stage.name.toLowerCase()} — the front speeds up.`);
    say(G, stage.index === 2 ? 'Front is at full sprint now. No more sightseeing.' : 'Halcyon just shed another layer. The wake is faster.');
  }
  G.nova.flash = Math.max(0, G.nova.flash - dt);

  for (const s of G.sites) {
    if (s.lost) continue;
    if (Math.hypot(s.x - STAR.x, s.y - STAR.y) - s.r < R) {
      s.lost = true;
      G.stats.sitesLost += s.charted ? 0 : 1;
      if (s.revealed && !s.charted) {
        addLog(G, 'lost', `${s.name} lost to the nova, uncharted.`);
        toast(G, `${s.name} lost`, 'LOST', 'coral');
        onWorldLost(G);
        chronicle(G, 'lost', `${s.name} burned`, s);
      }
    }
  }

  const ship = G.ship;
  const d = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
  G.nova.shipGap = d - R;
  if (d < R) {
    damageHull(G, NOVA.hullBurnPerSec * ship.novaShield * dt, 'nova');
    G.stats.secondsInFront += dt;
  }
}
