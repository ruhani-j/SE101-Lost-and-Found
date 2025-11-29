/**
 * /cursor/events.js
 * Shared pointer + interaction tracking for the Cuberto-style cursor.
 * Vanilla JS only. Consumers provide callbacks to respond to pointer changes.
 */

const interactiveSelectors = [
  'a',
  'button',
  'input[type="submit"]',
  '[role="button"]',
  '[data-magnetic]',
  '[data-cursor]',
  '[data-hover]',
];

const isInteractiveTarget = (node) => {
  if (!node) return false;
  return Boolean(node.closest(interactiveSelectors.join(',')));
};

/**
 * Binds pointer listeners and notifies the provided callbacks.
 */
export const bindPointerEvents = ({
  onMove,
  onDown,
  onUp,
  onEnterInteractive,
  onLeaveInteractive,
}) => {
  const pointerState = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    deltaX: 0,
    deltaY: 0,
    isDown: false,
    interactiveEl: null,
  };

  const updatePosition = (event) => {
    const nextX = event.clientX ?? pointerState.x;
    const nextY = event.clientY ?? pointerState.y;
    pointerState.deltaX = nextX - pointerState.x;
    pointerState.deltaY = nextY - pointerState.y;
    pointerState.x = nextX;
    pointerState.y = nextY;
    onMove?.(pointerState);
  };

  const handlePointerMove = (event) => {
    updatePosition(event);

    const interactiveEl = isInteractiveTarget(event.target) ? event.target.closest(interactiveSelectors.join(',')) : null;

    if (interactiveEl && pointerState.interactiveEl !== interactiveEl) {
      pointerState.interactiveEl = interactiveEl;
      onEnterInteractive?.(pointerState);
    } else if (!interactiveEl && pointerState.interactiveEl) {
      const previous = pointerState.interactiveEl;
      pointerState.interactiveEl = null;
      onLeaveInteractive?.({ ...pointerState, interactiveEl: previous });
    }
  };

  const handlePointerDown = (event) => {
    pointerState.isDown = true;
    updatePosition(event);
    onDown?.(pointerState);
  };

  const handlePointerUp = (event) => {
    pointerState.isDown = false;
    updatePosition(event);
    onUp?.(pointerState);
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });

  window.addEventListener('blur', () => {
    pointerState.isDown = false;
    onUp?.(pointerState);
  });

  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerdown', handlePointerDown);
    window.removeEventListener('pointerup', handlePointerUp);
  };
};

