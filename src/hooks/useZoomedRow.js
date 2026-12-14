import { useCallback, useRef, useState } from "react";

/* Holding a card grows exactly that card so it can be read at a glance, and
   letting go of the screen returns it to its own size. Nothing else moves: the
   row never scrolls or centres itself, so it stays exactly where the finger
   left it. Everything is handled on the row itself — no listeners anywhere else
   in the app. */
const CARD = ".kingdom-card, .friend-pick";

export default function useZoomedRow() {
  const track = useRef(null);
  const [active, setActive] = useState(-1);

  const hold = useCallback((event) => {
    const el = track.current;
    const card = event.target?.closest?.(CARD);
    setActive(el && card ? [...el.querySelectorAll(CARD)].indexOf(card) : -1);
  }, []);

  const release = useCallback(() => setActive(-1), []);

  return {
    track,
    active,
    handlers: {
      onTouchStart: hold,
      onTouchEnd: release,
      onTouchCancel: release,
      onMouseDown: hold,
      onMouseUp: release,
      onMouseLeave: release,
    },
  };
}