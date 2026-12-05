// The score sheet: data from surveys, keys, what was left in the tank and hull, and a bonus for
// escaping with time to spare. A grade from S to D sums it up.

export function scoreRun(G) {
  const parts = [
    ['Survey data', G.data],
    ['Gate keys', G.keys * 250],
    ['Hull left', Math.round(G.ship.hull) * 4],
    ['Fuel left', Math.round(G.ship.fuel) * 3],
  ];
  if (G.ending?.kind === 'escaped') {
    parts.push(['Escape bonus', 1500]);
    parts.push(['Margin on the front', Math.round(G.ending.margin) * 8]);
  }
  const total = parts.reduce((a, [, v]) => a + v, 0);
  return { parts, total, grade: gradeFor(total, G.ending?.kind === 'escaped') };
}

export function gradeFor(total, escaped) {
  if (!escaped) return total > 1400 ? 'C' : 'D';
  if (total >= 5200) return 'S';
  if (total >= 4000) return 'A';
  if (total >= 3000) return 'B';
  return 'C';
}

export function liveScore(G) {
  return G.data + G.keys * 250;
}
