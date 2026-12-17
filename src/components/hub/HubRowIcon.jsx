import React from "react";
import { Users } from "lucide-react";
import CategoryArt from "@/components/category/CategoryArt";
import StreamPlayIcon from "@/components/hub/StreamPlayIcon";

const ROYAL = "hsl(var(--luxe-royal))";

/* The little graphic beside each hub category. The music category carries the
   same microphone pin as the map, and the events pin and stream circle are
   filled royal blue — a white symbol inside — so they read at a glance instead
   of as thin hollow outlines. */
export default function HubRowIcon({ kind }) {
  if (kind === "artists") {
    return <CategoryArt category="artists" className="kingdom-row-icon" />;
  }

  if (kind === "events") {
    return (
      <svg className="kingdom-row-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 1.6A8.4 8.4 0 0 0 3.6 10c0 5.3 6.5 11.3 7.9 12.6a.7.7 0 0 0 1 0C13.9 21.3 20.4 15.3 20.4 10A8.4 8.4 0 0 0 12 1.6Z"
          fill={ROYAL}
        />
        <circle cx="12" cy="9.9" r="3.1" fill="#ffffff" />
      </svg>
    );
  }

  if (kind === "stream") {
    return <StreamPlayIcon className="kingdom-row-icon" />;
  }

  // Level Up's category graphic is the same game controller as the Level Up
  // toggle on the top row, filled royal like the other row graphics, with its
  // directional pad and buttons cut out in white.
  if (kind === "teams" || kind === "games") {
    return (
      <svg className="kingdom-row-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M17.3 4.6H6.7A4.7 4.7 0 0 0 2 8.9c-.1.6-.7 5.5-.7 7.1a3.5 3.5 0 0 0 3.5 3.5c1.1 0 1.8-.6 2.4-1.2l1.2-1.2c.4-.4 1-.6 1.5-.6h4.2c.6 0 1.1.2 1.5.6l1.2 1.2c.6.6 1.3 1.2 2.4 1.2a3.5 3.5 0 0 0 3.5-3.5c0-1.6-.6-6.5-.7-7.1a4.7 4.7 0 0 0-4.7-4.3Z"
          fill={ROYAL}
        />
        <rect x="6.3" y="9.2" width="4.2" height="1.5" rx=".75" fill="#ffffff" />
        <rect x="7.65" y="7.85" width="1.5" height="4.2" rx=".75" fill="#ffffff" />
        <circle cx="15.3" cy="9.3" r="1.05" fill="#ffffff" />
        <circle cx="17.6" cy="11.6" r="1.05" fill="#ffffff" />
      </svg>
    );
  }

  // Recommended friends carries a solid royal silhouette, matching the other
  // filled row graphics.
  if (kind === "friends") {
    return (
      <svg className="kingdom-row-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9.4" cy="7.6" r="4.2" fill={ROYAL} />
        <path d="M9.4 13.4c-4.1 0-7.4 2.3-7.4 5.3v1.5h14.8v-1.5c0-3-3.3-5.3-7.4-5.3Z" fill={ROYAL} />
        <circle cx="17.9" cy="9" r="3.2" fill={ROYAL} />
        <path d="M17.9 13.2c-1.2 0-2.3.3-3.2.8 1.7 1 2.7 2.5 2.7 4.2v2h6.4v-2c0-2.8-2.6-5-5.9-5Z" fill={ROYAL} />
      </svg>
    );
  }

  return <Users />;
}