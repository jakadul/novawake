// How a run ends: through the Far Gate with every key, burned up in the nova's wake, or broken apart.

import { GATE, STAR } from '../config/tuning.js';
import { frontRadiusAt, secondsUntilFront } from '../nova/nova-clock.js';
import { say } from '../discovery/feedback.js';
import { addLog } from '../discovery/captains-log.js';
import { scoreRun } from './scoring.js';
import { saveBest } from '../core/best-score.js';
import { chronicle } from '../chronicle/run-chronicle.js';

export function checkEndings(G) {
  if (G.ending) return;
  const ship = G.ship;
  const atGate = Math.hypot(ship.x - G.gate.x, ship.y - G.gate.y) < G.gate.r;
  if (atGate && G.keys >= GATE.keysNeeded) {
    finish(G, 'escaped', 'THROUGH THE FAR GATE', `${G.keys} keys turned · ${G.stats.charted} worlds charted`, secondsUntilFront(G.gate.x, G.gate.y, G.t));
    return;
  }
  if (atGate && !G.flags.gateSealedSaid) {
    G.flags.gateSealedSaid = true;
    say(G, `The gate will not open: ${G.keys} of ${GATE.keysNeeded} keys. We need ${GATE.keysNeeded - G.keys} more.`);
  }
  if (!atGate) G.flags.gateSealedSaid = false;
  if (ship.hull <= 0) {
    const nova = G.stats.lastDamage === 'nova';
    finish(G, nova ? 'consumed' : 'wrecked', nova ? 'CONSUMED BY THE NOVA' : 'HULL BROKEN', nova ? 'The wake caught the Moth.' : 'The Moth came apart.', 0);
    return;
  }
  const gateDist = Math.hypot(G.gate.x - STAR.x, G.gate.y - STAR.y);
  if (frontRadiusAt(G.t) > gateDist) finish(G, 'consumed', 'THE GATE IS GONE', 'The front reached the Far Gate first.', 0);
}

function finish(G, kind, title, subtitle, margin) {
  G.ending = { kind, title, subtitle, margin, at: G.t };
  chronicle(G, kind === 'escaped' ? 'gate' : 'lost', kind === 'escaped' ? 'Through the gate' : title.toLowerCase());
  addLog(G, kind === 'escaped' ? 'key' : 'lost', kind === 'escaped' ? 'Jumped through the Far Gate. Halcyon is behind us.' : subtitle);
  G.result = scoreRun(G);
  G.best = saveBest(G.result.total);
  G.mode = 'end';
  G.audio?.ending(kind === 'escaped');
}
