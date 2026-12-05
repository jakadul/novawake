// Bottom centre: the five hands of the Moth at a glance — portrait, first name, post, the trait they
// carry and a morale bar. A shaken crew member's trait is struck through: it is not working.

import { panel, heading, label, meter } from './panel-kit.js';
import { INK, TEAL, CORAL, AMBER, SLATE } from '../config/palette.js';
import { TRAITS, SHAKEN, UNEASY } from '../crew/crew-traits.js';
import { averageMorale } from '../crew/crew-roster.js';
import { drawPortrait } from '../render/crew-portrait.js';

export function drawCrewStrip(ctx, G, vw, vh) {
  const crew = G.crew;
  if (!crew || G.hideCrew) return;
  const w = 330, h = 82, x = 402, y = vh - h - 12;
  panel(ctx, x, y, w, h);
  const avg = averageMorale(G);
  heading(ctx, `Crew · ${crew.length} hands`, x + 10, y + 15, 10);
  label(ctx, `morale ${Math.round(avg)}%`, x + w - 10, y + 15, 10.5, avg < SHAKEN ? CORAL : avg < UNEASY ? AMBER : TEAL, 'right', 'bold');
  crew.forEach((c, i) => {
    const cx = x + 10 + i * 64;
    drawPortrait(ctx, c, cx + 12, y + 36, 12);
    label(ctx, c.name.split(' ')[0], cx + 28, y + 33, 10.5, INK, 'left', 'bold');
    label(ctx, c.role.toLowerCase(), cx + 28, y + 45, 9, SLATE);
    const off = c.morale < SHAKEN;
    label(ctx, TRAITS[c.trait].short, cx, y + 62, 8.5, off ? CORAL : TEAL, 'left', 'bold');
    if (off) {
      ctx.strokeStyle = CORAL;
      ctx.beginPath(); ctx.moveTo(cx, y + 59); ctx.lineTo(cx + 58, y + 59); ctx.stroke();
    }
    meter(ctx, cx, y + 68, 56, 5, c.morale / 100, c.morale < SHAKEN ? CORAL : c.morale < UNEASY ? AMBER : TEAL);
  });
}
