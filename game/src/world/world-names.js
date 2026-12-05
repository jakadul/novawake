// Names for worlds, wrecks and beacons, built from seeded syllables so every sector reads as a place.

const HEADS = ['Ve', 'Ka', 'Or', 'Thal', 'Mi', 'Su', 'Ar', 'Ish', 'Lo', 'Bre', 'Cal', 'Dun', 'Esk', 'Ny', 'Pel', 'Quo', 'Sar', 'Tey', 'Vo', 'Yr'];
const MIDS = ['ra', 'li', 'ven', 'do', 'mae', 'ri', 'sa', 'tho', 'ne', 'ka', 'lu', 'ber'];
const TAILS = ['a', 'is', 'on', 'eth', 'ys', 'ar', 'ine', 'os', 'um', 'el'];
const SHIPS = ['Patient Heron', 'Morrow', 'Seventh Lamp', 'Quiet Ledger', 'Saint Odile', 'Long Return'];
const GREEK = ['Alpha', 'Kappa', 'Sigma', 'Tau', 'Rho', 'Omicron'];
const ODDITIES = ['Fold', 'Hollow Lens', 'Seam', 'Knot'];

export function makeNamer(rng) {
  const used = new Set();
  const unique = (make) => {
    for (let i = 0; i < 40; i++) {
      const n = make();
      if (!used.has(n)) { used.add(n); return n; }
    }
    const n = make() + ' ' + used.size;
    used.add(n);
    return n;
  };
  return {
    world: () => unique(() => {
      const base = rng.pick(HEADS) + (rng.chance(0.55) ? rng.pick(MIDS) : '') + rng.pick(TAILS);
      return rng.chance(0.25) ? base + ' ' + rng.pick(['II', 'III', 'IV', 'b']) : base;
    }),
    moon: (parent) => unique(() => parent.split(' ')[0] + ' ' + rng.pick(['i', 'ii', 'iii', 'Minor', 'Rime'])),
    wreck: () => unique(() => 'Wreck of the ' + rng.pick(SHIPS)),
    beacon: () => unique(() => 'Relay ' + rng.pick(GREEK) + '-' + rng.int(2, 9)),
    anomaly: () => unique(() => 'The ' + rng.pick(ODDITIES)),
    comet: () => unique(() => 'Comet ' + rng.pick(HEADS) + rng.pick(TAILS) + '-' + rng.int(10, 99)),
  };
}
