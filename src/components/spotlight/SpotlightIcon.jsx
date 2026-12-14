import React from "react";

/* The Spotlight mark: a stage lamp throwing its beam, in the same royal blue as
   every other row graphic — a lit spotlight rather than a pair of gloves. */
export default function SpotlightIcon({ className = "spotlight-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M10.4 12.4h6.6L26 29.2H1.6Z" fill="currentColor" opacity=".24" />
      <rect x="8.6" y="2.2" width="10.2" height="9.2" rx="2.7" fill="currentColor" />
      <circle cx="13.7" cy="11.2" r="3.2" fill="currentColor" />
      <circle cx="13.7" cy="11.2" r="1.5" fill="#ffffff" />
      <path
        d="M23.1 2.9l.95 2.25 2.25.95-2.25.95-.95 2.25-.95-2.25-2.25-.95 2.25-.95z"
        fill="currentColor"
        opacity=".6"
      />
    </svg>
  );
}