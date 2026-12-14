import { useCallback, useEffect, useRef, useState } from "react";

/* Holding a card grows exactly that card so it can be read at a glance, and
   letting go of the screen returns it to its own size. Nothing else moves: the
   row never scrolls or centres itself, so it stays exactly where the finger
   left it. */
const CARD = ".kingdom-card, .friend-pick";

export default function useZoomedRow() {
  const track = useRef(null);
  const [active, setActive] = useState(-1);

  const indexOf = (target) => {
    const el = track.current;
    const card = target?.closest?.(CARD);
    if (!el || !card || !el.contains(card)) return -1;
    return [...el.children].indexOf(card);
  };

  const hold = useCallback((event) => {
    setActive(indexOf(event.target));
  }, []);

  const release = useCallback(() => setActive(-1), []);

  // A mouse let go outside the row, or a touch the system interrupts, still
  // shrinks the card back.
  useEffect(() => {
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [release]);

  return {
    track,
    active,
    handlers: {
      onTouchStart: hold,
      onTouchEnd: release,
      onTouchCancel: release,
      onPointerDown: (event) => {
        if (event.pointerType !== "touch") hold(event);
      },
    },
  };
}