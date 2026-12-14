import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/* Pressing a row brings the card under the finger — or the leftmost one in view
   — to the middle of the row and grows it so it can be read at a glance. Every
   time the row comes to rest, the card nearest the middle is centred and stays
   enlarged until something outside the row is pressed.

   A pad sits at each end of the track so even the first and last card can reach
   the middle; the row rests scrolled past the leading pad, so it still shows two
   cards exactly as before.

   Touch is tracked with touch events, not pointer events: a finger that starts
   panning the row makes the browser cancel the pointer, which would drop the
   zoom the moment someone actually scrolled. */
const PAD = "kingdom-track-pad";
const CARD = ".kingdom-card, .friend-pick";
const SETTLE = 170;

export default function useZoomedRow() {
  const track = useRef(null);
  const [node, setNode] = useState(null);
  const frame = useRef(0);
  const settle = useRef(0);
  const [active, setActive] = useState(-1);

  const setTrack = useCallback((el) => {
    track.current = el;
    setNode(el);
  }, []);

  const cardsOf = (el) => [...(el?.children || [])].filter((child) => !child.classList.contains(PAD));

  const nearest = useCallback(() => {
    const el = track.current;
    if (!el) return -1;
    const box = el.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = -1;
    let gap = Infinity;
    cardsOf(el).forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - mid);
      if (distance < gap) {
        gap = distance;
        best = i;
      }
    });
    return best;
  }, []);

  // Sliding a card to the middle is the only way it can be read in full.
  const centerCard = useCallback((index, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const card = cardsOf(el)[index];
    if (!card) return;
    const box = el.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const delta = rect.left + rect.width / 2 - (box.left + box.width / 2);
    if (Math.abs(delta) < 2) return;
    el.scrollTo({ left: Math.max(0, el.scrollLeft + delta), behavior: smooth ? "smooth" : "auto" });
  }, []);

  // The row rests past its leading pad, so the two cards in view stay put.
  useLayoutEffect(() => {
    if (!node) return;
    const pad = node.querySelector(`.${PAD}`);
    if (pad) node.scrollLeft = pad.getBoundingClientRect().width;
  }, [node]);

  const press = useCallback((target) => {
    const el = track.current;
    if (!el) return;
    const cards = cardsOf(el);
    if (!cards.length) return;
    const hit = target?.closest?.(CARD);
    const box = el.getBoundingClientRect();
    const index =
      hit && cards.includes(hit)
        ? cards.indexOf(hit)
        : Math.max(0, cards.findIndex((card) => card.getBoundingClientRect().right > box.left + 8));
    setActive(index);
    centerCard(index, true);
  }, [centerCard]);

  const onTouchStart = useCallback((event) => press(event.target), [press]);

  const onPointerDown = useCallback(
    (event) => {
      if (event.pointerType === "touch") return;
      press(event.target);
    },
    [press]
  );

  // While the row moves, the card nearest the middle is the one being read; when
  // it stops, that card is brought exactly to the middle and stays enlarged.
  const onScroll = useCallback(() => {
    if (!frame.current) {
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        setActive(nearest());
      });
    }
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const index = nearest();
      setActive(index);
      centerCard(index, true);
    }, SETTLE);
  }, [nearest, centerCard]);

  // Pressing anywhere outside the row lets the cards return to their own size.
  useEffect(() => {
    const clear = (event) => {
      const el = track.current;
      if (el && event.target instanceof Node && el.contains(event.target)) return;
      setActive(-1);
    };
    document.addEventListener("pointerdown", clear, true);
    return () => document.removeEventListener("pointerdown", clear, true);
  }, []);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(settle.current);
    },
    []
  );

  return {
    track,
    setTrack,
    active,
    handlers: { onTouchStart, onPointerDown, onScroll },
  };
}