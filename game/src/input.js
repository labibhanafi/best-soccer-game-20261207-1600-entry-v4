// input.js — keyboard and mouse state, in canvas coordinates.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    moveX: 0,
    moveY: 0,
    sprint: false,
    shootHeld: false,
    shootPressed: false, // consumed by main.js once per press
    passPressed: false, // consumed by main.js once per press
    mouseX: 0,
    mouseY: 0,
    mouseClicked: false, // consumed by main.js once per click
  };

  function refreshMove() {
    const k = input.keys;
    const x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const y = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
    input.moveX = x;
    input.moveY = y;
    input.sprint = k.has('ShiftLeft') || k.has('ShiftRight');
  }

  function toCanvas(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (ev) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code)) {
      ev.preventDefault();
    }
    if (ev.code === 'Space' && !input.keys.has('Space')) input.shootPressed = true;
    if (ev.code === 'KeyX' && !input.keys.has('KeyX')) input.passPressed = true;
    input.keys.add(ev.code);
    if (ev.code === 'Space') input.shootHeld = true;
    refreshMove();
  });
  window.addEventListener('keyup', (ev) => {
    input.keys.delete(ev.code);
    if (ev.code === 'Space') input.shootHeld = false;
    refreshMove();
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.shootHeld = false;
    refreshMove();
  });
  canvas.addEventListener('mousedown', (ev) => {
    const p = toCanvas(ev);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseClicked = true;
  });
  canvas.addEventListener('mousemove', (ev) => {
    const p = toCanvas(ev);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });

  return input;
}
