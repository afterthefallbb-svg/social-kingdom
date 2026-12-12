import React from "react";
import { UserRound, Users } from "lucide-react";
import CategoryArt from "@/components/category/CategoryArt";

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
    return (
      <svg className="kingdom-row-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.4" fill={ROYAL} />
        <path d="M9.7 7.4 16.9 12l-7.2 4.6Z" fill="#ffffff" />
      </svg>
    );
  }

  const Icon = kind === "friends" ? UserRound : Users;
  return <Icon />;
}