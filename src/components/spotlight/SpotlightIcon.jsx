import React from "react";

/* The Spotlight mark: a motion picture camera with its two film reels, mounted
   on a tripod, its light beaming out to the right toward the row's title.
   Royal blue, like every other row graphic. */
export default function SpotlightIcon({ className = "spotlight-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      {/* the beam, widening toward the title */}
      <path d="M20.2 9.4 31 3.4 31 21.8 20.2 15.6Z" fill="currentColor" opacity=".26" />
      {/* the two film reels on top */}
      <circle cx="8.4" cy="6.4" r="3.4" fill="currentColor" />
      <circle cx="15" cy="6.4" r="3.4" fill="currentColor" />
      <circle cx="8.4" cy="6.4" r="1" fill="#ffffff" />
      <circle cx="15" cy="6.4" r="1" fill="#ffffff" />
      {/* camera body, lens barrel and its lit glass */}
      <rect x="3.6" y="9.3" width="13.4" height="7.6" rx="1.8" fill="currentColor" />
      <rect x="17" y="10.7" width="3.4" height="3.8" rx="1.2" fill="currentColor" />
      <circle cx="18.6" cy="12.6" r=".95" fill="#ffffff" />
      {/* the tripod: a pole down to three spread legs */}
      <rect x="9.5" y="16.7" width="1.9" height="4.7" rx=".95" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" fill="none">
        <path d="M10.45 21.2 4.9 30.4" />
        <path d="M10.45 21.2v9.2" />
        <path d="M10.45 21.2 16 30.4" />
      </g>
    </svg>
  );
}