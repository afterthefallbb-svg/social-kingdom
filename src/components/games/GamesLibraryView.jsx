import React from "react";
import GameCard from "@/components/games/GameCard";
import GameFilters from "@/components/games/GameFilters";
import { GAME_GENRES } from "@/lib/gameCategories";

/* The playable games library: every game in Level Up, ranked first to last and
   narrowed by the console or the genre. */
export default function GamesLibraryView({
  games,
  query,
  onQuery,
  platform,
  onPlatform,
  genre,
  onGenre,
  onOpenGame,
}) {
  return (
    <div className="space-y-3 px-3 pb-4 pt-3">
      <GameFilters
        query={query}
        onQuery={onQuery}
        platform={platform}
        onPlatform={onPlatform}
        genre={genre}
        onGenre={onGenre}
        genres={GAME_GENRES.map(category => category.name)}
        platforms={["Mobile"]}
      />
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-extrabold text-foreground">Play Now</h2>
        <span className="text-[11.5px] font-semibold text-muted-foreground">{games.length} games</span>
      </div>
      {games.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} onClick={() => onOpenGame(game)} />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[13px] text-muted-foreground">
          No games match that yet. Try another console or genre.
        </p>
      )}
    </div>
  );
}