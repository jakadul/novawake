// The run's chronicle: the moments that shaped it, stamped with the clock — keys turned, worlds burned,
// nova stages, refits and every dilemma's answer. The end sheet draws it as a timeline.

export function chronicle(G, kind, text, site = null) {
  if (!G.chronicle) G.chronicle = [];
  G.chronicle.push({ t: G.t, kind, text, siteId: site ? site.id : null });
}

// The few moments worth a mark on a timeline strip: every key, choice and refit, then the
// costliest losses, then nova stages, kept in time order.
export function timelineMarks(G, max = 9) {
  const all = G.chronicle || [];
  const rank = { key: 0, choice: 1, refit: 2, gate: 0, lost: 3, nova: 4 };
  const picked = all.slice().sort((a, b) => (rank[a.kind] ?? 5) - (rank[b.kind] ?? 5) || a.t - b.t).slice(0, max);
  return picked.sort((a, b) => a.t - b.t);
}
