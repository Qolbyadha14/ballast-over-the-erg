// Keyboard + mouse. A/D or arrows bank, W/S pitch (W climbs),
// Shift/Ctrl or R/F throttle, mouse position steers when held.
// Returns a plain input object the physics step consumes.
export function makeInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0.5, y: 0.5, down: false };
  addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = (e.clientY - r.top) / r.height;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  addEventListener('mouseup', () => { mouse.down = false; });

  return {
    keys, mouse,
    read() {
      let bank = 0, pitch = 0, throttleDelta = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) bank -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) bank += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) pitch += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) pitch -= 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyR')) throttleDelta += 1;
      if (keys.has('ControlLeft') || keys.has('KeyF')) throttleDelta -= 1;
      if (mouse.down) {
        bank = Math.max(-1, Math.min(1, (mouse.x - 0.5) * 2.6));
        pitch = Math.max(-1, Math.min(1, (0.5 - mouse.y) * 2.4));
      }
      return { bank, pitch, throttleDelta };
    },
    pressed(code) { return keys.has(code); },
  };
}
