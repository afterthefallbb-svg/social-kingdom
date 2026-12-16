import React from "react";
import { Gamepad2, Play } from "lucide-react";
import { Image } from "@/components/ui/sk-image";

/* The games this person has played, and the one still open. */
export default function MyGamesView({ games, mode, onPlay }) {
  if (!games.length) {
    return (
      <div className="px-3 pb-4 pt-16 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary">
          <Gamepad2 size={30} />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {mode === "my"
            ? "You haven't played any games yet. Tap a game in Games to start playing!"
            : "No games in progress right now. Pick one from Games to start playing!"}
        </p>
      </div>
    );
  }

  return (
    <div className="px-3 pb-4 pt-3">
      <div className="grid grid-cols-4 gap-2.5">
        {games.map((game) => (
          <button key={game.embed} type="button" onClick={() => onPlay(game)} className="flex flex-col items-center">
            <span className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted shadow-sm">
              {game.image ? (
                <Image src={game.image} fittingType="fill" className="h-full w-full" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-2xl">🎮</span>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                <Play size={18} className="fill-white text-white" />
              </span>
              {mode === "current" && (
                <span className="absolute right-1 top-1 h-2 w-2 animate-pulse rounded-full bg-green-500" />
              )}
            </span>
            <span className="mt-1 line-clamp-2 w-full text-center text-[10px] leading-tight text-muted-foreground">
              {game.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}