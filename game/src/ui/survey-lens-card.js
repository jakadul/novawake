// The survey card beside the lens: the world's name and kind, the survey's progress, and each reading
// as it comes in. Let go of E and the survey slips back, so the card says so.

import { panel, heading, title, label, meter, keycap } from './panel-kit.js';
import { TEAL, INK, CORAL } from '../config/palette.js';
import { kindOf } from '../world/site-kinds.js';
import { surveyReadings } from '../discovery/survey-readings.js';
import { lensSite } from '../render/survey-lens.js';
import { secondsUntilFront } from '../nova/nova-clock.js';
import { fmtClock } from '../core/vec.js';

export function drawSurveyCard(ctx, G, vw, vh) {
  const site = lensSite(G);
  if (!site) return;
  const w = 316, h = 236, x = vw - w - 24, y = vh / 2 - h / 2 + 20;
  panel(ctx, x, y, w, h, { accent: TEAL });
  heading(ctx, 'Surveying', x + 18, y + 22, 11, TEAL);
  label(ctx, `${Math.floor(G.survey.progress * 100)}%`, x + w - 16, y + 22, 13, TEAL, 'right', 'bold');
  title(ctx, site.name, x + 18, y + 52, 24, INK);
  label(ctx, kindOf(site).label, x + 18, y + 70, 12, '#6c6378', 'left', 'bold');
  meter(ctx, x + 18, y + 80, w - 36, 8, G.survey.progress, TEAL);
  surveyReadings(site, G.survey.progress).forEach(([k, v], i) => {
    const yy = y + 110 + i * 26;
    label(ctx, k.toUpperCase(), x + 18, yy, 10.5, '#6c6378', 'left', 'bold');
    label(ctx, v || '· · ·', x + 86, yy, 12, v ? (k === 'Worth' ? TEAL : INK) : '#a99fb0', 'left', v ? 'bold' : '');
  });
  const doom = secondsUntilFront(site.x, site.y, G.t);
  const kw = keycap(ctx, 'E', x + 18, y + h - 16, 10);
  label(ctx, 'hold · let go and it slips back', x + 24 + kw, y + h - 16, 11, INK);
  if (doom < 90) label(ctx, `front ${fmtClock(doom)}`, x + w - 16, y + h - 16, 11, CORAL, 'right', 'bold');
}
