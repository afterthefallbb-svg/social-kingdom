import React from "react";

/* The wordmark is drawn in the page itself — a solid crown and serif lettering —
   so it stays razor sharp at every screen size and pixel density instead of
   being a small bitmap that has to be stretched. */
export default function KingdomBrand() {
  return (
    <h1 className="kingdom-brand">
      <svg
        className="kingdom-brand-crown"
        viewBox="0 0 100 16"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="none"
      >
        <path d="M4 14H96L88 3L72 8L50 1.5L28 8L12 3Z" fill="currentColor" />
      </svg>
      <span className="kingdom-brand-word">Social Kingdom</span>
    </h1>
  );
}