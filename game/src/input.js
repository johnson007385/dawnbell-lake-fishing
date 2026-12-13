// Dawnbell Lake — keyboard and mouse, translated into game intentions.
// main.js owns what each intention does in each phase.

export function bindInput(canvas, view, handlers) {
  const held = { space: false, mouse: false };

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * view.width,
      y: (event.clientY - rect.top) / rect.height * view.height,
    };
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      held.space = true;
      handlers.press();
    } else if (key >= '1' && key <= '3') handlers.spot(Number(key) - 1);
    else if (key === 'q') handlers.bait(0);
    else if (key === 'w') handlers.bait(1);
    else if (key === 'e') handlers.bait(2);
    else if (key === 'b' || key === 'escape') handlers.shop();
    else if (key === 'r') handlers.reelIn();
    else if (key === 'm') handlers.mute();
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Spacebar') {
      held.space = false;
      handlers.release();
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toView(event);
    if (handlers.click(point.x, point.y)) return;
    held.mouse = true;
    handlers.press();
  });
  window.addEventListener('pointerup', () => {
    if (!held.mouse) return;
    held.mouse = false;
    handlers.release();
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = toView(event);
    handlers.aim(point.x, point.y);
  });

  return held;
}
