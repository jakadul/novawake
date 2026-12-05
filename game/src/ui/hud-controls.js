// Bottom right: the control strip, open by default so every action has its key in view; H folds it into
// one keycap line when the player wants the whole sky.

import { panel, keycap, label, heading } from './panel-kit.js';
import { INK } from '../config/palette.js';

const CONTROLS = [
  ['RMB', 'plot a burn'], ['LMB', 'commit burn'], ['W', 'thrust'], ['S', 'brake'],
  ['SPACE', 'scan pulse'], ['E', 'survey (hold)'], ['M', 'sector chart'], ['P', 'pause'], ['H', 'fold this panel'],
];

export function controlsOpen(G) {
  return G.showControls ?? true;
}

export function drawControls(ctx, G, vw, vh) {
  if (!controlsOpen(G)) {
    const x = vw - 12, y = vh - 18;
    label(ctx, 'controls', x, y, 11, '#f1e7d0', 'right', 'bold');
    keycap(ctx, 'H', x - 76, y, 10);
    return;
  }
  const w = 276, h = 132, x = vw - w - 12, y = vh - h - 12;
  panel(ctx, x, y, w, h);
  heading(ctx, 'Controls', x + 12, y + 17);
  CONTROLS.forEach(([k, what], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const xx = x + 12 + col * 134, yy = y + 40 + row * 20;
    const kw = keycap(ctx, k, xx, yy, 10);
    label(ctx, what, xx + kw + 6, yy, 11, INK);
  });
}
