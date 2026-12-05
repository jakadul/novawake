// Particles: engine exhaust, burn flares, hull sparks, skim glow and nova embers. World-space, short-lived.

export function emitExhaust(G, ship, n) {
  for (let i = 0; i < n; i++) {
    const a = ship.angle + Math.PI + (G.rng.next() - 0.5) * 0.5;
    const sp = 120 + G.rng.next() * 120;
    push(G, ship.x - Math.cos(ship.angle) * 18, ship.y - Math.sin(ship.angle) * 18, ship.vx + Math.cos(a) * sp, ship.vy + Math.sin(a) * sp, 0.45, 'flame', 5);
  }
}

export function emitBurnFlare(G, ship, angle) {
  for (let i = 0; i < 26; i++) {
    const a = angle + Math.PI + (G.rng.next() - 0.5) * 1.1;
    const sp = 140 + G.rng.next() * 260;
    push(G, ship.x, ship.y, ship.vx + Math.cos(a) * sp, ship.vy + Math.sin(a) * sp, 0.7, 'flame', 7);
  }
}

export function emitSparks(G, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = G.rng.next() * Math.PI * 2;
    const sp = 80 + G.rng.next() * 220;
    push(G, x, y, Math.cos(a) * sp, Math.sin(a) * sp, 0.5, 'spark', 3);
  }
}

export function emitSkimGlow(G, ship) {
  if (G.rng.next() < 0.5) push(G, ship.x, ship.y, ship.vx * 0.6, ship.vy * 0.6, 0.6, 'skim', 9);
}

function push(G, x, y, vx, vy, life, kind, size) {
  G.particles.push({ x, y, vx, vy, life, max: life, kind, size });
  if (G.particles.length > 400) G.particles.splice(0, G.particles.length - 400);
}

export function updateParticles(G, dt) {
  for (const p of G.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.97; p.vy *= 0.97;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
}

const COLORS = { flame: ['#fff2c4', '#ffb04a', '#e0563b'], spark: ['#fff6d8', '#ffd27a', '#ff9a3c'], skim: ['#f7e6c6', '#e9a23b', '#a8643a'] };

export function drawParticles(ctx, G) {
  for (const p of G.particles) {
    const k = p.life / p.max;
    const col = COLORS[p.kind];
    ctx.globalAlpha = Math.min(1, k * 1.3);
    ctx.fillStyle = k > 0.66 ? col[0] : k > 0.33 ? col[1] : col[2];
    const s = p.size * (0.4 + k);
    ctx.beginPath();
    ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
