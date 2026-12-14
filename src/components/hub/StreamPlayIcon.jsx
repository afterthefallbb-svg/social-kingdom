import React from "react";

const ROYAL = "hsl(var(--luxe-royal))";

/* The stream mark: a solid royal-blue circle with a white play triangle inside.
   It sits beside the Stream name, and beside the watched count on every video
   card, so a video always reads as a video at a glance. */
export default function StreamPlayIcon({ className = "" }) {
  return (
    <svg className={`sk-play-badge ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.4" fill={ROYAL} />
      <path d="M9.7 7.4 16.9 12l-7.2 4.6Z" fill="#ffffff" />
    </svg>
  );
}