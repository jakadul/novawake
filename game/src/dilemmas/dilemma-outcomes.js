// Carries out the answer you picked: fuel, hull, data, parts and morale change at once, and any time
// the answer costs passes for real — the sites keep orbiting and the front keeps coming.

import { addFuel, spendFuel } from '../ship/fuel-tank.js';
import { damageHull } from '../ship/hull-integrity.js';
import { shiftMorale } from '../crew/crew-morale.js';
import { moveSites } from '../world/site-motion.js';
import { updateShockfront } from '../nova/shockfront-effects.js';
import { addLog } from '../discovery/captains-log.js';
import { toast, say } from '../discovery/feedback.js';
import { chronicle } from '../chronicle/run-chronicle.js';
import { nameCrew } from './dilemma-forecast.js';
import { offerUpgrades, PARTS_PER_UPGRADE } from '../ship/ship-upgrades.js';
import { isKeySite } from '../world/site-kinds.js';

export function resolveDilemma(G, index) {
  const open = G.dilemma;
  if (!open) return;
  const d = open.def;
  const opt = d.options[index];
  if (!opt) return;
  const fx = opt.fx;
  const label = nameCrew(G, opt.label);
  if (fx.fuel > 0) addFuel(G, fx.fuel);
  if (fx.fuel < 0) spendFuel(G, -fx.fuel);
  if (fx.hull) damageHull(G, -fx.hull, 'dilemma');
  if (fx.data) G.data = Math.max(0, G.data + fx.data);
  if (fx.morale) shiftMorale(G, fx.morale, fx.fear || '');
  if (fx.parts) {
    G.parts += fx.parts;
    if (G.parts >= PARTS_PER_UPGRADE) { G.parts -= PARTS_PER_UPGRADE; G.pendingUpgrade = offerUpgrades(G); }
  }
  if (fx.reveal === 'key') revealHiddenKey(G);
  if (fx.seconds) passTime(G, fx.seconds);
  G.choices = G.choices || [];
  G.choices.push({ id: d.id, title: nameCrew(G, d.title), label, seconds: fx.seconds || 0, gain: opt.gain || '' });
  chronicle(G, 'choice', `${nameCrew(G, d.title)}: ${label}`);
  addLog(G, 'note', `${nameCrew(G, d.title)} — we chose: ${label.toLowerCase()}.`);
  toast(G, label, 'CHOSEN', fx.seconds || fx.hull || fx.morale < 0 ? 'coral' : 'teal');
  if (opt.gain) say(G, `Done. We have ${opt.gain}.`);
  G.dilemma = null;
  G.dilemmaClock = 55 + G.rng.next() * 20;
}

function passTime(G, seconds) {
  for (let s = 0; s < seconds; s += 0.5) {
    G.t += 0.5;
    moveSites(G.sites, G.t);
    updateShockfront(G, 0.5);
  }
}

function revealHiddenKey(G) {
  const hidden = G.sites.filter((s) => isKeySite(s) && !s.revealed && !s.lost);
  hidden.sort((a, b) => Math.hypot(a.x - G.ship.x, a.y - G.ship.y) - Math.hypot(b.x - G.ship.x, b.y - G.ship.y));
  const s = hidden[0];
  if (!s) return;
  s.revealed = true;
  s.signal = true;
  s.revealedAt = G.t;
  addLog(G, 'contact', `Bearing on ${s.name}: a gate key, if we can reach it.`);
}
