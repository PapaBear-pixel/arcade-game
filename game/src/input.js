// Keyboard and mouse input: direction, punch and confirm/pause actions.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_PUNCH = 4;

export function createInput(canvas) {
  let left = false;
  let right = false;
  let actions = 0;
  let mouseX = null;
  let punchQueued = false;

  function key(code, down) {
    if (code === 'ArrowLeft' || code === 'KeyA') left = down;
    else if (code === 'ArrowRight' || code === 'KeyD') right = down;
    else if (down && (code === 'Space' || code === 'KeyJ' || code === 'Enter')) {
      actions |= ACTION_CONFIRM | ACTION_PUNCH;
      punchQueued = true;
    } else if (down && code === 'KeyP') actions |= ACTION_PAUSE;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    key(event.code, true);
  });
  window.addEventListener('keyup', (event) => key(event.code, false));

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) / rect.width;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) / rect.width;
    actions |= ACTION_CONFIRM | ACTION_PUNCH;
    punchQueued = true;
    event.preventDefault();
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  /** -1, 0 or 1. Mouse position steers toward the pointer when no key is held. */
  function direction(playerX, playerWidth, fieldWidth) {
    if (left && !right) return -1;
    if (right && !left) return 1;
    if (mouseX === null) return 0;
    const target = mouseX * fieldWidth - playerWidth / 2;
    const centre = playerX + playerWidth / 2;
    if (target > centre + 10) return 1;
    if (target < centre - 10) return -1;
    return 0;
  }

  function takePunch() {
    const queued = punchQueued;
    punchQueued = false;
    return queued;
  }

  return { takeActions, direction, takePunch };
}
