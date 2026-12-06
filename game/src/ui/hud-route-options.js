// Left column, under the objective: the next hop as a choice. Three sites, what each pays, and what the
// trip costs in fuel and time against the nova front — teal safe, amber tight, coral risky or short.

import { panel, heading, label } from './panel-kit.js';
import { TEAL, AMBER, CORAL, INK } from '../config/palette.js';
import { routeOptions } from '../goals/route-options.js';
import { fmtClock } from '../core/vec.js';
import { waypointTarget } from '../navigation/waypoint.js';

const TONE = { safe: TEAL, tight: AMBER, risky: CORAL, short: CORAL };

export function drawRouteOptions(ctx, G, x, y) {
  const opts = routeOptions(G, 3);
  if (!opts.length) return y;
  const w = 232, h = 26 + opts.length * 32;
  panel(ctx, x, y, w, h, { accent: AMBER });
  heading(ctx, 'Choose the next hop', x + 14, y + 17);
  const tg = waypointTarget(G);
  opts.forEach(({ site, route, payoff }, i) => {
    const yy = y + 36 + i * 32;
    const picked = tg && tg.id === site.id;
    label(ctx, `${picked ? '▸ ' : ''}${site.name}`, x + 14, yy, 12, INK, 'left', 'bold');
    label(ctx, payoff, x + w - 12, yy, 11, payoff === 'KEY ✦' ? AMBER : TEAL, 'right', 'bold');
    label(ctx, `${Math.round(route.fuel)} fuel · ${fmtClock(route.eta)} trip · front ${fmtClock(route.novaIn)}`, x + 14, yy + 14, 10.5, TONE[route.verdict], 'left', 'bold');
  });
  return y + h;
}
