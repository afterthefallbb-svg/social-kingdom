import { useCallback, useEffect, useRef, useState } from "react";

/* Pressing a row and dragging through it grows the card in the middle so it can
   be read at a glance, and pressing first brings the leftmost card in view to
   the middle of the row. Releasing lets the row settle back as it was.

   Touch is tracked with touch events, not pointer events: a finger that starts
   panning the row makes the browser cancel the pointer, which would drop the
   zoom the moment someone actually scrolled. */
export default function useZoomedRow() {
  const track = useRef(null);
  const pressed = useRef(false);
  const frame = useRef(0);
  const [active, setActive] = useState(-1);

  const nearest = () => {
    const node = track.current;
    if (!node) return -1;
    const box = node.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = -1;
    let gap = Infinity;
    [...node.children].forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - mid);
      if (distance < gap) {
        gap = distance;
        best = i;
      }
    });
    return best;
  };

  // The card showing at the left edge is the one being looked at; on a finger
  // press it also slides to the middle so it can be read at full size.
  const focusLeftmost = useCallback((center) => {
    const node = track.current;
    if (!node) return;
    const cards = [...node.children];
    if (!cards.length) return;
    const box = node.getBoundingClientRect();
    const card = cards.find((c) => c.getBoundingClientRect().right > box.left + 8) || cards[0];
    if (center) {
      const rect = card.getBoundingClientRect();
      const delta = rect.left + rect.width / 2 - (box.left + box.width / 2);
      if (Math.abs(delta) > 2) {
        node.scrollTo({ left: Math.max(0, node.scrollLeft + delta), behavior: "smooth" });
      }
    }
    setActive(cards.indexOf(card));
  }, []);

  const onTouchStart = useCallback(() => {
    pressed.current = true;
    focusLeftmost(true);
  }, [focusLeftmost]);

  const onPointerDown = useCallback((event) => {
    if (event.pointerType === "touch") return;
    pressed.current = true;
    focusLeftmost(false);
  }, [focusLeftmost]);

  const onScroll = useCallback(() => {
    if (!pressed.current || frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (pressed.current) setActive(nearest());
    });
  }, []);

  const release = useCallback(() => {
    pressed.current = false;
    setActive(-1);
  }, []);

  // A touch pointer is cancelled and removed by the browser mid-pan, so only
  // the touch events above may end a finger's zoom.
  const releasePointer = useCallback((event) => {
    if (event.pointerType === "touch") return;
    release();
  }, [release]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return {
    track,
    active,
    handlers: {
      onTouchStart,
      onTouchEnd: release,
      onTouchCancel: release,
      onPointerDown,
      onPointerUp: releasePointer,
      onPointerLeave: releasePointer,
      onScroll,
    },
  };
}