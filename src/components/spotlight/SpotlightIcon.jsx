import React from "react";

/* The Spotlight mark: a lamp on a tripod stand, its light beaming out to the
   right toward the row's title. Royal blue, like every other row graphic. */
export default function SpotlightIcon({ className = "spotlight-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      {/* the beam, widening toward the title */}
      <path d="M15.2 6.1 31 2.6 31 17.6 15.2 12.8Z" fill="currentColor" opacity=".26" />
      {/* lamp head and its lit lens */}
      <rect x="6.4" y="4.3" width="9.4" height="8.6" rx="2.5" fill="currentColor" />
      <rect x="13.4" y="5.9" width="2.7" height="5.4" rx="1.3" fill="#ffffff" />
      {/* the stand: a pole down to three spread legs */}
      <rect x="10.5" y="12.4" width="1.9" height="6.4" rx=".95" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" fill="none">
        <path d="M11.45 18.2 5.9 29.3" />
        <path d="M11.45 18.2v11.1" />
        <path d="M11.45 18.2 17 29.3" />
      </g>
    </svg>
  );
}