import React from "react";

/* The Social Kingdom lockup, set in the same lettering as the app's SK mark:
   a heavy modern grotesque in capitals, tight-set, with "Social" in the app's
   royal blue and "Kingdom" in metallic gold, and the crown resting on the K. */
export default function KingdomBrand() {
  return (
    <h1 className="kingdom-brand">
      <span className="sr-only">Social Kingdom</span>
      <svg
        className="kingdom-brand-art"
        viewBox="0 0 1000 240"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="skSocialBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8ea7ff" />
            <stop offset="0.24" stopColor="#4a6bea" />
            <stop offset="0.56" stopColor="#274bdd" />
            <stop offset="0.8" stopColor="#1b36a8" />
            <stop offset="1" stopColor="#3358e0" />
          </linearGradient>
          <linearGradient id="skSocialSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="0.62" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="skKingdomGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffdf0" />
            <stop offset="0.15" stopColor="#fdf2c0" />
            <stop offset="0.37" stopColor="#f0d782" />
            <stop offset="0.55" stopColor="#dfb845" />
            <stop offset="0.72" stopColor="#b98d24" />
            <stop offset="0.87" stopColor="#8f6a15" />
            <stop offset="1" stopColor="#d9b757" />
          </linearGradient>
          <linearGradient id="skGoldSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffef5" stopOpacity="0.85" />
            <stop offset="0.22" stopColor="#fffef5" stopOpacity="0.25" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.86" stopColor="#7a5a10" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="skCrownGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffbe2" />
            <stop offset="0.3" stopColor="#f4dc93" />
            <stop offset="0.58" stopColor="#d3ac3c" />
            <stop offset="0.8" stopColor="#a87d16" />
            <stop offset="1" stopColor="#e7c65f" />
          </linearGradient>
          <filter id="skSocialShadow" x="-20%" y="-40%" width="140%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#1b36a8" floodOpacity="0.25" />
          </filter>
          <filter id="skGoldShadow" x="-20%" y="-40%" width="140%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#7a5a10" floodOpacity="0.3" />
          </filter>
          <filter id="skCrownShadow" x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#7a5a10" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* SOCIAL */}
        <text
          x="52"
          y="196"
          fontSize="100"
          textLength="372"
          lengthAdjust="spacing"
          fill="url(#skSocialBlue)"
          filter="url(#skSocialShadow)"
        >
          SOCIAL
        </text>
        <text x="52" y="196" fontSize="100" textLength="372" lengthAdjust="spacing" fill="url(#skSocialSheen)">
          SOCIAL
        </text>

        {/* KINGDOM */}
        <g filter="url(#skGoldShadow)" stroke="#8a6512" paintOrder="stroke">
          <text
            x="452"
            y="222"
            fontSize="150"
            textLength="108"
            lengthAdjust="spacing"
            strokeWidth="2.2"
            fill="url(#skKingdomGold)"
          >
            K
          </text>
          <text
            x="560"
            y="196"
            fontSize="100"
            textLength="396"
            lengthAdjust="spacing"
            strokeWidth="2"
            fill="url(#skKingdomGold)"
          >
            INGDOM
          </text>
        </g>
        <g fill="url(#skGoldSheen)">
          <text x="452" y="222" fontSize="150" textLength="108" lengthAdjust="spacing">
            K
          </text>
          <text x="560" y="196" fontSize="100" textLength="396" lengthAdjust="spacing">
            INGDOM
          </text>
        </g>

        {/* The crown, resting on the head of the K */}
        <g transform="translate(453 30) scale(0.82)" filter="url(#skCrownShadow)">
          <path
            d="M2 46 L6 34 L21 46 L36 22 L51 46 L66 8 L81 46 L96 22 L111 46 L126 34 L130 46 L130 60 Q130 66 124 66 L8 66 Q2 66 2 60 Z"
            fill="url(#skCrownGold)"
            stroke="#8a6512"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M2 46 L130 46" stroke="#fff6cf" strokeWidth="2" strokeOpacity="0.8" fill="none" />
          <path d="M6 60 L126 60" stroke="#8a6512" strokeWidth="1.4" strokeOpacity="0.45" fill="none" />
          <g fill="url(#skCrownGold)" stroke="#8a6512" strokeWidth="1.6">
            <circle cx="6" cy="32" r="4" />
            <circle cx="36" cy="20" r="4.5" />
            <circle cx="66" cy="6" r="5" />
            <circle cx="96" cy="20" r="4.5" />
            <circle cx="126" cy="32" r="4" />
          </g>
          <g fill="#ffffff" fillOpacity="0.6">
            <circle cx="4.8" cy="30.6" r="1.4" />
            <circle cx="34.6" cy="18.6" r="1.6" />
            <circle cx="64.4" cy="4.6" r="1.8" />
            <circle cx="94.6" cy="18.6" r="1.6" />
            <circle cx="124.8" cy="30.6" r="1.4" />
          </g>
          <path d="M66 47 L72 54 L66 61 L60 54 Z" fill="#274bdd" stroke="#f7e6a8" strokeWidth="1.2" />
          <circle cx="34" cy="54" r="2.6" fill="#fff3c4" stroke="#8a6512" strokeWidth="0.8" />
          <circle cx="98" cy="54" r="2.6" fill="#fff3c4" stroke="#8a6512" strokeWidth="0.8" />
        </g>
      </svg>
    </h1>
  );
}