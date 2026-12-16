import React from "react";
import { Link, useNavigate } from "react-router-dom";
import HubCategoryRow from "@/components/hub/HubCategoryRow";
import { RECRUITING_GAMES } from "@/lib/topGames";

/* Level Up's row on the hub. Every card is one of the app's own games and opens
   that game's page inside Social Kingdom — nothing here leaves the app. */
export default function LevelUpRow() {
  const navigate = useNavigate();
  const items = RECRUITING_GAMES.map((game) => ({
    id: game.slug,
    label: game.title,
    image: game.image,
    likes: game.likes,
    meta: "Teams recruiting",
    onClick: () => navigate(`/games/${game.slug}`),
  }));
  return (
    <HubCategoryRow title="Level Up" subtitle="(Gamer Hub)" kind="games" tour="hub-games"
      onTitle={() => navigate("/games")} items={items}
      emptyText="No teams are recruiting right now.">
      <div className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold">
        <span className="text-muted-foreground">Teams recruiting</span>
        <Link to="/games?tab=all" className="rounded-full bg-primary px-3 py-1.5 text-primary-foreground shadow-sm">Play Games</Link>
      </div>
    </HubCategoryRow>
  );
}