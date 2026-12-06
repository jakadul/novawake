// Left, under the vitals: the expedition goal in words. The next hop, as a choice of three, sits under
// it (hud-route-options.js).

import { panel, heading, label, wrap } from './panel-kit.js';
import { CORAL, INK } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { GOAL_TEXT } from '../goals/objectives.js';

export function drawObjective(ctx, G, step, x = 12, y = 170) {
  ctx.font = font(13, SANS, 'bold');
  const lines = wrap(ctx, GOAL_TEXT, 205);
  const h = 30 + lines.length * 16;
  panel(ctx, x, y, 232, h, { accent: CORAL });
  heading(ctx, 'Objective', x + 14, y + 18);
  ctx.fillStyle = INK;
  ctx.font = font(13, SANS, 'bold');
  lines.forEach((l, i) => ctx.fillText(l, x + 14, y + 36 + i * 16));
  return y + h;
}
