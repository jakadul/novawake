// Left, under the vitals: the expedition goal in words, and the next step with its distance and
// whether the nova front leaves time for it.

import { panel, heading, label, wrap } from './panel-kit.js';
import { CORAL, INK, TEAL, AMBER } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { GOAL_TEXT } from '../goals/objectives.js';
import { fmtClock } from '../core/vec.js';

export function drawObjective(ctx, G, step, x = 12, y = 170) {
  ctx.font = font(13, SANS, 'bold');
  const lines = wrap(ctx, GOAL_TEXT, 205);
  const h = 62 + lines.length * 16 + (step.route ? 16 : 0);
  panel(ctx, x, y, 232, h, { accent: CORAL });
  heading(ctx, 'Objective', x + 14, y + 18);
  ctx.fillStyle = INK;
  ctx.font = font(13, SANS, 'bold');
  lines.forEach((l, i) => ctx.fillText(l, x + 14, y + 36 + i * 16));
  const yy = y + 40 + lines.length * 16;
  label(ctx, `NEXT: ${step.label}`, x + 14, yy, 12, CORAL, 'left', 'bold');
  label(ctx, step.detail, x + 14, yy + 15, 11, INK);
  if (step.route) {
    const r = step.route;
    const tone = r.verdict === 'safe' ? TEAL : r.verdict === 'tight' ? AMBER : CORAL;
    label(ctx, `~${Math.round(r.fuel)} fuel · ${fmtClock(r.eta)} trip · front there ${fmtClock(r.novaIn)}`, x + 14, yy + 31, 10.5, tone, 'left', 'bold');
  }
  return y + h;
}
