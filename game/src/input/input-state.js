// Keyboard and mouse, read into one plain state object: held actions, the cursor, and one-shot presses
// and clicks that the controls consume once per frame.

export function createInput(canvas) {
  const input = {
    thrust: false, retro: false, plotting: false, survey: false, shift: false, rmb: false,
    mouseX: 0, mouseY: 0, presses: [], clicks: [],
  };
  const held = new Set();
  const sync = () => {
    input.thrust = held.has('KeyW') || held.has('ArrowUp');
    input.retro = held.has('KeyS') || held.has('ArrowDown');
    input.survey = held.has('KeyE');
    input.shift = held.has('ShiftLeft') || held.has('ShiftRight');
    input.plotting = input.rmb || input.shift;
  };
  addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.presses.push(e.code);
    held.add(e.code);
    sync();
  });
  addEventListener('keyup', (e) => { held.delete(e.code); sync(); });
  addEventListener('blur', () => { held.clear(); input.rmb = false; sync(); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousemove', (e) => { input.mouseX = e.clientX; input.mouseY = e.clientY; });
  canvas.addEventListener('mousedown', (e) => {
    input.mouseX = e.clientX; input.mouseY = e.clientY;
    if (e.button === 2) { input.rmb = true; sync(); }
    if (e.button === 0) input.clicks.push({ x: e.clientX, y: e.clientY });
  });
  addEventListener('mouseup', (e) => { if (e.button === 2) { input.rmb = false; sync(); } });
  return input;
}

export function drainInput(input) {
  const presses = input.presses;
  const clicks = input.clicks;
  input.presses = [];
  input.clicks = [];
  return { presses, clicks };
}
