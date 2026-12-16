import React from "react";
import { Heart } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";

/* One game in a grid or a row: its name above the art, its likes underneath,
   the way every other card in the app reads. */
export default function GameCard({ game, onClick, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`flex min-w-0 flex-col text-left ${className}`}>
      <span className="truncate text-[13px] font-bold leading-tight text-foreground">{game.title}</span>
      <span className="relative mt-1 block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted sk-lift-sm">
        <Image src={game.image} fallback={coverPhoto(game.slug, "", "generic")} alt="" className="h-full w-full" />
      </span>
      {game.embed && game.likes === 0 ? <span className="mt-1 text-xs font-semibold text-primary">Play in Social Kingdom</span> : <span className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-muted-foreground"><Heart size={13} fill="currentColor" strokeWidth={0} className="text-primary" />{formatCount(game.likes)}</span>}
    </button>
  );
}