// Bottom left: the captain's log — the latest finds, contacts and losses, newest first, with time stamps.

import { panel, heading, label } from './panel-kit.js';
import { INK, TEAL, CORAL, AMBER, SLATE } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { LOG_ICONS, recentLog } from '../discovery/captains-log.js';

const TONES = { contact: SLATE, charted: TEAL, key: AMBER, fuel: AMBER, lost: CORAL, nova: CORAL, hazard: CORAL, upgrade: TEAL, note: SLATE };

export function drawLog(ctx, G, vh, count = 6) {
  const w = 380, h = 34 + count * 22, x = 12, y = vh - h - 12;
  panel(ctx, x, y, w, h);
  heading(ctx, "Captain's log", x + 12, y + 18);
  label(ctx, `${G.log.length} entries`, x + w - 12, y + 18, 10, SLATE, 'right');
  const entries = recentLog(G, count);
  entries.forEach((e, i) => {
    const yy = y + 40 + i * 22;
    ctx.globalAlpha = 1 - i * 0.09;
    ctx.fillStyle = TONES[e.kind] || INK;
    ctx.font = font(13, SANS, 'bold');
    ctx.textAlign = 'left';
    ctx.fillText(LOG_ICONS[e.kind] || '·', x + 12, yy);
    label(ctx, e.stamp, x + 28, yy, 10, SLATE);
    ctx.font = font(12, SANS, i === 0 ? 'bold' : '');
    ctx.fillStyle = INK;
    let text = e.text;
    const maxW = w - 110;
    while (ctx.measureText(text).width > maxW && text.length > 8) text = text.slice(0, -2);
    if (text !== e.text) text = text.trimEnd() + '…';
    ctx.fillText(text, x + 62, yy);
    if (e.value) label(ctx, e.value, x + w - 12, yy, 12, TEAL, 'right', 'bold');
  });
  ctx.globalAlpha = 1;
}
