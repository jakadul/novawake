// Lays out the whole HUD in a virtual 1024×640 frame scaled to the window, panel by panel.

import { drawVitals } from './hud-vitals.js';
import { drawObjective } from './hud-objective.js';
import { drawNovaClock } from './hud-nova-clock.js';
import { drawRunStats } from './hud-run-stats.js';
import { drawRadar } from './hud-radar.js';
import { drawLog } from './hud-log.js';
import { drawToasts } from './hud-toasts.js';
import { drawBurnReadout } from './hud-burn-readout.js';
import { drawControls } from './hud-controls.js';
import { drawBanner } from './hud-banner.js';
import { drawVoice } from './hud-voice.js';
import { drawPrompts } from './hud-prompts.js';
import { drawDiscoveryCard } from './discovery-card.js';
import { drawUpgradeCard } from './upgrade-card.js';
import { drawSectorChart } from './sector-chart.js';
import { drawTitle } from './title-screen.js';
import { drawEndScreen } from './end-screen.js';
import { nextStep } from '../goals/objectives.js';
import { drawSurveyCard } from './survey-lens-card.js';
import { drawRouteOptions } from './hud-route-options.js';
import { lensSite } from '../render/survey-lens.js';
import { drawCrewStrip } from './hud-crew-strip.js';
import { drawDilemmaCard } from './dilemma-card.js';

export function hudFrame(w, h) {
  const u = Math.min(w / 1024, h / 640);
  return { u, vw: w / u, vh: h / u };
}

export function renderHud(ctx, G, w, h, dpr, input) {
  const { u, vw, vh } = hudFrame(w, h);
  ctx.setTransform(u * dpr, 0, 0, u * dpr, 0, 0);
  if (G.mode === 'title') { drawTitle(ctx, G, vw, vh); return; }
  if (G.mode === 'chart') { drawSectorChart(ctx, G, vw, vh); return; }
  const step = G.step || nextStep(G);
  if (lensSite(G) && !G.paused && G.mode === 'play') {
    // Survey lens: the world fills the view, so only vitals, the nova clock, the card and Wren stay up.
    drawVitals(ctx, G);
    drawNovaClock(ctx, G, vw);
    drawSurveyCard(ctx, G, vw, vh);
    drawVoice(ctx, G, vw, vh);
    drawDiscoveryCard(ctx, G, vw, vh);
    return;
  }
  drawVitals(ctx, G);
  const objBottom = drawObjective(ctx, G, step);
  const optBottom = drawRouteOptions(ctx, G, 12, objBottom + 8);
  drawToasts(ctx, G, 12, optBottom + 10, Math.floor((vh - 186 - optBottom) / 26));
  drawNovaClock(ctx, G, vw);
  drawBanner(ctx, G, vw);
  const statsBottom = drawRunStats(ctx, G, vw);
  drawRadar(ctx, G, vw, statsBottom + 8);
  drawLog(ctx, G, vh);
  drawControls(ctx, G, vw, vh);
  if (G.mode !== 'end') drawCrewStrip(ctx, G, vw, vh);
  drawPrompts(ctx, G, vw, vh);
  drawVoice(ctx, G, vw, vh);
  drawBurnReadout(ctx, G, input.mouseX / u, input.mouseY / u, vw, vh);
  drawDiscoveryCard(ctx, G, vw, vh);
  drawUpgradeCard(ctx, G, vw, vh);
  drawDilemmaCard(ctx, G, vw, vh);
  if (G.paused) {
    ctx.fillStyle = 'rgba(10,8,20,0.5)';
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = '#f1e7d0';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED · P to resume', vw / 2, vh / 2);
  }
  if (G.mode === 'end') drawEndScreen(ctx, G, vw, vh);
}
