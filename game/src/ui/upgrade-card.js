// The refit choice: two salvaged parts buy one of three upgrades. The game pauses until you pick 1, 2 or 3.

import { panel, heading, title, label, keycap } from './panel-kit.js';
import { INK, TEAL, CORAL } from '../config/palette.js';

export function drawUpgradeCard(ctx, G, vw, vh) {
  const offer = G.pendingUpgrade;
  if (!offer || G.card) return;
  ctx.fillStyle = 'rgba(10,8,20,0.55)';
  ctx.fillRect(0, 0, vw, vh);
  const w = 560, h = 210, x = vw / 2 - w / 2, y = vh / 2 - h / 2;
  panel(ctx, x, y, w, h, { accent: TEAL });
  heading(ctx, 'Refit · two salvaged parts', x + 18, y + 24, 11, TEAL);
  title(ctx, 'Choose one upgrade for the Moth', x + 18, y + 50, 20, INK);
  offer.forEach((u, i) => {
    const bx = x + 18 + i * 178, by = y + 70, bw = 166, bh = 118;
    panel(ctx, bx, by, bw, bh, { fill: '#fbf5e6' });
    keycap(ctx, String(i + 1), bx + 10, by + 24, 12);
    title(ctx, u.name, bx + 38, by + 24, 14, i === 0 ? CORAL : INK);
    label(ctx, u.text, bx + 10, by + 54, 11.5, INK);
    label(ctx, 'press ' + (i + 1), bx + 10, by + bh - 12, 10.5, '#6c6378', 'left', 'bold');
  });
}
