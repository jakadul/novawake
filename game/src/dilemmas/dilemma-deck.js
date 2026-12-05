// The dilemmas a run can throw at the Moth: each one stops the clock, puts two answers on the table and
// prices both in fuel, hull, data, morale and — the one that matters — seconds the nova front gains.
// {Pilot}, {Signals}… are replaced with the crew member's first name.

import { averageMorale } from '../crew/crew-roster.js';

export const DILEMMAS = [
  {
    id: 'lifeboat', kicker: 'Distress call', title: "The Kittering's lifeboat",
    text: 'A lifeboat from the survey tender Kittering drifts toward the front. Two aboard, air for an hour.',
    when: (G) => G.t > 20,
    options: [
      { label: 'Burn to them', fx: { fuel: -14, seconds: 18, morale: 12, parts: 1 }, gain: 'two survivors and a spare part' },
      { label: 'Fly on', fx: { morale: -10, fear: 'leaving people behind' } },
    ],
  },
  {
    id: 'flare', kicker: 'Flare warning', title: 'Halcyon flares',
    text: 'A coronal flare is a minute out. The shadow of the nearest world would cover the Moth.',
    when: (G) => G.nova.stage >= 1 || G.t > 90,
    options: [
      { label: 'Shelter in shadow', fx: { seconds: 14 }, gain: 'an unburned hull' },
      { label: 'Push through it', fx: { hull: -22, morale: -4 } },
    ],
  },
  {
    id: 'cache', kicker: 'Salvage', title: "A derelict's full tanks",
    text: 'An ore hauler, dead for a century, still holds fuel. {Engineer} wants it; {Navigator} wants her logs.',
    when: (G) => G.ship.fuel < G.ship.fuelMax * 0.7,
    options: [
      { label: 'Siphon the tanks', fx: { fuel: 30, seconds: 12 }, gain: '30 fuel' },
      { label: 'Copy her logs, go', fx: { data: 90 } },
    ],
  },
  {
    id: 'rumour', kicker: 'Signal', title: 'A ghost on the relay band',
    text: '{Signals} hears a gate carrier under the static, faint and far. Chasing it means turning the mast.',
    when: (G) => G.sites.some((s) => !s.revealed && !s.lost && (s.kind === 'derelict' || s.kind === 'beacon' || s.kind === 'anomaly')),
    options: [
      { label: 'Give {Signals} the mast', fx: { fuel: -8, reveal: 'key' }, gain: 'the bearing of a gate key' },
      { label: 'Ignore it', fx: { morale: -3 } },
    ],
  },
  {
    id: 'mutiny', kicker: 'Morale', title: 'The crew wants to turn back',
    text: 'Too many worlds have burned. {Cook} says half the crew would rather run for the old station.',
    when: (G) => averageMorale(G) < 48,
    options: [
      { label: 'Share the rations', fx: { data: -60, morale: 18 }, gain: 'a crew that holds' },
      { label: 'Hold course', fx: { morale: -8 } },
    ],
  },
];

export function eligibleDilemmas(G) {
  const seen = G.dilemmasSeen || new Set();
  return DILEMMAS.filter((d) => !seen.has(d.id) && d.when(G));
}
