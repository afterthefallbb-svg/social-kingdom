import React from "react";
import { Gamepad2, Trophy, Users } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";

/* One team: its name above the art, then the banner with its badge, the game it
   plays and its record underneath. */
export default function TeamCard({ team, onClick, className = "" }) {
  const members = team.roster?.length || team.member_count || 0;
  return (
    <button type="button" onClick={onClick} className={`flex min-w-0 flex-col text-left ${className}`}>
      <span className="flex items-baseline gap-1.5">
        <span className="truncate text-[13px] font-bold leading-tight text-foreground">{team.name}</span>
        <span className="shrink-0 text-[11px] font-semibold text-muted-foreground">[{team.tag}]</span>
      </span>
      <span className="relative mt-1 block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted sk-lift-sm">
        <Image
          src={team.banner_url}
          fallback={coverPhoto(team.id || team.name, "", "generic")}
          alt=""
          className="h-full w-full"
        />
        {team.is_recruiting && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary-foreground">
            Recruiting
          </span>
        )}
        <span className="absolute bottom-1.5 left-1.5 grid h-8 w-8 place-items-center overflow-hidden rounded-xl border border-border bg-card">
          <Image
            src={team.avatar_url || team.banner_url}
            fallback={coverPhoto(team.name, "", "generic")}
            alt=""
            className="h-full w-full"
            focalPointX={0.5}
            focalPointY={0.35}
          />
        </span>
      </span>
      <span className="mt-1 flex items-center gap-1 text-[11.5px] font-semibold text-muted-foreground">
        <Gamepad2 size={12} className="text-primary" />
        <span className="truncate">{team.game_name}</span>
      </span>
      <span className="mt-0.5 flex items-center gap-2.5 text-[11.5px] font-semibold text-muted-foreground">
        <span className="flex items-center gap-1"><Users size={12} />{members}/{team.member_limit}</span>
        <span className="flex items-center gap-1"><Trophy size={12} />{team.wins}W · {team.losses}L</span>
      </span>
    </button>
  );
}