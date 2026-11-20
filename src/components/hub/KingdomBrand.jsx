import React from "react";

/* The Social Kingdom lockup, drawn as vector art so it stays razor sharp on the
   white hub header: "Social" in glossy blue, "Kingdom" in metallic gold with an
   oversized K, and the jewelled gold crown rising behind the word. */
export default function KingdomBrand() {
  return (
    <h1 className="kingdom-brand">
      <span className="sr-only">Social Kingdom</span>
      <svg
        className="kingdom-brand-art"
        viewBox="0 0 1000 300"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="skSocialBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#aee0ff" />
            <stop offset="0.26" stopColor="#66aee6" />
            <stop offset="0.6" stopColor="#2f7cc4" />
            <stop offset="0.84" stopColor="#1d5c9d" />
            <stop offset="1" stopColor="#5aa6de" />
          </linearGradient>
          <linearGradient id="skKingdomGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffbe6" />
            <stop offset="0.22" stopColor="#f7e39b" />
            <stop offset="0.46" stopColor="#e2bf52" />
            <stop offset="0.66" stopColor="#b8912b" />
            <stop offset="0.85" stopColor="#8f6a15" />
            <stop offset="1" stopColor="#d9b757" />
          </linearGradient>
          <linearGradient id="skCrownGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff8d8" />
            <stop offset="0.32" stopColor="#f0d069" />
            <stop offset="0.6" stopColor="#c9a22c" />
            <stop offset="0.82" stopColor="#a87d16" />
            <stop offset="1" stopColor="#e7c65f" />
          </linearGradient>
          <filter id="skSocialShadow" x="-20%" y="-40%" width="140%" height="200%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#2f7cc4" floodOpacity="0.3" />
          </filter>
          <filter id="skGoldShadow" x="-20%" y="-40%" width="140%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#8a6512" floodOpacity="0.28" />
          </filter>
          <filter id="skCrownShadow" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#8a6512" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* The crown sits behind the word so its band is hidden by the letters */}
        <g transform="translate(481 70)" filter="url(#skCrownShadow)">
          <path
            d="M14 106 L28 58 L72 100 L120 34 L166 100 L210 20 L254 100 L300 34 L348 100 L392 58 L406 106 L406 144 Q406 154 396 154 L24 154 Q14 154 14 144 Z"
            fill="url(#skCrownGold)"
            stroke="#8a6512"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M14 106 L406 106" stroke="#fff4c9" strokeWidth="3" strokeOpacity="0.75" fill="none" />
          <path d="M22 144 L398 144" stroke="#8a6512" strokeWidth="2" strokeOpacity="0.5" fill="none" />
          <g fill="url(#skCrownGold)" stroke="#8a6512" strokeWidth="2.4">
            <circle cx="28" cy="54" r="9" />
            <circle cx="120" cy="30" r="10" />
            <circle cx="210" cy="16" r="11" />
            <circle cx="300" cy="30" r="10" />
            <circle cx="392" cy="54" r="9" />
          </g>
          <g fill="#ffffff" fillOpacity="0.55">
            <circle cx="25" cy="51" r="3" />
            <circle cx="117" cy="26" r="3.4" />
            <circle cx="206" cy="12" r="3.8" />
            <circle cx="297" cy="26" r="3.4" />
            <circle cx="389" cy="51" r="3" />
          </g>
          <g fill="#2b4edb" stroke="#f7e6a8" strokeWidth="2">
            <path d="M112 118 L120 126 L112 134 L104 126 Z" />
            <path d="M210 118 L218 126 L210 134 L202 126 Z" />
            <path d="M308 118 L316 126 L308 134 L300 126 Z" />
          </g>
        </g>

        {/* Wordmark */}
        <text
          x="48"
          y="262"
          fontSize="112"
          textLength="352"
          lengthAdjust="spacing"
          fill="url(#skSocialBlue)"
          filter="url(#skSocialShadow)"
        >
          Social
        </text>
        <g filter="url(#skGoldShadow)" stroke="#8a6512" paintOrder="stroke">
          <text
            x="430"
            y="270"
            fontSize="140"
            textLength="101"
            lengthAdjust="spacing"
            strokeWidth="2"
            fill="url(#skKingdomGold)"
          >
            K
          </text>
          <text
            x="531"
            y="262"
            fontSize="112"
            textLength="421"
            lengthAdjust="spacing"
            strokeWidth="1.8"
            fill="url(#skKingdomGold)"
          >
            ingdom
          </text>
        </g>
      </svg>
    </h1>
  );
}