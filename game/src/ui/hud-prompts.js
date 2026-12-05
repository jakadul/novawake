// Context prompts above the voice strip: orbit and survey progress, skimming, low fuel, inside the front.

import { panel, label, meter, keycap } from './panel-kit.js';
import { TEAL, CORAL, AMBER, INK } from '../config/palette.js';
import { orbitedSite } from '../ship/orbit-lock.js';
import { kindOf } from '../world/site-kinds.js';

export function drawPrompts(ctx, G, vw, vh) {
  const x = vw / 2 - 150 + 40, y = vh - 102, w = 300, h = 40;
  const site = orbitedSite(G);
  if (site && !site.charted) {
    panel(ctx, x, y, w, h, { accent: TEAL });
    label(ctx, `IN ORBIT · ${site.name.toUpperCase()}`, x + 14, y + 16, 12, TEAL, 'left', 'bold');
    label(ctx, kindOf(site).label, x + w - 12, y + 16, 11, INK, 'right');
    if (G.survey.progress > 0) meter(ctx, x + 14, y + 23, w - 28, 9, G.survey.progress, TEAL);
    else {
      const kw = keycap(ctx, 'E', x + 14, y + 33, 10);
      label(ctx, 'hold to survey', x + 20 + kw, y + 33, 11.5, INK, 'left', 'bold');
    }
    return;
  }
  if (site && site.charted) {
    panel(ctx, x, y, w, h, { accent: TEAL });
    label(ctx, `IN ORBIT · ${site.name.toUpperCase()} · CHARTED`, x + 14, y + 16, 12, TEAL, 'left', 'bold');
    label(ctx, 'plot a burn (RMB) to move on', x + 14, y + 32, 11.5, INK);
    return;
  }
  if (G.skim) {
    panel(ctx, x, y, w, h, { accent: AMBER });
    label(ctx, `SKIMMING ${G.skim.site.name.toUpperCase()}`, x + 14, y + 16, 12, AMBER, 'left', 'bold');
    label(ctx, 'fuel rising · hull scorching', x + 14, y + 32, 11.5, INK);
    return;
  }
  if (G.nova.shipGap < 0) {
    panel(ctx, x, y, w, h, { accent: CORAL });
    label(ctx, 'INSIDE THE NOVA FRONT', x + 14, y + 16, 12, CORAL, 'left', 'bold');
    label(ctx, 'burn outward now — the hull is cooking', x + 14, y + 32, 11.5, INK);
  }
}
