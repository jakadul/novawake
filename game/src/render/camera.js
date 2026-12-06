// The camera follows the Moth, leads a little along its drift, and pulls back as speed builds; while a
// survey runs it closes in on the world below instead (the survey lens).

import { clamp, lerp } from '../core/vec.js';

export function createCamera(x, y) {
  return { x, y, zoom: 0.55, w: 1024, h: 640, shake: 0 };
}

export function resizeCamera(cam, w, h) {
  cam.w = w;
  cam.h = h;
}

export function followShip(cam, ship, dt, snap = false, lens = null) {
  if (lens) {
    const k = snap ? 1 : 1 - Math.exp(-dt * 2.4);
    cam.x = lerp(cam.x, lens.x, k);
    cam.y = lerp(cam.y, lens.y, k);
    cam.zoom = lerp(cam.zoom, lens.zoom, k);
    return;
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  const base = Math.min(cam.w / 1024, cam.h / 640);
  const wantZoom = base * clamp(0.62 - speed * 0.00055, 0.38, 0.62);
  const lead = clamp(speed * 0.9, 0, 260);
  const sp = speed || 1;
  const tx = ship.x + (ship.vx / sp) * lead;
  const ty = ship.y + (ship.vy / sp) * lead;
  const k = snap ? 1 : 1 - Math.exp(-dt * 2.2);
  cam.x = lerp(cam.x, tx, k);
  cam.y = lerp(cam.y, ty, k);
  cam.zoom = lerp(cam.zoom, wantZoom, snap ? 1 : 1 - Math.exp(-dt * 0.8));
  cam.shake = Math.max(0, cam.shake - dt * 2);
}

export function worldToScreen(cam, x, y) {
  return { x: (x - cam.x) * cam.zoom + cam.w / 2, y: (y - cam.y) * cam.zoom + cam.h / 2 };
}

export function screenToWorld(cam, sx, sy) {
  return { x: (sx - cam.w / 2) / cam.zoom + cam.x, y: (sy - cam.h / 2) / cam.zoom + cam.y };
}

export function applyWorldTransform(ctx, cam, dpr) {
  const z = cam.zoom * dpr;
  const jx = cam.shake ? (Math.sin(cam.shake * 91) * cam.shake * 6) : 0;
  ctx.setTransform(z, 0, 0, z, (cam.w / 2 - cam.x * cam.zoom + jx) * dpr, (cam.h / 2 - cam.y * cam.zoom) * dpr);
}

export function onScreen(cam, x, y, pad) {
  const s = worldToScreen(cam, x, y);
  const p = pad * cam.zoom;
  return s.x > -p && s.y > -p && s.x < cam.w + p && s.y < cam.h + p;
}
