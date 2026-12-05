// The end sheet: how the run ended, the score broken down, the run's tally, the crew at the gate,
// a timeline of the moments that shaped it, and the costliest miss with how early you were warned.

import { panel, title, label, heading, meter } from './panel-kit.js';
import { CORAL, INK, TEAL, AMBER, SLATE } from '../config/palette.js';
import { font, SERIF } from '../config/fonts.js';
import { fmtInt, fmtClock } from '../core/vec.js';
import { SECTORS, SECTOR_NAMES } from '../goals/campaign.js';
import { drawTimeline } from './end-timeline.js';
import { diagnoseRun } from '../chronicle/loss-diagnosis.js';
import { drawPortrait } from '../render/crew-portrait.js';
import { moodWord, SHAKEN } from '../crew/crew-traits.js';

export function drawEndScreen(ctx, G, vw, vh) {
  const e = G.ending;
  const res = G.result;
  if (!e || !res) return;
  ctx.fillStyle = 'rgba(10,8,20,0.62)';
  ctx.fillRect(0, 0, vw, vh);
  const w = 900, h = 560, x = vw / 2 - w / 2, y = vh / 2 - h / 2;
  const won = e.kind === 'escaped';
  panel(ctx, x, y, w, h, { accent: won ? TEAL : CORAL });
  title(ctx, e.title, x + 30, y + 52, 36, won ? INK : CORAL);
  label(ctx, `${won ? `Sector ${G.campaign?.index || 1} of ${SECTORS} cleared · ` : ''}${e.subtitle}`, x + 32, y + 76, 13, SLATE, 'left', 'bold');

  heading(ctx, 'Score sheet', x + 30, y + 110);
  res.parts.forEach(([k, v], i) => {
    label(ctx, k, x + 30, y + 130 + i * 19, 12.5, INK);
    label(ctx, fmtInt(v), x + 250, y + 130 + i * 19, 12.5, INK, 'right', 'bold');
  });
  heading(ctx, 'The run', x + 285, y + 110);
  const s = G.stats;
  const rows = [
    ['Worlds charted', s.charted], ['Plotted burns', s.burns], ['Δv spent', Math.round(s.dvSpent)],
    ['Dilemmas answered', (G.choices || []).length], ['Lost to the nova', s.sitesLost], ['Time', fmtClock(G.t)],
  ];
  rows.forEach(([k, v], i) => {
    label(ctx, k, x + 285, y + 130 + i * 19, 12.5, INK);
    label(ctx, String(v), x + 500, y + 130 + i * 19, 12.5, INK, 'right', 'bold');
  });

  heading(ctx, 'The crew at the end', x + 540, y + 110);
  (G.crew || []).forEach((c, i) => {
    const cy = y + 132 + i * 25;
    drawPortrait(ctx, c, x + 552, cy - 4, 10);
    label(ctx, c.name, x + 570, cy, 12, INK, 'left', 'bold');
    label(ctx, `${c.role.toLowerCase()} · ${moodWord(c.morale)}`, x + 700, cy, 11, c.morale < SHAKEN ? CORAL : SLATE);
    meter(ctx, x + 800, cy - 8, 68, 7, c.morale / 100, c.morale < SHAKEN ? CORAL : c.morale < 55 ? AMBER : TEAL);
  });

  drawTimeline(ctx, G, x + 30, y + 285, w - 60);

  ctx.strokeStyle = 'rgba(35,28,44,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 30, y + 380); ctx.lineTo(x + w - 30, y + 380); ctx.stroke();
  title(ctx, `SCORE ${fmtInt(res.total)}`, x + 30, y + 424, 32, INK);
  const c = G.campaign || { index: 1, banked: 0 };
  label(ctx, `campaign ${fmtInt(c.banked + res.total)} · best run ${fmtInt(G.best || res.total)}`, x + 32, y + 446, 12, SLATE, 'left', 'bold');
  ctx.strokeStyle = won ? TEAL : CORAL;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w - 80, y + 420, 36, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = won ? TEAL : CORAL;
  ctx.font = font(40, SERIF, 'bold');
  ctx.textAlign = 'center';
  ctx.fillText(res.grade, x + w - 80, y + 434);

  const miss = diagnoseRun(G);
  ctx.fillStyle = miss.cost ? 'rgba(224,86,59,0.12)' : 'rgba(43,143,138,0.12)';
  ctx.fillRect(x + 30, y + 466, w - 60, 46);
  ctx.fillStyle = miss.cost ? CORAL : TEAL;
  ctx.fillRect(x + 30, y + 466, 4, 46);
  label(ctx, (miss.cost ? 'COSTLIEST MISS · ' : '') + miss.headline, x + 44, y + 485, 12.5, miss.cost ? CORAL : TEAL, 'left', 'bold');
  label(ctx, miss.detail, x + 44, y + 503, 11.5, INK);

  const flyOn = won && c.index < SECTORS;
  label(ctx, flyOn ? `N — fly on to sector ${c.index + 1} of ${SECTORS}: ${SECTOR_NAMES[c.index]} (crew and refits kept, faster nova)` : `R — new campaign (seed ${G.seed + 1})   ·   T — title`,
    vw / 2, y + h - 16, 12.5, flyOn ? TEAL : INK, 'center', 'bold');
}
