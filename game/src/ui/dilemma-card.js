// The dilemma card: the clock stops, the crew argue, and two answers sit side by side, each priced in
// fuel, hull, data, morale and the seconds it hands the nova front. Press 1 or 2.

import { panel, heading, title, label, keycap, wrap } from './panel-kit.js';
import { INK, TEAL, CORAL, SLATE } from '../config/palette.js';
import { font, SANS } from '../config/fonts.js';
import { forecastLines, gateMargin, nameCrew } from '../dilemmas/dilemma-forecast.js';
import { voicesFor } from '../crew/crew-voices.js';
import { crewMember } from '../crew/crew-roster.js';
import { drawPortrait } from '../render/crew-portrait.js';
import { fmtClock } from '../core/vec.js';

export function drawDilemmaCard(ctx, G, vw, vh) {
  const open = G.dilemma;
  if (!open) return;
  const d = open.def;
  ctx.fillStyle = 'rgba(10,8,20,0.5)';
  ctx.fillRect(0, 0, vw, vh);
  const w = 640, h = 318, x = vw / 2 - w / 2, y = vh / 2 - h / 2 + 10;
  panel(ctx, x, y, w, h, { accent: CORAL });
  const m = gateMargin(G);
  heading(ctx, `${d.kicker} · the clock is stopped · gate margin ${m < 0 ? '−' : ''}${fmtClock(Math.abs(m))}`, x + 20, y + 24, 10.5, CORAL);
  title(ctx, nameCrew(G, d.title), x + 20, y + 54, 24, INK);
  ctx.font = font(12.5, SANS);
  wrap(ctx, nameCrew(G, d.text), w - 40).slice(0, 2).forEach((line, i) => label(ctx, line, x + 20, y + 78 + i * 17, 12.5, INK));
  // Two crew voices, each with a portrait.
  voicesFor(G, d.id).forEach((v, i) => {
    const vx = x + 20 + i * 305, vy = y + 128;
    const member = crewMember(G, v.role);
    if (member) drawPortrait(ctx, member, vx + 14, vy, 14);
    label(ctx, `${v.who} · ${v.role.toLowerCase()}`, vx + 34, vy - 3, 10.5, SLATE, 'left', 'bold');
    ctx.font = font(11.5, SANS, 'italic');
    label(ctx, `“${wrap(ctx, v.line, 260)[0]}”`, vx + 34, vy + 12, 11.5, INK, 'left', 'italic');
  });
  d.options.forEach((opt, i) => {
    const bx = x + 20 + i * 305, by = y + 158, bw = 295, bh = 142;
    panel(ctx, bx, by, bw, bh, { fill: '#fbf5e6', edge: i === 0 ? TEAL : CORAL });
    keycap(ctx, String(i + 1), bx + 12, by + 26, 13);
    title(ctx, nameCrew(G, opt.label), bx + 42, by + 26, 16, INK);
    forecastLines(G, opt).slice(0, 4).forEach(([text, tone], k) => {
      label(ctx, text, bx + 14, by + 52 + k * 19, 11.5, tone === 'cost' ? CORAL : tone === 'gain' ? TEAL : SLATE, 'left', 'bold');
    });
    label(ctx, opt.gain ? `buys: ${opt.gain}` : 'buys: nothing but time', bx + 14, by + bh - 12, 10.5, SLATE, 'left', 'bold');
  });
}
