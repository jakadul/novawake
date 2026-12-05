// The dying star's shockfront: how far it has spread at any time, which stage it is in,
// and when it will reach a given point. Routes are planned against this clock.

import { NOVA, STAR } from '../config/tuning.js';

// Deeper sectors of the campaign burn faster: the front's speed is multiplied by this pace.
let pace = 1;
export function setNovaPace(k) { pace = k; }
export function novaPace() { return pace; }

export function frontRadiusAt(t) {
  let r = NOVA.startRadius;
  const st = NOVA.stages;
  for (let i = 0; i < st.length; i++) {
    const start = st[i].at;
    const end = i + 1 < st.length ? st[i + 1].at : Infinity;
    if (t <= start) break;
    r += (Math.min(t, end) - start) * st[i].speed * pace;
  }
  return r;
}

export function stageAt(t) {
  let idx = 0;
  NOVA.stages.forEach((s, i) => { if (t >= s.at) idx = i; });
  return { index: idx, ...NOVA.stages[idx], next: NOVA.stages[idx + 1] || null };
}

export function timeFrontReaches(distanceFromStar, now) {
  if (frontRadiusAt(now) >= distanceFromStar) return 0;
  let lo = now, hi = now + 3600;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (frontRadiusAt(mid) >= distanceFromStar) hi = mid; else lo = mid;
  }
  return hi - now;
}

export function secondsUntilFront(x, y, now) {
  return timeFrontReaches(Math.hypot(x - STAR.x, y - STAR.y), now);
}

export function insideFront(x, y, t) {
  return Math.hypot(x - STAR.x, y - STAR.y) < frontRadiusAt(t);
}
