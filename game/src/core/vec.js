// Small 2D math helpers shared by physics, prediction and drawing.

export const TAU = Math.PI * 2;

export function len(x, y) { return Math.hypot(x, y); }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

export function wrapAngle(a) {
  while (a > Math.PI) a -= TAU;
  while (a < -Math.PI) a += TAU;
  return a;
}

export function compass(dx, dy) {
  const names = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const i = Math.round(((Math.atan2(dy, dx) + TAU) % TAU) / (TAU / 8)) % 8;
  return names[i];
}

export function fmtDist(d) {
  return d >= 1000 ? (d / 1000).toFixed(1) + 'k' : Math.round(d) + '';
}

export function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export function fmtInt(n) {
  return Math.round(n).toLocaleString('en-US');
}
