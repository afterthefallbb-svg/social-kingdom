import React from "react";

/* The Spotlight mark: a camera mounted on a tripod, its light beaming out to
   the right toward the row's title. Royal blue, like every other row graphic. */
export default function SpotlightIcon({ className = "spotlight-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      {/* the beam, widening toward the title */}
      <path d="M18.4 7.4 31 3.4 31 15.8 18.4 10.6Z" fill="currentColor" opacity=".26" />
      {/* camera: viewfinder hump, body, lens barrel and its lit glass */}
      <rect x="5.6" y="2.6" width="5.4" height="2.6" rx="1.1" fill="currentColor" />
      <rect x="2.9" y="4.6" width="12.2" height="8.6" rx="2.1" fill="currentColor" />
      <rect x="14.4" y="7.1" width="4.2" height="3.6" rx="1.3" fill="currentColor" />
      <circle cx="16.3" cy="8.9" r=".95" fill="#ffffff" />
      {/* the tripod: a pole down to three spread legs */}
      <rect x="8.1" y="13.2" width="1.9" height="5.6" rx=".95" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" fill="none">
        <path d="M9.05 18.4 3.6 29.3" />
        <path d="M9.05 18.4v10.9" />
        <path d="M9.05 18.4 14.5 29.3" />
      </g>
    </svg>
  );
}