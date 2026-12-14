import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";

// Official platform players, edge to edge. YouTube and TikTok each render inside
// their own iframe, so the clip keeps its native quality, captions and controls —
// and because the player now fills the whole screen instead of sitting in a small
// 16:9 window, YouTube serves its largest available stream and the video reads as
// full screen rather than a picture inside a box.
//
// An iframe swallows touch gestures, which would stop a swipe from moving to the
// next video. So until someone taps, a transparent layer sits over the player:
// swiping on it scrolls the feed exactly like a native clip, and one tap hands the
// screen to the platform's own player for play, pause, scrub and captions.
export default function EmbedFrame({ provider, videoId, active, title }) {
  const [armed, setArmed] = useState(false);

  // Every time this slide comes back into view it starts swipeable again.
  useEffect(() => {
    if (!active) setArmed(false);
  }, [active]);

  if (!videoId) return null;

  const overlay = !armed && (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setArmed(true);
      }}
      className="absolute inset-0 z-10 flex items-center justify-center"
      aria-label="Tap to play video"
    >
      <span className="flex items-center gap-2 rounded-full bg-black/55 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm">
        <Play size={16} className="fill-white" />
        Tap to play
      </span>
    </button>
  );

  if (provider === "tiktok") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-black">
        <iframe
          key={active ? "active" : "idle"}
          src={`https://www.tiktok.com/embed/v2/${videoId}`}
          title={title || "TikTok video"}
          className="absolute inset-0 h-full w-full border-0"
          allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading={active ? "eager" : "lazy"}
        />
        {overlay}
      </div>
    );
  }

  // YouTube rejects a player whose embedding page sends no referrer or an
  // undeclared origin ("player configuration error"). Declaring the origin and
  // letting the browser send it keeps the player valid inside our window.
  const origin =
    typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";
  const src =
    `https://www.youtube.com/embed/${videoId}` +
    `?playsinline=1&rel=0&modestbranding=1&autoplay=${active ? 1 : 0}` +
    (origin ? `&origin=${origin}` : "");

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <iframe
        key={active ? "active" : "idle"}
        src={src}
        title={title || "YouTube video"}
        className="absolute inset-0 h-full w-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        loading={active ? "eager" : "lazy"}
      />
      {overlay}
    </div>
  );
}