// Bottom right: the control strip, always visible, so every action has its key in view.

import { panel, keycap, label, heading } from './panel-kit.js';
import { INK } from '../config/palette.js';

const CONTROLS = [
  ['RMB', 'plot a burn'], ['LMB', 'commit burn'], ['W', 'thrust'], ['S', 'brake'],
  ['SPACE', 'scan pulse'], ['E', 'survey (hold)'], ['M', 'sector chart'], ['P', 'pause'],
];

export function drawControls(ctx, vw, vh) {
  const w = 276, h = 112, x = vw - w - 12, y = vh - h - 12;
  panel(ctx, x, y, w, h);
  heading(ctx, 'Controls', x + 12, y + 17);
  CONTROLS.forEach(([k, what], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const xx = x + 12 + col * 134, yy = y + 40 + row * 20;
    const kw = keycap(ctx, k, xx, yy, 10);
    label(ctx, what, xx + kw + 6, yy, 11, INK);
  });
}
