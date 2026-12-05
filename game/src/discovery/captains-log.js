// The captain's log: every contact, survey, loss and warning in the order it happened, with its time stamp.

import { fmtClock } from '../core/vec.js';

export const LOG_ICONS = { contact: '◇', charted: '◆', key: '✦', fuel: '▲', lost: '✕', nova: '☼', hazard: '!', upgrade: '+', note: '·' };

export function addLog(G, kind, text, value = '') {
  G.log.unshift({ kind, text, value, at: G.t, stamp: fmtClock(G.t) });
  if (G.log.length > 60) G.log.length = 60;
}

export function recentLog(G, count) {
  return G.log.slice(0, count);
}
