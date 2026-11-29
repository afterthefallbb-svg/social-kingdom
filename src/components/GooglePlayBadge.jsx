import React from "react";
import { trackPlayTap } from "@/lib/viewTracking";

/* The app is also in the Play Store. This is the store's own badge shape,
   drawn in code so it can never come through as a broken image. */
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.base6ac40db708d83e8619ab9efd.app";

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sk-play-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00c3ff" />
          <stop offset="38%" stopColor="#00e676" />
          <stop offset="68%" stopColor="#ffd54f" />
          <stop offset="100%" stopColor="#ff5252" />
        </linearGradient>
      </defs>
      <path
        d="M3.6 2.3 13.9 12 3.6 21.7A1.6 1.6 0 0 1 3 20.4V3.6c0-.5.2-1 .6-1.3Z"
        fill="url(#sk-play-gradient)"
      />
      <path d="M16.9 14.6 6.3 21.2l9.1-5.2 1.5-1.4Z" fill="#ff5252" opacity=".85" />
      <path d="M16.9 9.4 15.4 8 6.3 2.8l10.6 6.6Z" fill="#00c3ff" opacity=".85" />
    </svg>
  );
}

export default function GooglePlayBadge({ className = "" }) {
  return (
    <a
      href={PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackPlayTap}
      aria-label="Get Social Kingdom on Google Play"
      className={`inline-flex items-center gap-2.5 rounded-xl bg-[#0b0b0d] px-3.5 py-2 text-white sk-lift-sm transition-transform active:scale-[0.98] ${className}`}
    >
      <PlayGlyph />
      <span className="text-left leading-none">
        <span className="block text-[9px] font-medium uppercase tracking-[0.09em] text-white/75">
          Get it on
        </span>
        <span className="mt-1 block text-[15px] font-semibold tracking-tight">Google Play</span>
      </span>
    </a>
  );
}