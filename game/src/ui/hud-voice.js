// Wren, the Moth's navigator, speaks in a strip at the bottom: warnings, praise and dry remarks.

import { panel, label, roundRect } from './panel-kit.js';
import { INK, TEAL } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';

export function drawVoice(ctx, G, vw, vh) {
  if (!G.voice) return;
  ctx.font = font(12.5, SANS, 'bold');
  const text = G.voice.line;
  const w = Math.min(560, ctx.measureText(text).width + 84);
  const x = vw / 2 - w / 2 + 40, y = vh - 54;
  const a = Math.min(1, (G.t - G.voice.born) * 5);
  ctx.globalAlpha = a;
  panel(ctx, x, y, w, 30);
  ctx.fillStyle = TEAL;
  roundRect(ctx, x + 4, y + 4, 50, 22, 3);
  ctx.fill();
  label(ctx, 'WREN', x + 29, y + 20, 11, '#fff8ec', 'center', 'bold');
  label(ctx, text, x + 62, y + 20, 12.5, INK, 'left', 'bold');
  ctx.globalAlpha = 1;
}
