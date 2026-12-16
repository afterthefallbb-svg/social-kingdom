import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/sk-image";
import { playerPhoto } from "@/lib/teamPhotos";

/* The players on a team: the seeded roster first, then anyone who has joined
   through the app, each with a real photo and their role. */
export default function TeamRoster({ roster = [], limit = 12 }) {
  if (!roster.length) {
    return <p className="text-[12.5px] text-muted-foreground">No one has joined this roster yet.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {roster.slice(0, limit).map((player, index) => (
        <div key={`${player.name}-${index}`} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted">
            <Image src={player.avatar} fallback={playerPhoto(player.name)} alt="" className="h-full w-full" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12.5px] font-bold text-foreground">{player.name}</span>
            <span className="block truncate text-[11px] font-semibold text-muted-foreground">{player.role || "Flex"}</span>
            {player.user_id && <Link className="text-xs text-primary" to={`/level-up/messages?chat=${encodeURIComponent(player.user_id)}`}>Message</Link>}
          </span>
        </div>
      ))}
    </div>
  );
}