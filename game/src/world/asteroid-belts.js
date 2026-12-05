// Asteroid belts: arcs of rock ringing the dying star, with gaps worth aiming for.

import { STAR, SECTOR } from '../config/tuning.js';

export function makeBelts(rng) {
  const belts = [];
  const rings = [
    { inner: 5300, outer: 5750 },
    { inner: 10100, outer: 10500 },
  ];
  for (const ring of rings) {
    const rocks = [];
    const gaps = [rng.range(-0.25, -0.1), rng.range(0.08, 0.22)];
    const span = Math.asin(Math.min(1, (SECTOR.height * 0.62) / ring.outer));
    for (let i = 0; i < 300; i++) {
      const a = rng.range(-span, span);
      if (gaps.some((g) => Math.abs(a - g) < 0.035)) continue;
      const r = rng.range(ring.inner, ring.outer);
      rocks.push({
        x: STAR.x + Math.cos(a) * r,
        y: STAR.y + Math.sin(a) * r,
        size: rng.range(9, 30),
        spin: rng.range(-1, 1),
        shape: Array.from({ length: 7 }, () => rng.range(0.72, 1.12)),
      });
    }
    belts.push({ ...ring, gaps, span, rocks });
  }
  return belts;
}

export function rockHit(belts, x, y, pad) {
  const d = Math.hypot(x - STAR.x, y - STAR.y);
  for (const b of belts) {
    if (d < b.inner - 40 || d > b.outer + 40) continue;
    for (const r of b.rocks) {
      const dx = r.x - x;
      const dy = r.y - y;
      if (dx * dx + dy * dy < (r.size + pad) * (r.size + pad)) return r;
    }
  }
  return null;
}

export function inBeltBand(belts, x, y) {
  const d = Math.hypot(x - STAR.x, y - STAR.y);
  return belts.some((b) => d > b.inner && d < b.outer);
}
