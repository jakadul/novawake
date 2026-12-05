// The end sheet: how the run ended, the score broken down, the run's tally, the grade, and what next.

import { panel, title, label, heading } from './panel-kit.js';
import { CORAL, INK, TEAL } from '../config/palette.js';
import { font, SERIF } from '../config/fonts.js';
import { fmtInt, fmtClock } from '../core/vec.js';
import { SECTORS, SECTOR_NAMES } from '../goals/campaign.js';

export function drawEndScreen(ctx, G, vw, vh) {
  const e = G.ending;
  const res = G.result;
  if (!e || !res) return;
  ctx.fillStyle = 'rgba(10,8,20,0.6)';
  ctx.fillRect(0, 0, vw, vh);
  const w = 600, h = 420, x = vw / 2 - w / 2, y = vh / 2 - h / 2;
  const won = e.kind === 'escaped';
  panel(ctx, x, y, w, h, { accent: won ? TEAL : CORAL });
  title(ctx, e.title, vw / 2, y + 58, 38, won ? INK : CORAL, 'center');
  label(ctx, `${won ? `Sector ${G.campaign?.index || 1} of ${SECTORS} cleared · ` : ''}${e.subtitle}`, vw / 2, y + 84, 13, '#6c6378', 'center', 'bold');
  heading(ctx, 'Score sheet', x + 34, y + 118);
  res.parts.forEach(([k, v], i) => {
    label(ctx, k, x + 34, y + 140 + i * 20, 13, INK);
    label(ctx, fmtInt(v), x + 290, y + 140 + i * 20, 13, INK, 'right', 'bold');
  });
  heading(ctx, 'The run', x + 330, y + 118);
  const s = G.stats;
  const rows = [
    ['Worlds charted', s.charted], ['Plotted burns', s.burns], ['Δv spent', Math.round(s.dvSpent)],
    ['Fuel skimmed', Math.round(s.skimmed)], ['Lost to the nova', s.sitesLost], ['Time', fmtClock(G.t)],
  ];
  rows.forEach(([k, v], i) => {
    label(ctx, k, x + 330, y + 140 + i * 20, 13, INK);
    label(ctx, String(v), x + w - 34, y + 140 + i * 20, 13, INK, 'right', 'bold');
  });
  ctx.strokeStyle = 'rgba(35,28,44,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 34, y + 290); ctx.lineTo(x + w - 34, y + 290); ctx.stroke();
  title(ctx, `SCORE ${fmtInt(res.total)}`, x + 34, y + 336, 30, INK);
  ctx.strokeStyle = won ? TEAL : CORAL;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w - 90, y + 326, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = won ? TEAL : CORAL;
  ctx.font = font(44, SERIF, 'bold');
  ctx.textAlign = 'center';
  ctx.fillText(res.grade, x + w - 90, y + 342);
  const c = G.campaign || { index: 1, banked: 0 };
  label(ctx, `campaign ${fmtInt(c.banked + res.total)} · best run ${fmtInt(G.best || res.total)}`, x + 34, y + 362, 12, '#6c6378', 'left', 'bold');
  const flyOn = won && c.index < SECTORS;
  label(ctx, flyOn ? `N — fly on to sector ${c.index + 1} of ${SECTORS}: ${SECTOR_NAMES[c.index]} (refits kept, faster nova)` : `R — new campaign (seed ${G.seed + 1})   ·   T — title`,
    vw / 2, y + h - 20, 12.5, flyOn ? TEAL : INK, 'center', 'bold');
}
