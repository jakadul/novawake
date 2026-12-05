// Best score kept in localStorage between runs (and quietly ignored when storage is unavailable).

const KEY = 'novawake.best';

export function loadBest() {
  try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; }
}

export function saveBest(total) {
  const best = Math.max(loadBest(), total);
  try { localStorage.setItem(KEY, String(best)); } catch { /* storage off */ }
  return best;
}
