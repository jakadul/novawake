// Score toasts stacked under the objective: what just happened and what it was worth.

import { label, roundRect, TONE } from './panel-kit.js';
import { font, SANS } from '../config/fonts.js';

export function drawToasts(ctx, G, x, y, max = 5) {
  G.toasts.slice(0, max).forEach((t, i) => {
    const age = G.t - t.born;
    const slide = Math.min(1, age * 6);
    ctx.globalAlpha = Math.min(1, (6 - age) * 1.2);
    const yy = y + i * 26;
    const xx = x + (1 - slide) * 30;
    ctx.font = font(12, SANS, 'bold');
    const vw = t.value ? ctx.measureText(t.value).width + 12 : 0;
    const tw = ctx.measureText(t.text).width + 14;
    ctx.fillStyle = 'rgba(241,231,208,0.95)';
    roundRect(ctx, xx, yy, vw + tw, 21, 3);
    ctx.fill();
    if (t.value) {
      ctx.fillStyle = TONE[t.tone] || TONE.teal;
      roundRect(ctx, xx, yy, vw, 21, 3);
      ctx.fill();
      label(ctx, t.value, xx + 6, yy + 15, 12, '#fff8ec', 'left', 'bold');
    }
    label(ctx, t.text, xx + vw + 7, yy + 15, 12, '#231c2c', 'left', 'bold');
  });
  ctx.globalAlpha = 1;
}
