// The discovery card: when a survey completes, the world's portrait, its name and kind, the lore line,
// what it paid, and the new contacts it pointed to. Fades after a few seconds; any key dismisses it.

import { panel, heading, title, label, chip, wrap, TONE } from './panel-kit.js';
import { INK, TEAL } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { kindOf } from '../world/site-kinds.js';
import { drawSite } from '../render/site-painter.js';

export const CARD_SECONDS = 5.5;

export function drawDiscoveryCard(ctx, G, vw, vh) {
  const card = G.card;
  if (!card) return;
  const age = G.t - card.born;
  if (age > CARD_SECONDS && !G.freezeCard) { G.card = null; return; }
  const a = G.freezeCard ? 1 : Math.min(1, age * 4, (CARD_SECONDS - age) * 2);
  const w = 430, h = 196, x = vw / 2 - w / 2 + 40, y = vh / 2 - h / 2 + 70;
  ctx.globalAlpha = a;
  panel(ctx, x, y, w, h, { accent: TEAL });
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 8, y + 8, 150, h - 16); ctx.clip();
  ctx.fillStyle = '#140f24';
  ctx.fillRect(x + 8, y + 8, 150, h - 16);
  const s = card.site;
  const k = 56 / Math.max(s.r, 30);
  ctx.translate(x + 83, y + h / 2);
  ctx.scale(k, k);
  ctx.translate(-s.x, -s.y);
  drawSite(ctx, s, G.t);
  ctx.restore();
  const tx = x + 172;
  heading(ctx, 'New world charted', tx, y + 24, 11, TEAL);
  title(ctx, s.name, tx, y + 50, 24, INK);
  label(ctx, kindOf(s).label, tx, y + 68, 12, '#6c6378', 'left', 'bold');
  ctx.font = font(12.5, SANS);
  ctx.fillStyle = INK;
  wrap(ctx, card.reward.lore, w - 186).slice(0, 2).forEach((l, i) => ctx.fillText(l, tx, y + 90 + i * 16));
  let cx = tx;
  let cy = y + 124;
  chip(ctx, `+${card.reward.data} DATA`, cx, cy, TONE.teal, 12);
  cx += 100;
  for (const g of card.reward.gains) {
    ctx.font = font(12, SANS, 'bold');
    const need = ctx.measureText(g.text).width + 16;
    if (cx + need > x + w - 10) { cx = tx; cy += 24; }
    cx += chip(ctx, g.text, cx, cy, TONE[g.tone] || TONE.teal, 12) + 6;
  }
  if (card.revealed.length) label(ctx, `→ ${card.revealed.map((r) => r.name).join(', ')} now on the chart`, tx, y + h - 14, 11, TEAL, 'left', 'bold');
  ctx.globalAlpha = 1;
}
