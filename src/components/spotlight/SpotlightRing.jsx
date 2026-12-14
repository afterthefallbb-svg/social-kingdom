import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* A deck of small cards stood on end in a circle, tipped so the cards at the
   back peek over the front one. Dragging it sideways — or tapping the arrows —
   moves through the category's stories, most popular first. */
const PER_CARD = 34;

export default function SpotlightRing({ count, index, onChange }) {
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);
  if (!count) return null;

  const step = 360 / count;
  // A tight ring: cards sit close enough to read as one deck, wide enough that
  // the ones at the back peek over the front card.
  const radius = Math.min(112, Math.max(50, 24 / Math.tan(Math.PI / Math.max(count, 6))));
  const clamp = (n) => Math.min(count - 1, Math.max(0, n));

  function down(event) {
    drag.current = { x: event.clientX, start: index };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function move(event) {
    if (!drag.current) return;
    const next = clamp(drag.current.start + Math.round((drag.current.x - event.clientX) / PER_CARD));
    if (next !== index) onChange(next);
  }
  function up(event) {
    drag.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  return (
    <div className="spotlight-ring-wrap">
      <button
        type="button"
        className="spotlight-ring-arrow"
        onClick={() => onChange(clamp(index - 1))}
        disabled={index === 0}
        aria-label="More popular story"
      >
        <ChevronLeft />
      </button>

      <div
        className={`spotlight-ring ${dragging ? "is-dragging" : ""}`}
        role="slider"
        tabIndex={0}
        aria-label="Scroll through this category's stories"
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={index + 1}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") onChange(clamp(index - 1));
          if (event.key === "ArrowRight") onChange(clamp(index + 1));
        }}
      >
        <div className="spotlight-ring-stage" style={{ transform: `rotateX(-12deg) rotateY(${-index * step}deg)` }}>
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className={`spotlight-mini ${i === index ? "is-front" : ""}`}
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        className="spotlight-ring-arrow"
        onClick={() => onChange(clamp(index + 1))}
        disabled={index === count - 1}
        aria-label="Less popular story"
      >
        <ChevronRight />
      </button>
    </div>
  );
}