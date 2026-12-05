// Prices each answer before you pick it: what it does to fuel, hull, data and morale, and how much of
// the margin between you reaching the Far Gate and the front reaching it the answer would spend.

import { routeTo } from '../navigation/route-cost.js';
import { secondsUntilFront } from '../nova/nova-clock.js';
import { fmtClock } from '../core/vec.js';
import { crewMember, firstName } from '../crew/crew-roster.js';
import { burnFuelFactor } from '../crew/crew-traits.js';

export function gateMargin(G) {
  return secondsUntilFront(G.gate.x, G.gate.y, G.t) - routeTo(G, G.gate).eta;
}

export function nameCrew(G, text) {
  return text.replace(/\{(\w+)\}/g, (_, role) => firstName(crewMember(G, role)));
}

// Lines for one option: [text, tone] where tone is 'cost', 'gain' or 'note'.
export function forecastLines(G, option) {
  const fx = option.fx;
  const out = [];
  if (fx.fuel) {
    // A burn to somewhere goes through the pilot's hands, so the price shown is the price paid.
    const f = fx.fuel < 0 ? Math.round(fx.fuel * burnFuelFactor(G)) : fx.fuel;
    out.push([`${f > 0 ? '+' : '−'}${Math.abs(f)} fuel  (${Math.round(G.ship.fuel)} → ${Math.round(Math.max(0, Math.min(G.ship.fuelMax, G.ship.fuel + f)))})`, f > 0 ? 'gain' : 'cost']);
  }
  if (fx.hull) out.push([`−${-fx.hull} hull  (${Math.round(G.ship.hull)} → ${Math.round(Math.max(0, G.ship.hull + fx.hull))})`, 'cost']);
  if (fx.seconds) {
    const m = gateMargin(G);
    out.push([`+${fmtClock(fx.seconds)} clock · gate margin ${fmtSigned(m)} → ${fmtSigned(m - fx.seconds)}`, 'cost']);
  }
  if (fx.data) out.push([`${fx.data > 0 ? '+' : '−'}${Math.abs(fx.data)} data`, fx.data > 0 ? 'gain' : 'cost']);
  if (fx.parts) out.push([`+${fx.parts} salvaged part`, 'gain']);
  if (fx.reveal === 'key') out.push(['reveals the nearest hidden key site', 'gain']);
  if (fx.morale) out.push([`${fx.morale > 0 ? '+' : '−'}${Math.abs(fx.morale)} crew morale${fx.fear ? fearNote(G, fx) : ''}`, fx.morale > 0 ? 'gain' : 'cost']);
  if (!out.length) out.push(['costs nothing now', 'note']);
  return out;
}

function fearNote(G, fx) {
  const who = (G.crew || []).find((c) => c.fear === fx.fear);
  return who ? ` · −${Math.abs(fx.morale) * 2} for ${firstName(who)}` : '';
}

function fmtSigned(s) {
  return s < 0 ? `−${fmtClock(-s)}` : fmtClock(s);
}
