// The frame loop: fixed 60 Hz simulation steps with an accumulator, then one render per animation frame.

const STEP = 1 / 60;

export function runLoop(tick, draw) {
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      tick(STEP);
      acc -= STEP;
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
