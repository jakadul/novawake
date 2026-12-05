// The burn plan card beside the cursor while plotting: Δv, fuel before and after, how the arc ends and
// when, the closest pass to the waypoint, and any hazard on the way. LMB commits it.

import { panel, heading, label, keycap } from './panel-kit.js';
import { CORAL, TEAL, INK, AMBER } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { fmtDist, fmtClock } from '../core/vec.js';
import { waypointTarget } from '../navigation/waypoint.js';
import { controlsOpen } from './hud-controls.js';

const ENDS = {
  orbit: (e) => [`ORBIT ✓ ${e.site.name}`, TEAL],
  impact: (e) => [`IMPACT ✕ ${e.site.name}`, CORAL],
  nova: () => ['INTO THE FRONT ✕', CORAL],
  gate: () => ['THROUGH THE GATE ✓', AMBER],
  drift: () => ['free drift', INK],
};

export function drawBurnReadout(ctx, G, mx, my, vw, vh) {
  const plan = G.plan;
  if (!plan.active || !plan.path) return;
  // Docked in the right column above the controls (or the bottom, once they fold), so it never hides the arc.
  const w = 276, h = 132;
  const x = vw - w - 12, y = vh - (controlsOpen(G) ? 144 : 34) - h - 8;
  panel(ctx, x, y, w, h, { accent: '#ff7a52' });
  heading(ctx, 'Burn plan', x + 14, y + 18, 11, CORAL);
  label(ctx, `Δv ${Math.round(plan.dv)}`, x + w - 12, y + 18, 13, INK, 'right', 'bold');
  const f0 = G.ship.fuel, f1 = Math.max(0, f0 - plan.cost);
  label(ctx, `Fuel ${Math.round(f0)} → ${Math.round(f1)}`, x + 14, y + 38, 13, INK, 'left', 'bold');
  label(ctx, `-${Math.round(plan.cost)}${plan.short ? ' (all we have)' : ''}`, x + w - 12, y + 38, 13, CORAL, 'right', 'bold');
  const e = plan.path.end;
  const [txt, tone] = ENDS[e.kind](e);
  label(ctx, 'Ends', x + 14, y + 58, 11, '#6c6378', 'left', 'bold');
  ctx.font = font(13, SANS, 'bold');
  ctx.fillStyle = tone;
  ctx.textAlign = 'left';
  ctx.fillText(txt, x + 50, y + 58);
  label(ctx, e.kind === 'drift' ? `${Math.round(plan.path.seconds)}s+` : `in ${fmtClock(e.t)}`, x + w - 12, y + 58, 12, INK, 'right', 'bold');
  const tg = waypointTarget(G);
  if (tg && plan.path.closest) {
    label(ctx, `Closest to ${tg.name}: ${fmtDist(plan.path.closest.dist)} at ${fmtClock(plan.path.closest.t)}`, x + 14, y + 78, 11.5, INK);
  } else {
    label(ctx, 'No waypoint · set one on the chart (M)', x + 14, y + 78, 11.5, '#6c6378');
  }
  label(ctx, plan.path.rockAt ? `⚠ crosses the belt at ${fmtClock(plan.path.rockAt.t)}` : 'clear of rocks', x + 14, y + 96, 11.5, plan.path.rockAt ? AMBER : TEAL, 'left', 'bold');
  const kw = keycap(ctx, 'LMB', x + 14, y + 120, 10);
  label(ctx, 'commit burn', x + 20 + kw, y + 120, 11, INK, 'left', 'bold');
}
