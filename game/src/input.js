// Mouse and keyboard input. The renderer registers clickable zones each
// frame; this module turns clicks and keys into named actions for main.js.

export const zones = [];

export function clearZones() {
  zones.length = 0;
}

export function addZone(x, y, w, h, action, data = null) {
  zones.push({ x, y, w, h, action, data });
}

export function zoneAt(x, y) {
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

/** Convert a browser event into the game's fixed 1280x720 space. */
export function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

export function bindInput(canvas, onAction, onHover) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(canvas, event);
    onHover(p, zoneAt(p.x, p.y));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGameCoords(canvas, event);
    const zone = zoneAt(p.x, p.y);
    if (zone) onAction(zone.action, zone.data);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') onAction('card-key', Number(key) - 1);
    else if (key === 'e' || key === ' ') { event.preventDefault(); onAction('end-turn'); }
    else if (key === 'enter') onAction('confirm');
    else if (key === 'escape') onAction('cancel');
    else if (key === 'm') onAction('show-map');
    else if (key === 'h') onAction('help');
    else if (key === 'r') onAction('restart');
    else if (key === 'arrowleft') onAction('target-prev');
    else if (key === 'arrowright' || key === 'tab') { event.preventDefault(); onAction('target-next'); }
  });
}
