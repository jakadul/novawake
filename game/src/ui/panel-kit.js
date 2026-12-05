// Drawing kit for the HUD: cream chart-paper panels with an ink border, section headers, meters,
// key caps and wrapped text. Every panel in the game is built from these.

import { PAPER_DIM, PAPER_EDGE, INK, CORAL, SLATE } from '../config/palette.js';
import { font, SANS, SERIF } from '../config/fonts.js';

export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = opts.fill || PAPER_DIM;
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = opts.edge || PAPER_EDGE;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 5);
  ctx.stroke();
  if (opts.accent) {
    ctx.fillStyle = opts.accent;
    ctx.fillRect(x + 1, y + 1, 4, h - 2);
  }
}

export function heading(ctx, text, x, y, size = 11, color = SLATE) {
  ctx.fillStyle = color;
  ctx.font = font(size, SANS, 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(spaced(text), x, y);
}

export function title(ctx, text, x, y, size = 18, color = INK, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = font(size, SERIF, 'bold');
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function label(ctx, text, x, y, size = 12, color = INK, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = font(size, SANS, weight);
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function meter(ctx, x, y, w, h, frac, color, back = 'rgba(35,28,44,0.15)') {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = 'rgba(35,28,44,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function keycap(ctx, key, x, y, size = 11) {
  ctx.font = font(size, SANS, 'bold');
  const w = Math.max(18, ctx.measureText(key).width + 10);
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, x, y - size - 3, w, size + 8, 3);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(key, x + w / 2, y + 1);
  return w;
}

export function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function chip(ctx, text, x, y, color = CORAL, size = 11) {
  ctx.font = font(size, SANS, 'bold');
  const w = ctx.measureText(text).width + 12;
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, size + 8, 3);
  ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 6, y + size + 3);
  return w;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function spaced(text) {
  return text.toUpperCase().split('').join(' ');
}

export const TONE = { teal: '#2b8f8a', coral: CORAL, amber: '#c98219', moss: '#5d8a3a', slate: SLATE };
