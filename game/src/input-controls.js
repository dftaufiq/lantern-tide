// Keyboard and mouse controls: A/D or arrows bank, W/S pitch, Shift/Ctrl throttle,
// SPACE lights the lantern, C toggles cockpit, 1–3 pick a refit, R restarts, M mutes.

export function createInput(canvas, handlers) {
  const input = {
    left: false, right: false, up: false, down: false,
    throttleUp: false, throttleDown: false, mouseSteer: 0, hoverX: -1, hoverY: -1,
  };
  const keys = {
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    ShiftLeft: 'throttleUp', ShiftRight: 'throttleUp',
    ControlLeft: 'throttleDown', ControlRight: 'throttleDown',
  };
  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) handlers.onLight(); }
    if (e.code === 'KeyC' && !e.repeat) handlers.onCockpit();
    if (e.code === 'KeyR' && !e.repeat) handlers.onRestart();
    if (e.code === 'KeyM' && !e.repeat) handlers.onMute();
    if (['Digit1', 'Digit2', 'Digit3'].includes(e.code) && !e.repeat) {
      handlers.onRefit(Number(e.code.slice(-1)) - 1);
    }
    handlers.onAnyInput();
  });
  window.addEventListener('keyup', (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.hoverX = ((e.clientX - rect.left) / rect.width) * 1280;
    input.hoverY = ((e.clientY - rect.top) / rect.height) * 720;
    const rel = (e.clientX - rect.left) / rect.width - 0.5;
    input.mouseSteer = Math.abs(rel) < 0.06 ? 0 : Math.max(-0.8, Math.min(0.8, rel * 1.7));
  });
  canvas.addEventListener('pointerdown', (e) => {
    handlers.onAnyInput();
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    handlers.onClick(x, y);
  });
  canvas.addEventListener('pointerleave', () => { input.mouseSteer = 0; });
  return input;
}
