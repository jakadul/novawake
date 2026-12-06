// What the survey lens reads off a world as the survey runs: its surface, its air, what lies below, and
// what charting it is worth. Each line unlocks at a share of the survey, so holding E longer tells you more.

import { rewardFor } from './discovery-table.js';
import { makeRng } from '../core/rng.js';

const READINGS = {
  ocean: ['Global ocean · 2 island arcs', 'Nitrogen, water vapour · storms', 'Warm currents · organic glow'],
  garden: ['Forest, grassland, shallow seas', 'Breathable · oxygen 19%', 'Life signs · millions of them'],
  rocky: ['Basalt plains · iron canyons', 'Thin CO₂ · dust storms', 'Ore seams · salvage in reach'],
  lava: ['Molten crust · glass beaches', 'Sulphur haze · 900 °C', 'Rare metals boiling to the top'],
  ice: ['Water ice shell · 40 km', 'None · frozen volatiles', 'Ice we can melt for fuel'],
  gas: ['No surface · cloud bands', 'Hydrogen, ammonia, lightning', 'Fuel to skim in the upper deck'],
  derelict: ['Hull of a survey cutter', 'Vented · no crew aboard', 'Bridge console still powered · key'],
  beacon: ['Relay mast on a dead moon', 'None', 'Transmitting a key and a map'],
  anomaly: ['Space folds back on itself', 'Unknown · instruments drift', 'A gate key in the fold'],
  comet: ['Dirty ice nucleus', 'Fresh tail of water and dust', 'Ice to skim for fuel'],
};

export const READING_STEPS = [0.2, 0.45, 0.7];

export function surveyReadings(site, progress) {
  const lines = READINGS[site.kind] || ['Unknown', 'Unknown', 'Unknown'];
  const worth = rewardFor(site, makeRng(site.look));
  const gains = worth.gains.map((g) => g.text.toLowerCase()).join(' · ');
  const rows = [['Surface', lines[0]], ['Air', lines[1]], ['Below', lines[2]]]
    .map(([k, v], i) => [k, progress >= READING_STEPS[i] ? v : null]);
  rows.push(['Worth', progress >= 0.9 ? `+${worth.data} data${gains ? ' · ' + gains : ''}` : null]);
  return rows;
}
