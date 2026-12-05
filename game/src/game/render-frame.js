// One drawn frame: the sector under the camera, then the HUD (or title, chart or end sheet) over it.

import { renderWorld } from '../render/world-renderer.js';
import { renderHud } from '../ui/hud.js';

export function renderFrame(ctx, G, cam, dpr, input) {
  renderWorld(ctx, G, cam, dpr);
  renderHud(ctx, G, cam.w, cam.h, dpr, input);
}
