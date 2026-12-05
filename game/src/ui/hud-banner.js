// The rule banner under the nova clock: the game's one twist in a sentence, shown at the start of a run
// and whenever a burn plan is drawn for the first time.

import { panel, label, title } from './panel-kit.js';
import { CORAL, INK } from '../config/palette.js';

export const TWIST = 'PLOT THE ARC, THEN BURN';
export const TWIST_SUB = 'Gravity bends every path. Hold right mouse to preview a burn, click to commit it.';

export function drawBanner(ctx, G, vw) {
  const show = G.banner ?? (G.t < 22 ? 1 : 0);
  if (!show) return;
  const w = 520, h = 52, x = vw / 2 - w / 2, y = 110;
  ctx.globalAlpha = typeof show === 'number' ? Math.min(1, show) : 1;
  panel(ctx, x, y, w, h, { edge: CORAL });
  title(ctx, TWIST, vw / 2, y + 23, 18, CORAL, 'center');
  label(ctx, TWIST_SUB, vw / 2, y + 42, 11.5, INK, 'center');
  ctx.globalAlpha = 1;
}
