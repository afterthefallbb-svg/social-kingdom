import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* The small arrows on both sides of a category row: pressing one pages the row
   along, and wraps to the other end when there is nowhere further to go. */
export default function RowScrollArrows({ trackRef, title }) {
  function scroll(direction) {
    const node = trackRef.current;
    if (!node) return;
    const end = node.scrollWidth - node.clientWidth;
    const wrap =
      direction < 0 && node.scrollLeft <= 1
        ? end
        : direction > 0 && node.scrollLeft >= end - 1
        ? 0
        : node.scrollLeft + direction * node.clientWidth;
    node.scrollTo({ left: wrap, behavior: "smooth" });
  }

  return (
    <>
      <button
        type="button"
        className="kingdom-scroll-arrow kingdom-scroll-prev"
        onClick={() => scroll(-1)}
        aria-label={`Scroll ${title} back`}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        className="kingdom-scroll-arrow kingdom-scroll-next"
        onClick={() => scroll(1)}
        aria-label={`Scroll ${title} forward`}
      >
        <ChevronRight />
      </button>
    </>
  );
}