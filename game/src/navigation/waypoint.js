// The waypoint: one site (or the Far Gate) the HUD points at, set by clicking it on the sector chart
// or picked for you by the objective panel.

export function setWaypoint(G, target) {
  G.waypoint = target === 'gate' ? 'gate' : target ? target.id : null;
}

export function waypointTarget(G) {
  if (G.waypoint === 'gate') return { isGate: true, x: G.gate.x, y: G.gate.y, r: G.gate.r, name: 'Far Gate' };
  if (G.waypoint == null) return null;
  const s = G.sites[G.waypoint];
  if (!s || s.lost || s.charted) { G.waypoint = null; return null; }
  return s;
}
