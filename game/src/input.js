// Keyboard and mouse: W/S (or arrows) burner and vent, A/D prop,
// SPACE drops a crate, B drops ballast. Mouse hold burns, mouse
// position trims the prop. Edge actions queue once per press.

export function makeInput(canvas) {
  const keys = new Set();
  const input = {
    burner: false, vent: false, thrust: 0,
    dropBallast: false, dropCrate: false,
    mouseBurner: false, mouseThrust: 0, usingMouse: false,
  };
  const queued = { dropBallast: false, dropCrate: false, restart: false, pause: false, mute: false, start: false };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    if (k === ' ') queued.dropCrate = true;
    if (k === 'b') queued.dropBallast = true;
    if (k === 'r') queued.restart = true;
    if (k === 'p') queued.pause = true;
    if (k === 'm') queued.mute = true;
    if (k === 'enter') queued.start = true;
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  canvas.addEventListener('pointerdown', () => {
    input.mouseBurner = true; input.usingMouse = true; queued.start = true;
  });
  window.addEventListener('pointerup', () => { input.mouseBurner = false; });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const rel = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    input.mouseThrust = Math.abs(rel) < 0.18 ? 0 : Math.sign(rel) * Math.min(1, Math.abs(rel));
    if (Math.abs(rel) > 0.18) input.usingMouse = true;
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    queued.dropCrate = true;
  });

  input.poll = () => {
    input.burner = keys.has('w') || keys.has('arrowup') || input.mouseBurner;
    input.vent = keys.has('s') || keys.has('arrowdown');
    let thrust = 0;
    if (keys.has('a') || keys.has('arrowleft')) thrust -= 1;
    if (keys.has('d') || keys.has('arrowright')) thrust += 1;
    if (thrust === 0 && input.usingMouse) thrust = input.mouseThrust;
    input.thrust = thrust;
    input.dropBallast = queued.dropBallast;
    input.dropCrate = queued.dropCrate;
    queued.dropBallast = false;
    queued.dropCrate = false;
    return input;
  };
  input.take = (name) => {
    const v = queued[name];
    queued[name] = false;
    return v;
  };
  return input;
}
