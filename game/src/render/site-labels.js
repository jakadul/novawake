// Name plates under sites: the name and a status chip — CHARTED, KEY, LOST — or a question mark for a
// site nobody has scanned yet. Floating "+140 DATA" numbers rise from surveyed worlds.

import { font, SANS, SERIF } from '../config/fonts.js';
import { TEAL, CORAL, AMBER, PAPER } from '../config/palette.js';
import { isKeySite } from '../world/site-kinds.js';
import { onScreen } from './camera.js';
import { secondsUntilFront } from '../nova/nova-clock.js';
import { fmtClock } from '../core/vec.js';

export function drawSiteLabels(ctx, G, cam) {
  const z = 1 / cam.zoom;
  ctx.textAlign = 'center';
  for (const s of G.sites) {
    if (!onScreen(cam, s.x, s.y, s.r + 400)) continue;
    const y = s.y + s.r + 26 * z;
    if (!s.revealed) {
      ctx.fillStyle = 'rgba(241,231,208,0.55)';
      ctx.font = font(14 * z, SANS, 'bold');
      ctx.fillText('? unknown signal', s.x, y);
      continue;
    }
    ctx.font = font(16 * z, SERIF, 'bold');
    ctx.fillStyle = s.lost ? '#ff9a6a' : PAPER;
    ctx.fillText(s.name, s.x, y);
    // A world the front will reach soon wears its countdown: chart it now or lose it.
    const doom = !s.lost && !s.charted ? secondsUntilFront(s.x, s.y, G.t) : Infinity;
    const chip = s.lost ? ['LOST', CORAL] : s.charted ? ['CHARTED ✓', TEAL]
      : doom < 45 ? [`FRONT IN ${fmtClock(doom)}`, CORAL] : isKeySite(s) ? ['GATE KEY', AMBER] : null;
    if (chip) {
      ctx.font = font(12 * z, SANS, 'bold');
      const w = ctx.measureText(chip[0]).width + 12 * z;
      ctx.fillStyle = chip[1];
      ctx.fillRect(s.x - w / 2, y + 6 * z, w, 18 * z);
      ctx.fillStyle = '#fff8ec';
      ctx.fillText(chip[0], s.x, y + 19.5 * z);
    }
    if (s.charted && !s.lost) {
      ctx.strokeStyle = 'rgba(80,200,190,0.55)';
      ctx.setLineDash([8 * z, 8 * z]);
      ctx.lineWidth = 2 * z;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 18 * z, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

export function drawFloaters(ctx, G, cam) {
  const z = 1 / cam.zoom;
  G.floaters = G.floaters.filter((f) => G.t - f.born < 2.4);
  for (const f of G.floaters) {
    const age = G.t - f.born;
    ctx.globalAlpha = Math.min(1, (2.4 - age) * 1.5);
    ctx.fillStyle = f.tone === 'coral' ? CORAL : '#7fe3d6';
    ctx.font = font(22 * z, SANS, 'bold');
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y - age * 60 * z);
  }
  ctx.globalAlpha = 1;
}
