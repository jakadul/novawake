// Top-left: the Moth's vitals — fuel, hull, survey data, gate keys and salvaged parts.

import { panel, title, label, meter, heading } from './panel-kit.js';
import { CORAL, TEAL, AMBER, INK, MOSS } from '../config/palette.js';
import { GATE } from '../config/tuning.js';
import { fmtInt } from '../core/vec.js';
import { PARTS_PER_UPGRADE } from '../ship/ship-upgrades.js';
import { font, SANS } from '../config/fonts.js';
import { SECTORS } from '../goals/campaign.js';

export function drawVitals(ctx, G, x = 12, y = 12) {
  const s = G.ship;
  panel(ctx, x, y, 232, 150);
  title(ctx, 'NOVAWAKE', x + 12, y + 24, 16);
  label(ctx, `sector ${G.campaign?.index || 1} of ${SECTORS}`, x + 220, y + 22, 10.5, '#6c6378', 'right', 'bold');
  const row = (name, val, max, color, yy, low) => {
    heading(ctx, name, x + 12, yy, 11, low ? CORAL : '#6c6378');
    label(ctx, `${Math.round(val)} / ${Math.round(max)}`, x + 220, yy, 12, low ? CORAL : INK, 'right', 'bold');
    meter(ctx, x + 12, yy + 5, 208, 9, val / max, color);
  };
  row('Fuel', s.fuel, s.fuelMax, AMBER, y + 46, s.fuel / s.fuelMax < 0.25);
  row('Hull', s.hull, s.hullMax, s.hull / s.hullMax < 0.3 ? CORAL : MOSS, y + 76, s.hull / s.hullMax < 0.3);
  heading(ctx, 'Data', x + 12, y + 112);
  ctx.fillStyle = TEAL;
  ctx.font = font(22, SANS, 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(fmtInt(G.data), x + 12, y + 138);
  heading(ctx, 'Keys', x + 112, y + 112);
  for (let k = 0; k < GATE.keysNeeded; k++) {
    const lit = k < G.keys;
    ctx.fillStyle = lit ? AMBER : 'rgba(35,28,44,0.2)';
    ctx.font = font(22, SANS, 'bold');
    ctx.fillText(lit ? '✦' : '✧', x + 112 + k * 24, y + 138);
  }
  label(ctx, `${Math.min(G.keys, GATE.keysNeeded)}/${GATE.keysNeeded}`, x + 220, y + 136, 13, INK, 'right', 'bold');
  label(ctx, `parts ${G.parts}/${PARTS_PER_UPGRADE}`, x + 220, y + 112, 10, '#6c6378', 'right');
}
