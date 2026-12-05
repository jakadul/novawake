// Top right: the live score and the THIS RUN tally.

import { panel, heading, label } from './panel-kit.js';
import { INK } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { liveScore } from '../goals/scoring.js';
import { runStatRows } from '../goals/run-stats.js';
import { fmtInt } from '../core/vec.js';

export function drawRunStats(ctx, G, vw) {
  const w = 200, x = vw - w - 12, y = 12;
  const rows = runStatRows(G);
  const h = 62 + rows.length * 17;
  panel(ctx, x, y, w, h);
  heading(ctx, 'Score', x + 12, y + 18);
  ctx.fillStyle = INK;
  ctx.font = font(26, SANS, 'bold');
  ctx.textAlign = 'right';
  ctx.fillText(fmtInt(liveScore(G)), x + w - 12, y + 30);
  heading(ctx, 'This run', x + 12, y + 50);
  rows.forEach(([k, v], i) => {
    label(ctx, k, x + 12, y + 68 + i * 17, 12, INK);
    label(ctx, v, x + w - 12, y + 68 + i * 17, 12, INK, 'right', 'bold');
  });
  return y + h;
}
