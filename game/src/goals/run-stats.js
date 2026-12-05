// The numbers a run keeps about itself, shown live in the THIS RUN panel and again on the end sheet.

export function createStats() {
  return {
    charted: 0, contacts: 0, scans: 0, burns: 0, dvSpent: 0,
    fuelBurned: 0, fuelGathered: 0, skimmed: 0, thrustFuel: 0,
    hullLost: 0, scrapes: 0, rockHits: 0, secondsInFront: 0,
    sitesLost: 0, lastDamage: '',
  };
}

export function runStatRows(G) {
  const s = G.stats;
  return [
    ['Worlds charted', `${s.charted}`],
    ['Sites on the chart', `${G.sites.filter((x) => x.revealed).length}/${G.sites.length}`],
    ['Plotted burns', `${s.burns}`],
    ['Δv spent', `${Math.round(s.dvSpent)}`],
    ['Lost to the nova', `${s.sitesLost}`],
    ['Dilemmas answered', `${(G.choices || []).length}`],
  ];
}
