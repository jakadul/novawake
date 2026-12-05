// First-run coaching from Wren: each hint fires once, when the moment for it arrives.

import { say } from '../discovery/feedback.js';
import { orbitedSite } from '../ship/orbit-lock.js';

const HINTS = [
  { id: 'start', when: (G) => G.t > 1.5, line: 'Morning, captain. Halcyon is going. Hold right mouse to plot our first burn.' },
  { id: 'plotted', when: (G) => G.plan.active && G.plan.path, line: 'That coral arc is where we go. Click to burn — aim for an ORBIT ✓ ending.' },
  { id: 'scan', when: (G) => G.t > 14 && G.stats.scans === 0, line: 'Tap SPACE to scan. Contacts answer with what they might hold.' },
  { id: 'orbit', when: (G) => orbitedSite(G) && !orbitedSite(G).charted, line: 'We are in orbit. Hold E to survey.' },
  { id: 'chart', when: (G) => G.stats.charted >= 1, line: 'Press M for the chart: every route there is priced against the front.' },
  { id: 'fuel', when: (G) => G.ship.fuel < 30, line: 'Fuel is low. Ice moons refill, and gas giants can be skimmed.' },
  { id: 'front', when: (G) => G.nova.shipGap < 1200, line: 'The front is close behind. Keep moving outward.' },
];

export function updateHints(G) {
  if (G.shotMode) return;
  for (const h of HINTS) {
    if (G.hintsDone.has(h.id)) continue;
    if (G.voice && G.t - G.voice.born < 3) return;
    if (h.when(G)) {
      G.hintsDone.add(h.id);
      say(G, h.line, 7);
      return;
    }
  }
}
