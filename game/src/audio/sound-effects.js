// The game's sounds, named for what they answer: a scan ping, a burn, a discovery chime, an ending.

import { createSynth } from './synth.js';

export function createSoundEffects() {
  const s = createSynth();
  return {
    unlock: s.unlock,
    scan: () => { s.tone(520, 0.5, 'sine', 0.07, 1400); s.tone(1400, 0.35, 'triangle', 0.03, 700, 0.25); },
    burn: () => { s.noise(0.5, 0.12); s.tone(90, 0.5, 'sawtooth', 0.05, 45); },
    discover: () => [523, 659, 784, 1046].forEach((f, i) => s.tone(f, 0.35, 'triangle', 0.06, 0, i * 0.09)),
    ending: (won) => (won ? [392, 523, 659, 784, 1046] : [392, 330, 262, 196]).forEach((f, i) => s.tone(f, 0.6, 'sine', 0.07, 0, i * 0.16)),
  };
}
