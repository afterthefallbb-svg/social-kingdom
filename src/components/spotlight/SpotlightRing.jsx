import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* A small deck of cards stood on end in a circle, tipped so the cards at the
   back peek over the front one. Dragging it sideways, or tapping the arrows on
   its edges, turns it round and round: it never stops at the end of a category. */
const CARD_W = 26;
const CARD_H = 34;
const DRAG_PER_CARD = 26;

export default function SpotlightRing({ count, onFront }) {
  const drag = useRef(null);
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);

  const step = 360 / Math.max(count, 1);
  const radius = Math.min(44, Math.max(26, 13 / Math.tan(Math.PI / Math.max(count, 6))));
  const front = count ? ((Math.round(-angle / step) % count) + count) % count : 0;

  useEffect(() => {
    if (count) onFront?.(front);
  }, [count, front, onFront]);

  if (!count) return null;

  function down(event) {
    drag.current = { x: event.clientX, angle };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function move(event) {
    if (!drag.current) return;
    setAngle(drag.current.angle + ((event.clientX - drag.current.x) / DRAG_PER_CARD) * step);
  }
  function up(event) {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    // Settle on a card, and keep turning from there — the ring loops forever.
    setAngle((current) => Math.round(current / step) * step);
  }

  const width = Math.round(radius * 2 + CARD_W + 12);
  const height = Math.round(radius * 0.28 + CARD_H + 10);

  return (
    <div className="spotlight-ring-wrap">
      <button
        type="button"
        className="spotlight-ring-arrow is-prev"
        onClick={() => setAngle((current) => current + step)}
        aria-label="More popular story"
      >
        <ChevronLeft />
      </button>

      <div
        className={`spotlight-ring ${dragging ? "is-dragging" : ""}`}
        style={{ width, height }}
        role="slider"
        tabIndex={0}
        aria-label="Scroll through this category's stories"
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={front + 1}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") setAngle((current) => current + step);
          if (event.key === "ArrowRight") setAngle((current) => current - step);
        }}
      >
        <div className="spotlight-ring-stage" style={{ transform: "rotateX(-16deg)" }}>
          {Array.from({ length: count }, (_, i) => {
            const turned = (((i * step + angle) % 360) + 360) % 360;
            return (
              <span
                key={i}
                className={`spotlight-mini ${i === front ? "is-front" : ""}`}
                style={{ transform: `rotateY(${turned}deg) translateZ(${radius}px)` }}
              />
            );
          })}
        </div>
      </div>

      <button
        type="button"
        className="spotlight-ring-arrow is-next"
        onClick={() => setAngle((current) => current - step)}
        aria-label="Less popular story"
      >
        <ChevronRight />
      </button>
    </div>
  );
}