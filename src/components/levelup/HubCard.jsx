import React from "react";
import { Users } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";

/* One game hub: the game's name above its cover, its genre and how many people
   are playing it right now. */
export default function HubCard({ hub, onClick, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`flex min-w-0 flex-col text-left ${className}`}>
      <span className="truncate text-[13px] font-bold leading-tight text-foreground">{hub.name}</span>
      <span className="relative mt-1 block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted sk-lift-sm">
        <Image src={hub.cover_url} fallback={coverPhoto(hub.id || hub.name, "", "generic")} alt="" className="h-full w-full" />
        <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
          {hub.genre}
        </span>
      </span>
      {hub.tagline && (
        <span className="mt-1 line-clamp-2 text-[11.5px] font-semibold leading-snug text-muted-foreground">{hub.tagline}</span>
      )}
      <span className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-primary">
        <Users size={12} />
        {formatCount(hub.player_count)} active
      </span>
    </button>
  );
}