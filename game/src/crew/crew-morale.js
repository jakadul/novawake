// Morale moves with what happens to the run: charted worlds and keys lift it, worlds burned uncharted and
// hull damage wear it down, and each hand feels their own fear twice as hard. A trait goes dark at SHAKEN.

import { moraleLossFactor, SHAKEN, TRAITS } from './crew-traits.js';
import { firstName } from './crew-roster.js';
import { addLog } from '../discovery/captains-log.js';
import { clamp } from '../core/vec.js';

export function shiftMorale(G, amount, fear = '') {
  if (!G.crew) return;
  for (const c of G.crew) {
    let d = amount * (fear && c.fear === fear ? 2 : 1);
    if (d < 0) d *= moraleLossFactor(G);
    const was = c.morale;
    c.morale = clamp(c.morale + d, 0, 100);
    if (was >= SHAKEN && c.morale < SHAKEN) {
      addLog(G, 'hazard', `${firstName(c)} is shaken — ${TRAITS[c.trait].label.toLowerCase()} lost until spirits lift.`);
    } else if (was < SHAKEN && c.morale >= SHAKEN) {
      addLog(G, 'note', `${firstName(c)} is back on form: ${TRAITS[c.trait].text}.`);
    }
  }
}

export function onWorldCharted(G, site, key) {
  shiftMorale(G, key ? 6 : 2);
}

export function onWorldLost(G) {
  shiftMorale(G, -6, 'lost worlds');
}

export function onHullHit(G, amount) {
  if (amount >= 10) shiftMorale(G, -3, 'a broken hull');
}

export function onTankLow(G) {
  shiftMorale(G, -5, 'running dry');
}
