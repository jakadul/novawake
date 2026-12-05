// What each kind of site is: its size, its pull, how it reads on a scan, and what surveying it can pay.

export const SITE_KINDS = {
  ocean: { label: 'Ocean world', radius: [96, 128], mass: 1, scanHint: 'water signature', tone: 'ocean' },
  rocky: { label: 'Rocky world', radius: [70, 98], mass: 1, scanHint: 'dense ore echo', tone: 'rocky' },
  lava: { label: 'Molten world', radius: [78, 104], mass: 1.1, scanHint: 'heat bloom', tone: 'lava' },
  ice: { label: 'Ice moon', radius: [38, 52], mass: 0.6, scanHint: 'frozen volatiles · FUEL', tone: 'ice' },
  gas: { label: 'Gas giant', radius: [232, 296], mass: 1, scanHint: 'deep atmosphere · skim for FUEL', tone: 'gas' },
  garden: { label: 'Garden world', radius: [104, 120], mass: 1, scanHint: 'chlorophyll band · REPAIRS', tone: 'garden' },
  derelict: { label: 'Derelict', radius: [30, 30], mass: 0, scanHint: 'dead hull · GATE KEY', artificial: true },
  beacon: { label: 'Relay beacon', radius: [24, 24], mass: 0, scanHint: 'repeating carrier · GATE KEY', artificial: true },
  anomaly: { label: 'Anomaly', radius: [62, 62], mass: 3.2, scanHint: 'bent light · GATE KEY', lens: true },
  comet: { label: 'Comet', radius: [26, 30], mass: 0, scanHint: 'moving ice · FUEL', moving: true },
};

export function kindOf(site) {
  return SITE_KINDS[site.kind];
}

export function isKeySite(site) {
  return site.kind === 'derelict' || site.kind === 'beacon' || site.kind === 'anomaly';
}
