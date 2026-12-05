// What each press and click means in each mode: title, flight, chart, refit, pause and the end sheet.

import { drainInput } from './input-state.js';
import { controlsOpen } from '../ui/hud-controls.js';
import { triggerScan } from '../scan/scan-pulse.js';
import { commitBurn } from '../navigation/burn-planner.js';
import { chartClick } from '../ui/sector-chart.js';
import { hudFrame } from '../ui/hud.js';
import { setWaypoint } from '../navigation/waypoint.js';
import { fitUpgrade } from '../ship/ship-upgrades.js';
import { addLog } from '../discovery/captains-log.js';
import { toast, say } from '../discovery/feedback.js';
import { SECTORS } from '../goals/campaign.js';
import { resolveDilemma } from '../dilemmas/dilemma-outcomes.js';
import { chronicle } from '../chronicle/run-chronicle.js';

export function canFlyOn(G) {
  return G.ending?.kind === 'escaped' && (G.campaign?.index || 1) < SECTORS;
}

export function handleControls(G, input, cam, hooks) {
  const { presses, clicks } = drainInput(input);
  if (presses.length || clicks.length) G.audio?.unlock();
  if (G.mode === 'title') {
    if (presses.length || clicks.length) hooks.start();
    return;
  }
  if (G.mode === 'end') {
    if (presses.includes('KeyN') && canFlyOn(G)) hooks.nextSector();
    if (presses.includes('KeyR')) hooks.restart(G.seed + 1);
    if (presses.includes('KeyT')) hooks.title();
    return;
  }
  if (G.dilemma) {
    const pick = presses.map((c) => ({ Digit1: 0, Digit2: 1, Numpad1: 0, Numpad2: 1 })[c]).find((i) => i != null);
    if (pick != null) resolveDilemma(G, pick);
    return;
  }
  if (G.pendingUpgrade && !G.card) {
    const pick = presses.map((c) => ({ Digit1: 0, Digit2: 1, Digit3: 2 })[c]).find((i) => i != null);
    if (pick != null && G.pendingUpgrade[pick]) {
      const u = fitUpgrade(G, G.pendingUpgrade[pick]);
      G.pendingUpgrade = null;
      addLog(G, 'upgrade', `Refit: ${u.name} — ${u.text.toLowerCase()}.`);
      toast(G, `Fitted ${u.name}`, 'REFIT', 'teal');
      chronicle(G, 'refit', `Refit: ${u.name}`);
    }
    return;
  }
  if (presses.includes('KeyP') || presses.includes('Escape')) {
    if (G.mode === 'chart') G.mode = 'play'; else G.paused = !G.paused;
  }
  if (G.paused) return;
  if (presses.includes('KeyH')) G.showControls = !controlsOpen(G);
  if (presses.includes('KeyM') || presses.includes('Tab')) G.mode = G.mode === 'chart' ? 'play' : 'chart';
  if (G.mode === 'chart') {
    const { u } = hudFrame(cam.w, cam.h);
    for (const c of clicks) {
      const hit = chartClick(G, c.x / u, c.y / u);
      if (hit) {
        setWaypoint(G, hit);
        say(G, hit === 'gate' ? 'Course for the Far Gate.' : `Waypoint set: ${hit.name}.`);
      }
    }
    return;
  }
  if (G.card && (presses.includes('Enter') || clicks.length)) G.card = null;
  if (presses.includes('Space')) triggerScan(G);
  if (clicks.length && G.plan.active) commitBurn(G);
}
