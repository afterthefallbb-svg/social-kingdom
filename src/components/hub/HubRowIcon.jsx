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

  // Level Up carries a solid royal controller, filled like the other row
  // graphics, with its pad and buttons cut out in white.
  if (kind === "games") {
    return (
      <svg className="kingdom-row-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M7.6 6.6h8.8c2.6 0 4.8 1.9 5.2 4.5l.8 4.9c.3 2-1.3 3.8-3.3 3.8-1 0-2-.5-2.6-1.4l-1.1-1.5H8.6l-1.1 1.5c-.6.9-1.6 1.4-2.6 1.4-2 0-3.6-1.8-3.3-3.8l.8-4.9c.4-2.6 2.6-4.5 5.2-4.5Z"
          fill={ROYAL}
        />
        <rect x="5.3" y="11.1" width="5" height="1.7" rx=".85" fill="#ffffff" />
        <rect x="6.95" y="9.45" width="1.7" height="5" rx=".85" fill="#ffffff" />
        <circle cx="16.1" cy="10.7" r="1.15" fill="#ffffff" />
        <circle cx="18.5" cy="13.1" r="1.15" fill="#ffffff" />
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