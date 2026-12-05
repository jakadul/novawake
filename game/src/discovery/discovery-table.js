// What a survey finds, by kind of site: the data it is worth, what it gives the ship, and the line
// that goes in the log. Every reward changes the next move — fuel, a key, parts, or new contacts.

const LORE = {
  ocean: ['Tides glow blue on the night side.', 'Shallow seas, warm, full of slow light.', 'A storm the size of a continent, turning.'],
  rocky: ['Iron canyons, older than the star.', 'Basalt plains split by frozen rivers.', 'Ore seams shine through the dust.'],
  lava: ['The crust is a skin on a lake of fire.', 'Glass beaches where the magma met the sea.'],
  ice: ['Clean ice, an easy refuel.', 'A shell of frozen volatiles around a dark core.'],
  gas: ['Bands of ammonia cloud, lightning deep below.', 'An amber giant breathing in slow storms.'],
  garden: ['Forests. Real forests, turning to face a dying sun.'],
  derelict: ['The crew left the gate codes on the bridge console.', 'Her logs end mid-sentence. Her key still works.'],
  beacon: ['The relay still sings. It hands over a key and its map.'],
  anomaly: ['Light folds back on itself here. So does the hull.'],
  comet: ['A tail of fresh ice. Skim what you can.'],
};

export function rewardFor(site, rng) {
  const lore = rng.pick(LORE[site.kind] || ['Something nobody has written down before.']);
  const r = { data: 0, fuel: 0, hull: 0, parts: 0, key: 0, reveal: 0, lore, gains: [] };
  switch (site.kind) {
    case 'ocean': r.data = 140; r.reveal = 2; break;
    case 'rocky': r.data = 90; r.parts = 1; break;
    case 'lava': r.data = 120; r.parts = 1; r.hull = -6; break;
    case 'ice': r.data = 60; r.fuel = 45; break;
    case 'gas': r.data = 170; r.fuel = 15; break;
    case 'garden': r.data = 280; r.hull = 35; break;
    case 'derelict': r.data = 80; r.key = 1; r.fuel = 20; r.parts = 1; break;
    case 'beacon': r.data = 70; r.key = 1; r.reveal = 4; break;
    case 'anomaly': r.data = 240; r.key = 1; r.hull = -14; break;
    case 'comet': r.data = 130; r.fuel = 35; break;
  }
  if (r.key) r.gains.push({ text: 'GATE KEY', tone: 'amber' });
  if (r.fuel) r.gains.push({ text: `+${r.fuel} FUEL`, tone: 'teal' });
  if (r.hull > 0) r.gains.push({ text: `+${r.hull} HULL`, tone: 'moss' });
  if (r.hull < 0) r.gains.push({ text: `${r.hull} HULL`, tone: 'coral' });
  if (r.parts) r.gains.push({ text: `+${r.parts} PART`, tone: 'slate' });
  if (r.reveal) r.gains.push({ text: `${r.reveal} NEW CONTACTS`, tone: 'teal' });
  return r;
}
