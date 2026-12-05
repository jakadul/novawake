// Title screen: the name, the premise in two lines, the controls, and a new sector seed. Any key starts.

import { panel, title, label, keycap, heading } from './panel-kit.js';
import { CORAL, INK, TEAL } from '../config/palette.js';
import { TWIST, TWIST_SUB } from './hud-banner.js';
import { fmtInt } from '../core/vec.js';

export function drawTitle(ctx, G, vw, vh) {
  ctx.fillStyle = 'rgba(10,8,20,0.35)';
  ctx.fillRect(0, 0, vw, vh);
  const w = 540, h = 330, x = vw / 2 - w / 2, y = vh / 2 - h / 2;
  panel(ctx, x, y, w, h, { accent: CORAL });
  title(ctx, 'NOVAWAKE', vw / 2, y + 66, 52, INK, 'center');
  label(ctx, 'a space exploration game in the wake of a dying star', vw / 2, y + 92, 13, '#6c6378', 'center', 'bold');
  title(ctx, TWIST, vw / 2, y + 132, 18, CORAL, 'center');
  label(ctx, TWIST_SUB, vw / 2, y + 152, 11.5, INK, 'center');
  label(ctx, 'Halcyon is going nova. Scan, orbit and survey its worlds, recover 3 gate keys,', vw / 2, y + 180, 12, INK, 'center');
  label(ctx, 'and jump through the Far Gate before the front rolls over it.', vw / 2, y + 196, 12, INK, 'center');
  label(ctx, '5 sectors · 90 worlds · 10 kinds of site · 5 crew · 5 dilemmas · 5 refits · 3 nova stages', vw / 2, y + 214, 11.5, TEAL, 'center', 'bold');
  heading(ctx, 'Controls', x + 28, y + 228);
  const keys = [['RMB', 'plot'], ['LMB', 'burn'], ['W', 'thrust'], ['SPACE', 'scan'], ['E', 'survey'], ['M', 'chart']];
  let kx = x + 28;
  for (const [k, w2] of keys) {
    const kw = keycap(ctx, k, kx, y + 252, 11);
    label(ctx, w2, kx + kw + 5, y + 252, 11.5, INK);
    kx += kw + 62;
  }
  label(ctx, `sector ${G.seed}${G.bestEver ? ` · best ${fmtInt(G.bestEver)}` : ''}`, x + 28, y + h - 22, 11, '#6c6378', 'left', 'bold');
  label(ctx, 'press any key or click to launch', x + w - 24, y + h - 22, 13, TEAL, 'right', 'bold');
}
