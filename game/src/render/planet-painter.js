// Paints worlds: a lit sphere with its own surface (seas and continents, craters, molten cracks, ice
// fractures, cloud bands), shaded from the dying star's side, with an atmosphere rim and, for some
// giants, rings in front and behind. Each world is painted once per size into an offscreen cache.

import { makeRng } from '../core/rng.js';
import { STAR } from '../config/tuning.js';

const cache = new Map();

export function drawWorld(ctx, site, t) {
  const px = Math.max(6, site.r);
  const light = Math.atan2(STAR.y - site.y, STAR.x - site.x);
  const lightBucket = Math.round(light * 8) / 8;
  const key = `${site.id}:${lightBucket}:${site.lost ? 1 : 0}`;
  let img = cache.get(key);
  if (!img) {
    img = paintWorld(site, px, lightBucket);
    cache.set(key, img);
  }
  const s = img.scale;
  if (!site.lost) {
    // Atmospheric halo: a soft glow past the limb in the world's own light tone.
    const halo = ctx.createRadialGradient(site.x, site.y, site.r * 0.95, site.x, site.y, site.r * 1.45);
    halo.addColorStop(0, hexA(site.tone[1], 0.35));
    halo.addColorStop(1, hexA(site.tone[1], 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(site.x, site.y, site.r * 1.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.drawImage(img.canvas, site.x - img.canvas.width / 2 / s, site.y - img.canvas.height / 2 / s, img.canvas.width / s, img.canvas.height / s);
  if (site.lost) {
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3 + site.id);
    ctx.fillStyle = '#ff6a2a';
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r * 1.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function paintWorld(site, r, light) {
  const scale = Math.min(2, 220 / r) < 1 ? 1 : Math.min(2, 220 / r);
  const ringOut = site.rings ? 2.3 : 1.3;
  const size = Math.ceil(r * ringOut * 2 * scale) + 8;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  g.scale(scale, scale);
  const rng = makeRng(site.look);
  if (site.rings) drawRingHalf(g, site, r, true);
  sphere(g, site, r, rng, light);
  if (site.rings) drawRingHalf(g, site, r, false);
  return { canvas: c, scale };
}

function sphere(g, site, r, rng, light) {
  const [base, lite, dark, accent] = site.tone;
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.clip();
  const bg = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  bg.addColorStop(0, lite);
  bg.addColorStop(0.5, base);
  bg.addColorStop(1, dark);
  g.fillStyle = bg;
  g.fillRect(-r, -r, r * 2, r * 2);
  SURFACES[site.kind]?.(g, r, rng, site.tone);
  if (site.lost) {
    g.fillStyle = 'rgba(40,8,6,0.72)';
    g.fillRect(-r, -r, r * 2, r * 2);
    g.strokeStyle = 'rgba(255,140,60,0.8)';
    g.lineWidth = r * 0.03;
    for (let i = 0; i < 10; i++) crack(g, r, rng);
  }
  const lx = Math.cos(light), ly = Math.sin(light);
  const sh = g.createRadialGradient(lx * r * 0.55, ly * r * 0.55, r * 0.15, lx * r * 0.35, ly * r * 0.35, r * 1.35);
  sh.addColorStop(0, 'rgba(255,240,210,0.18)');
  sh.addColorStop(0.45, 'rgba(0,0,0,0)');
  sh.addColorStop(0.8, 'rgba(10,6,24,0.55)');
  sh.addColorStop(1, 'rgba(6,4,16,0.92)');
  g.fillStyle = sh;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  g.save();
  g.shadowColor = site.lost ? '#ff7a3a' : lite;
  g.shadowBlur = r * 0.25;
  g.strokeStyle = site.lost ? 'rgba(255,120,50,0.7)' : hexA(accent, 0.55);
  g.lineWidth = Math.max(1.5, r * 0.035);
  g.beginPath();
  g.arc(0, 0, r * 1.01, light - 1.4, light + 1.4);
  g.stroke();
  g.restore();
}

const SURFACES = {
  ocean(g, r, rng) {
    for (let k = 0; k < 3; k++) blobCluster(g, r, rng, rng.pick(['#8fae5f', '#a7b86b', '#c9b27f']), rng.int(4, 8), 0.28);
    clouds(g, r, rng, 'rgba(255,255,255,0.45)', 9);
    caps(g, r, 'rgba(240,248,255,0.85)');
  },
  garden(g, r, rng) {
    for (let k = 0; k < 4; k++) blobCluster(g, r, rng, rng.pick(['#3d7a3a', '#5f9a44', '#2f6131']), rng.int(5, 9), 0.3);
    for (let k = 0; k < 3; k++) blobCluster(g, r, rng, '#3b7cb0', rng.int(3, 5), 0.18);
    clouds(g, r, rng, 'rgba(255,255,255,0.5)', 10);
  },
  rocky(g, r, rng, tone) {
    for (let k = 0; k < 5; k++) blobCluster(g, r, rng, hexA(tone[2], 0.35), rng.int(3, 6), 0.25);
    for (let i = 0; i < 16; i++) crater(g, r, rng, tone);
  },
  lava(g, r, rng) {
    g.strokeStyle = 'rgba(255,150,60,0.9)';
    g.lineWidth = r * 0.035;
    g.shadowColor = '#ffb04a';
    g.shadowBlur = r * 0.12;
    for (let i = 0; i < 14; i++) crack(g, r, rng);
    g.shadowBlur = 0;
    for (let i = 0; i < 6; i++) {
      const x = rng.range(-r, r), y = rng.range(-r, r), s = rng.range(r * 0.05, r * 0.14);
      const gl = g.createRadialGradient(x, y, 0, x, y, s);
      gl.addColorStop(0, 'rgba(255,220,130,0.95)');
      gl.addColorStop(1, 'rgba(255,90,30,0)');
      g.fillStyle = gl;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  },
  ice(g, r, rng) {
    g.strokeStyle = 'rgba(90,130,170,0.55)';
    g.lineWidth = r * 0.03;
    for (let i = 0; i < 9; i++) crack(g, r, rng);
    clouds(g, r, rng, 'rgba(255,255,255,0.35)', 4);
  },
  gas(g, r, rng, tone) {
    const bands = rng.int(7, 11);
    for (let i = 0; i < bands; i++) {
      const y = -r + (i + rng.range(0, 0.6)) * (2 * r / bands);
      g.fillStyle = hexA(i % 2 ? tone[1] : tone[2], rng.range(0.18, 0.42));
      g.beginPath();
      g.ellipse(0, y, r * 1.2, rng.range(r * 0.05, r * 0.12), 0, 0, Math.PI * 2);
      g.fill();
    }
    const sx = rng.range(-r * 0.4, r * 0.4), sy = rng.range(-r * 0.4, r * 0.4);
    g.fillStyle = hexA(tone[3], 0.7);
    g.beginPath();
    g.ellipse(sx, sy, r * 0.17, r * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = hexA(tone[2], 0.6);
    g.lineWidth = r * 0.015;
    g.stroke();
  },
};

function blobCluster(g, r, rng, color, n, spread) {
  const cx = rng.range(-r * 0.7, r * 0.7), cy = rng.range(-r * 0.7, r * 0.7);
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.arc(cx + rng.range(-r, r) * spread, cy + rng.range(-r, r) * spread, rng.range(r * 0.08, r * 0.22), 0, Math.PI * 2);
    g.fill();
  }
}

function clouds(g, r, rng, color, n) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.ellipse(rng.range(-r, r), rng.range(-r, r), rng.range(r * 0.15, r * 0.4), rng.range(r * 0.02, r * 0.05), rng.range(-0.3, 0.3), 0, Math.PI * 2);
    g.fill();
  }
}

function caps(g, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.ellipse(0, -r * 0.98, r * 0.45, r * 0.14, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(0, r * 0.98, r * 0.35, r * 0.1, 0, 0, Math.PI * 2); g.fill();
}

function crater(g, r, rng, tone) {
  const x = rng.range(-r, r), y = rng.range(-r, r), s = rng.range(r * 0.03, r * 0.12);
  g.fillStyle = hexA(tone[2], 0.55);
  g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
  g.strokeStyle = hexA(tone[1], 0.5);
  g.lineWidth = s * 0.25;
  g.beginPath(); g.arc(x - s * 0.1, y - s * 0.1, s, Math.PI * 0.9, Math.PI * 1.8); g.stroke();
}

function crack(g, r, rng) {
  let x = rng.range(-r, r), y = rng.range(-r, r);
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 0; i < 5; i++) {
    x += rng.range(-r, r) * 0.22;
    y += rng.range(-r, r) * 0.22;
    g.lineTo(x, y);
  }
  g.stroke();
}

function drawRingHalf(g, site, r, back) {
  const [, lite, dark] = site.tone;
  g.save();
  g.scale(1, site.ringTilt);
  for (let i = 0; i < 5; i++) {
    const rr = r * (1.45 + i * 0.16);
    g.strokeStyle = hexA(i % 2 ? lite : dark, 0.5 - i * 0.05);
    g.lineWidth = r * 0.1;
    g.beginPath();
    if (back) g.arc(0, 0, rr, Math.PI, Math.PI * 2);
    else g.arc(0, 0, rr, 0, Math.PI);
    g.stroke();
  }
  g.restore();
}

export function hexA(hex, a) {
  if (hex.startsWith('rgba')) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
