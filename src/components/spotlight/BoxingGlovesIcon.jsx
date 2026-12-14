import React from "react";

/* A pair of boxing gloves in the same royal blue as every other row graphic. */
export default function BoxingGlovesIcon({ className = "spotlight-gloves" }) {
  const glove = (
    <>
      <path d="M4.1 13.4c0-3.6 2.5-6.2 5.9-6.2s5.9 2.6 5.9 6.2v3.2c0 2.4-1.9 4.3-4.3 4.3H8.4c-2.4 0-4.3-1.9-4.3-4.3z" />
      <path d="M4.6 15c-1.5.4-2.5 1.7-2.5 3.2 0 1.9 1.5 3.4 3.4 3.4h1.3l-1-3.6z" />
      <rect x="6.1" y="21.4" width="8.4" height="4" rx="1.9" />
    </>
  );
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
      <g>{glove}</g>
      <g transform="translate(32,0) scale(-1,1)">{glove}</g>
    </svg>
  );
}